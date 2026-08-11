import fs from "node:fs/promises";
import path from "node:path";

import glob from "glob";
import gulp from "gulp";
import looksSame from "looks-same";
import { describe, expect, it } from "vitest";

import Retinate from "../src";

const TESTCASE_DIR = path.join(__dirname, "testcases");
const EXPECTED_DIR = path.join(__dirname, "expected");
const ACTUAL_DIR = path.join(__dirname, "actual");

describe("retinate#gulp", () => {
  const filePaths = glob.sync(path.join(TESTCASE_DIR, "**", "options.json"));

  it.each([filePaths])("%s", async (filePath: string) => {
    const TEST_NAME = path.basename(path.dirname(filePath));
    const TEST_CASE_DIR = path.join(TESTCASE_DIR, TEST_NAME);
    const TEST_EXPECTED_DIR = path.join(EXPECTED_DIR, TEST_NAME);
    const TEST_ACTUAL_DIR = path.join(ACTUAL_DIR, TEST_NAME);

    const filePathPromise = await fs.readFile(filePath);
    const options = JSON.parse(filePathPromise.toString());

    await new Promise((resolve) => {
      gulp
        .src(path.join(TEST_CASE_DIR, "**.png"))
        .pipe(Retinate(options))
        .pipe(gulp.dest(TEST_ACTUAL_DIR))
        .on("end", () => {
          resolve(true);
        });
    });

    await Promise.all(
      glob
        .sync(path.join(TEST_EXPECTED_DIR, "*.png"))
        .map(async (filePath: string) => {
          const FILE_NAME = path.basename(filePath);
          const FILE_EXPECTED = path.join(TEST_EXPECTED_DIR, FILE_NAME);
          const FILE_ACTUAL = path.join(ACTUAL_DIR, TEST_NAME, FILE_NAME);

          const expected = await fs.readFile(FILE_EXPECTED);
          const actual = await fs.readFile(FILE_ACTUAL);

          return new Promise((resolve, reject) => {
            looksSame(
              expected,
              actual,
              { tolerance: 0.2, ignoreAntialiasing: true },
              (error, match) => {
                if (error) reject(error);
                expect(match).toEqual(true);
                resolve(true);
              },
            );
          });
        }),
    );
  });
});
