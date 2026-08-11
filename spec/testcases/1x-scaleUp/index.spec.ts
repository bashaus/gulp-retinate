import fs from "node:fs/promises";
import path from "node:path";

import gulp from "gulp";
import { describe, expect, it } from "vitest";

import Retinate from "../../../src";

const INPUT_DIR = path.join(__dirname, "input");
const EXPECTED_DIR = path.join(__dirname, "expected");
const ACTUAL_DIR = path.join(__dirname, "actual");

describe("1x-scaleUp", () => {
  it("should match", async () => {
    const options = {
      scaleUp: true,
    };

    await new Promise((resolve) => {
      gulp
        .src(path.join(INPUT_DIR, "**.png"))
        .pipe(Retinate(options))
        .pipe(gulp.dest(ACTUAL_DIR))
        .on("end", resolve);
    });

    const e1x = await fs.readFile(path.join(EXPECTED_DIR, "300x200@1x.png"));
    const a1x = await fs.readFile(path.join(ACTUAL_DIR, "300x200@1x.png"));
    expect(e1x).toLookTheSameAs(a1x);

    const e2x = await fs.readFile(path.join(EXPECTED_DIR, "300x200@2x.png"));
    const a2x = await fs.readFile(path.join(ACTUAL_DIR, "300x200@2x.png"));
    expect(e2x).toLookTheSameAs(a2x);

    const e4x = await fs.readFile(path.join(EXPECTED_DIR, "300x200@4x.png"));
    const a4x = await fs.readFile(path.join(ACTUAL_DIR, "300x200@4x.png"));
    expect(e4x).toLookTheSameAs(a4x);
  });
});
