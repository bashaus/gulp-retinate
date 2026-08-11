import { Transform, TransformCallback } from "node:stream";

import PluginError from "plugin-error";
import sharp from "sharp";
import Vinyl from "vinyl";

const PLUGIN_NAME = "gulp-retinate";

export type RetinateOptions = {
  inputFlags: Record<number, string>;
  inputPlace: "endsWith" | "startsWith";
  outputFlags: Record<number, string>;
  outputPlace: "append" | "prepend";
  rounding: "ceil" | "floor";
  scaleUp: boolean;
};

export const defaultRetinateOptions: RetinateOptions = {
  inputFlags: { 1: "@1x", 2: "@2x", 4: "@4x" },
  inputPlace: "endsWith",
  outputFlags: { 1: "", 2: "@2x", 4: "@4x" },
  outputPlace: "append",
  rounding: "ceil",
  scaleUp: false,
};

class RetinateTransform extends Transform {
  images: Array<Vinyl> = [];

  constructor(private options: RetinateOptions) {
    super({ objectMode: true });
  }

  async _transform(
    chunk: Vinyl,
    encoding: BufferEncoding,
    callback: TransformCallback,
  ) {
    if (chunk.isNull()) {
      return callback(null, chunk);
    }

    if (chunk.isStream()) {
      this.emit(
        "error",
        new PluginError(PLUGIN_NAME, "Streams are not supported"),
      );
    }

    this.push(chunk);

    try {
      await this._process(chunk);
      callback();
    } catch (err) {
      callback(
        new PluginError(
          PLUGIN_NAME,
          err instanceof Error ? err : new Error("Unknown error"),
        ),
      );
    }
  }

  async _process(chunk: Vinyl) {
    const [name, srcScale] = this._parseInputStem(chunk.stem ?? "");

    if (!srcScale) {
      return;
    }

    const contents = chunk.contents as Buffer;
    const metadata = await sharp(contents).metadata();

    if (metadata.width == null || metadata.height == null) {
      throw new PluginError(
        PLUGIN_NAME,
        `Could not read image dimensions for ${chunk.relative}`,
      );
    }

    const srcWidth = metadata.width;
    const srcHeight = metadata.height;

    // Generate all the sizes
    return await Promise.all(
      this._generateSizes(srcScale).map((target) => {
        const ratio = Number(target) / Number(srcScale);

        return sharp(contents)
          .resize(
            Math[this.options.rounding](srcWidth * ratio),
            Math[this.options.rounding](srcHeight * ratio),
          )
          .toBuffer()
          .then((data) => {
            const image = new Vinyl({
              base: chunk.base,
              path: chunk.path,
              contents: data,
            });

            image.stem = this._generateOutputStem(name, Number(target));
            this.images.push(image);

            return true;
          });
      }),
    );
  }

  _flush(callback: TransformCallback) {
    this.images.forEach((file) => this.push(file));
    callback();
  }

  _generateSizes(srcScale: number | string): Array<string> {
    const srcScaleText = String(srcScale);

    return Object.keys(this.options.outputFlags)
      .filter((target) => target !== srcScaleText)
      .filter((target) =>
        this.options.scaleUp ? true : Number(target) < Number(srcScaleText),
      );
  }

  _parseInputStem(filestem: string): [string, string | null] {
    const scale = Object.keys(this.options.inputFlags).find((key) =>
      filestem[this.options.inputPlace](this.options.inputFlags[Number(key)]),
    );

    if (!scale) {
      return [filestem, null];
    }

    switch (this.options.inputPlace) {
      case "startsWith": {
        return [
          filestem.substring(this.options.inputFlags[Number(scale)].length),
          scale,
        ];
      }

      case "endsWith": {
        return [
          filestem.substring(
            0,
            filestem.length - this.options.inputFlags[Number(scale)].length,
          ),
          scale,
        ];
      }
    }
  }

  _generateOutputStem(name: string, target: number) {
    const flag = this.options.outputFlags[target];

    switch (this.options.outputPlace) {
      case "append": {
        return `${name}${flag}`;
      }

      case "prepend": {
        return `${flag}${name}`;
      }
    }
  }
}

export default function retinate(
  userOptions: Partial<RetinateOptions> = {},
): RetinateTransform {
  const options: RetinateOptions = {
    ...defaultRetinateOptions,
    ...userOptions,
  };

  return new RetinateTransform(options);
}
