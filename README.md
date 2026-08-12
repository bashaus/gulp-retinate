# gulp-retinate

[![npm version][img:npm]][url:npm]
[![build status][img:build-status]][url:build-status]

> Effortlessly scale and optimize images for retina and non-retina screens with this powerful [Gulp][url:gulp] plugin.

Automate the generation of multiple image resolutions (1x, 2x, 4x) for responsive web design, eliminating manual image duplication and ensuring pixel-perfect rendering across all devices.

## Why gulp-retinate?

- **Lightning-fast** — Built on [Sharp][url:sharp] for superior performance
- **Lightweight** — Fewer dependencies than alternatives like [GraphicsMagick][url:gm]
- **Developer-friendly** — Simple configuration with sensible defaults
- **Flexible** — Customize flags, placement, and scaling behavior
- **Production-ready** — Battle-tested with comprehensive test coverage

> **Related Projects:** [posthtml-retinate][url:posthtml-retinate] — HTML processing for retina images

## Installation

```bash
npm install gulp gulp-retinate
```

## Quick Start

Create a simple Gulp task to transform your images:

```javascript
const gulp = require("gulp");
const retinate = require("gulp-retinate");

gulp.task("images", function () {
  return gulp
    .src("./src/**/*.{png,jpg,jpeg}")
    .pipe(retinate())
    .on("error", (e) => console.log(e.message))
    .pipe(gulp.dest("./dest/"));
});
```

**That's it!** Your `image@2x.png` becomes `image@2x.png` and `image.png` in the output.

## Usage with Custom Options

For advanced image handling, configure the plugin to match your workflow:

```javascript
const gulp = require("gulp");
const retinate = require("gulp-retinate");

const retinateOptions = {
  inputFlags: { 1: "@1x", 2: "@2x", 4: "@4x" },
  inputPlace: "endsWith",
  outputFlags: { 1: "", 2: "@2x", 4: "@4x" },
  outputPlace: "append",
  rounding: "ceil",
  scaleUp: false,
};

gulp.task("images", function () {
  return gulp
    .src("./src/**/*.{png,jpg,jpeg}")
    .pipe(retinate(retinateOptions))
    .on("error", (e) => console.log(e.message))
    .pipe(gulp.dest("./dest/"));
});
```

## Configuration

All options are optional and come with sensible defaults. Customize them to match your image naming conventions.

### `inputFlags`

Specifies how to identify different resolution versions in your source files.

| Property    | Details                            |
| ----------- | ---------------------------------- |
| **Type**    | `Object<number, string>`           |
| **Default** | `{ 1: '@1x', 2: '@2x', 4: '@4x' }` |
| **Since**   | `1.0.0`                            |
| **Example** | `{ 1: '', 2: '@2x', 4: '@4x' }`    |

The key is the output resolution (1, 2, or 4), and the value is the flag to detect in source filenames. For example, `image@2x.png` or `image-2x.png`.

### `inputPlace`

Determines where the input flag appears in your source filenames.

| Property    | Details                        |
| ----------- | ------------------------------ |
| **Type**    | `string`                       |
| **Default** | `'endsWith'`                   |
| **Options** | `'startsWith'` \| `'endsWith'` |
| **Since**   | `1.0.0`                        |

**Examples:**

- `'endsWith'`: `image@2x.png` ✓
- `'startsWith'`: `@2x-image.png` ✓

### `outputFlags`

Specifies the flags to add to destination filenames after scaling.

| Property    | Details                         |
| ----------- | ------------------------------- |
| **Type**    | `Object<number, string>`        |
| **Default** | `{ 1: '', 2: '@2x', 4: '@4x' }` |
| **Since**   | `1.0.0`                         |

Similar to `inputFlags`. The key is the target resolution, and the value is what gets added to the output filename.

### `outputPlace`

Determines where the output flag appears in destination filenames.

| Property    | Details                   |
| ----------- | ------------------------- |
| **Type**    | `string`                  |
| **Default** | `'append'`                |
| **Options** | `'prepend'` \| `'append'` |
| **Since**   | `1.0.0`                   |

**Examples:**

- `'append'`: `image@2x.png` ✓
- `'prepend'`: `@2x-image.png` ✓

### `rounding`

Controls how fractional pixel dimensions are handled during scaling.

| Property    | Details               |
| ----------- | --------------------- |
| **Type**    | `string`              |
| **Default** | `'ceil'`              |
| **Options** | `'ceil'` \| `'floor'` |
| **Since**   | `1.0.0`               |

When scaling creates fractional dimensions, this option determines rounding behavior.

**Example:** A 35x35px image at @2x scaled to 1x resolution:

- `'ceil'`: Rounds to 18x18px (✓ slightly larger, safer)
- `'floor'`: Rounds to 17x17px (slightly smaller)

### `scaleUp`

Whether to generate larger resolutions when only smaller source images exist.

| Property    | Details   |
| ----------- | --------- |
| **Type**    | `boolean` |
| **Default** | `false`   |
| **Since**   | `1.0.0`   |

If you only have `image@1x.png`, enabling this will generate `image@2x.png` and `image@4x.png` (upscaled).

**Example:** With `scaleUp: true`, a single `image@1x.png` produces:

```
image@1x.png (original)
image@2x.png (upscaled 2x)
image@4x.png (upscaled 4x)
```

## Examples

### Default Configuration

Source file: `hero@2x.png` (800x600px)

```javascript
gulp
  .src("./src/**/*.{png,jpg,jpeg}")
  .pipe(retinate()) // Uses defaults
  .pipe(gulp.dest("./dest/"));
```

**Output:**

- `hero.png` (400x300px) — Standard resolution
- `hero@2x.png` (800x600px) — Retina resolution

### Custom Naming Convention

If your sources use dashes instead of `@`:

```javascript
gulp
  .src("./src/**/*.{png,jpg,jpeg}")
  .pipe(
    retinate({
      inputFlags: { 1: "-1x", 2: "-2x", 4: "-4x" },
      outputFlags: { 1: "", 2: "-2x", 4: "-4x" },
    }),
  )
  .pipe(gulp.dest("./dest/"));
```

Source: `banner-2x.png` → Output: `banner.png`, `banner-2x.png`

## Related Projects

- [posthtml-retinate][url:posthtml-retinate] — Process HTML files with retina image attributes
- [gulp-retinize][url:gulp-retinize] — Original inspiration for this project
- [Sharp][url:sharp] — The powerful image processing library powering gulp-retinate

[img:build-status]: https://github.com/bashaus/gulp-retinate/actions/workflows/pre-commit.yaml/badge.svg
[img:npm]: https://img.shields.io/npm/v/gulp-retinate.svg
[url:posthtml-retinate]: https://github.com/bashaus/posthtml-retinate
[url:build-status]: https://github.com/bashaus/gulp-retinate/actions/workflows/pre-commit.yaml
[url:gm]: https://github.com/aheckmann/gm
[url:gulp-retinize]: https://www.npmjs.com/package/gulp-retinize
[url:gulp]: https://github.com/gulpjs/gulp
[url:npm]: https://www.npmjs.com/package/gulp-retinate
[url:sharp]: https://github.com/lovell/sharp
