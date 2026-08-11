import looksSame, { LooksSameOptions } from "looks-same";
import { expect } from "vitest";

type Input = string | Buffer | looksSame.BoundedImage;

const defaultOptions: LooksSameOptions = {
  tolerance: 0.2,
  ignoreAntialiasing: true,
};

expect.extend({
  async toLookTheSameAs(
    received: Input,
    expected: Input,
    options = defaultOptions,
  ) {
    try {
      const result = await looksSame(received, expected, options);
      const pass = result.equal;

      return {
        pass,
        message: () => `expected images to match`,
      };
    } catch (error) {
      return {
        pass: false,
        message: () =>
          `looksSame failed with error: ${error instanceof Error ? error.message : error}`,
      };
    }
  },
});

declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  interface Assertion<T = any> {
    toLookTheSameAs(expected: Input, options?: LooksSameOptions): T;
  }
}
