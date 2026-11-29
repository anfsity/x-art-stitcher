# X Art Stitcher

[![Install on Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-Install-670000)](https://greasyfork.org/scripts/606548-x-art-stitcher)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

A zero-dependency userscript for **X (Twitter)** that automatically detects, unshuffles, and stitches split multi-image artist artworks directly in your feed — including **2×2 grids**, **1+2 panels**, and X's **5–20 image vertical-strip carousels** — adds a dedicated **Long-Image Reader** for tall screenshots and vertical strips, and recognizes X GIFs and short silent videos for instant in-browser **MP4 → GIF** conversion and **MP4** export. Built for **ScriptCat**, Violentmonkey, and Tampermonkey on Firefox and Chromium browsers.

## Features

- **Automatic Split-Artwork Detection**: Uses box-filtered edge extraction, linear-extrapolation color matching, pooled 3-channel Pearson correlation (NCC), and smoothed along-seam gradient correlation to recognize real split illustrations while rejecting unrelated multi-image posts (including separate sketches on solid white/black backgrounds).
- **Long-Image Reader & Tall Feed Previews**: Automatically detects tall vertical screenshots (`height / width ≥ 2.3`, single or multi-photo) and vertical stitched strips. Opens directly at the top in a smart-width reading view (keeps narrow mobile screenshots crisp at `1:1` and fits wide high-res strips comfortably without horizontal panning), with native wheel/trackpad scrolling, cursor-anchored `Ctrl + Wheel` / pinch zoom, click-on-overview jump, keyboard scrolling (`↑`/`↓`/`j`/`k`/`Space`/`PgUp`/`PgDn`/`Home`/`End`), reading progress HUD with quick Back-to-Top, and top-aligned cropped feed previews with a bottom fade CTA.
- **GIF & Short Silent Video Recognition**: Automatically identifies native X GIFs (`animated_gif` / `tweet_video`) and probes short silent MP4 clips (`bytes=0-65535` ISO-BMFF box inspection with zero extra dependencies) to highlight GIF-like animations, plus a compact expandable GIF / MP4 pill on regular videos.
- **Zero-Dependency In-Browser MP4 → GIF89a Encoder**: Transcodes X `.mp4` videos directly in the browser using native MP4 `stts`/`ctts` frame timing, Median-Cut 255-color quantization, 4×4 Bayer ordered dithering, inter-frame delta cropping, duplicate-frame delay merging, and LZW compression (configurable FPS, max width, quality preset, and max duration), alongside direct `.mp4` download.
- **Material Design 3 UI**: Clean Material Design 3 Settings dialog with grouped cards, M3 switches, segmented button controls, outlined filename template preview, M3 snackbar notifications, and automatic Light / Dark theme matching to X's active appearance.
- **20-Image Carousel & Mixed Gallery Support**: Passively indexes X's own GraphQL/XHR responses (with React Fiber and DOM fallbacks) so all slices of a virtualized multi-image carousel are stitched immediately without swiping through every slide. Mixed carousels (e.g. a 4-slice panorama followed by standalone artworks) automatically open in a combined gallery view with a bottom filmstrip so no standalone image is hidden.
- **Border-Line Artifact Auto-Trim**: Detects and trims uniform 1–6px dark/light slice border lines along internal seams during both detection and high-res rendering.
- **Anti-AI / Scrambled Slice Recovery**: Evaluates tile permutations (exhaustive for `N <= 4`, greedy seam chaining for `N > 4`) to restore out-of-order slices automatically, plus an inline click-to-swap order editor for manual overrides.
- **Rich Layout Support**:
  - 2 images: Horizontal (`1×2`), Vertical (`2×1`)
  - 3 images: X's native `1L+2R`, `2L+1R`, `1T+2B`, `2T+1B`, plus `1×3` / `3×1`
  - 4 images: `2×2` grid, `1×4`, `4×1`
  - 5–20 images: Horizontal/vertical strips and geometrically valid `R×C` grids
- **Non-Destructive Inline Stitching**: Keeps X's React DOM subtree intact and toggles cleanly between original layout and stitched artwork.
- **Fullscreen Lightbox & Lossless Output**: Click any stitched image to zoom/pan up to 1:1 original pixels (`?name=orig`), download with customizable filename templates (`@{handle}_{tweetId}_{layout}`), or copy lossless PNG straight to the clipboard.

## Installation (ScriptCat / Violentmonkey / Tampermonkey)

1. Install [ScriptCat](https://docs.scriptcat.org/) (recommended on Firefox/Chrome), Violentmonkey, or Tampermonkey.
2. Install the userscript (with automatic updates) from:
   - **Greasy Fork (Recommended)**: [X Art Stitcher on Greasy Fork](https://greasyfork.org/scripts/606548-x-art-stitcher) ([direct install](https://update.greasyfork.org/scripts/606548/X%20Art%20Stitcher.user.js))
   - **GitHub (Raw)**: [`dist/x-art-stitcher.user.js`](https://raw.githubusercontent.com/anfsity/x-art-stitcher/main/dist/x-art-stitcher.user.js)
3. Reload `x.com`. Configure options anytime from the ScriptCat menu (`X Art Stitcher Settings`) or the settings icon on any multi-image tweet.

## Development

Requires Node.js 20+ (zero external npm dependencies):

```bash
# Run functional and regression tests
npm test

# Bundle src/ into dist/x-art-stitcher.user.js
npm run build
```

## License

Licensed under the [Apache License, Version 2.0](LICENSE).
