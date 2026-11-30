# PIXSELFIE — Retro Arcade Pixelated Selfie Studio

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/Dependencies-Zero-00E676?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-black?style=for-the-badge)

**PIXSELFIE** is a zero-dependency, client-side web application that transforms live webcam feeds and uploaded photos into retro, Bayer-dithered pixel art and shareable 4:5 Arcade Trading Cards. Engineered with a neo-brutalist Y2K arcade aesthetic, all image processing, color quantization, and 8-bit audio synthesis execute locally in the browser with zero server round-trips.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack & Browser APIs](#tech-stack--browser-apis)
- [Architecture & Image Processing Pipeline](#architecture--image-processing-pipeline)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Customization Guide](#customization-guide)
- [Browser Support & Security Notes](#browser-support--security-notes)
- [Roadmap](#roadmap)
- [License](#license)

---

## Key Features

### Multi-Source Input Engine
- **Demo Mode (Offline-Ready):** Includes 3 procedurally generated retro portraits rendered directly via the Canvas API, enabling immediate experimentation without external assets or camera permissions.
- **Live Webcam Mode:** Real-time pixelated video preview with horizontal mirror toggle, 3-2-1 countdown shutter, and simulated camera flash.
- **Upload Mode:** Drag-and-drop zone and native file picker supporting standard raster formats (`PNG`, `JPG`, `WEBP`).

### Real-Time Pixelation & Dithering Engine
- **Dynamic Pixel Resolution:** Nearest-neighbor downscaling/upscaling with configurable block sizes from `4px` to `28px`.
- **Bayer 4×4 Ordered Dithering:** Authentic retro crosshatch dithering applied directly to raw RGBA pixel buffers.
- **Image Adjustments & Overlays:** Real-time Brightness/Contrast sliders alongside toggleable **CRT Scanlines** and **Pixel Grid** overlays.
- **7 Curated Retro Palettes:** *Full Color*, *Cyberpunk*, *GameBoy*, *Sunset Synth*, *Noir B&W*, *Terminal*, and *Pastel Pop*.

### Viral Arcade Trading Card Builder
- **Dual Output Formats:** Toggle between a `1:1` **Raw Pixel Photo** and a `4:5` **Arcade Trading Card**.
- **Card Personalization:** Editable `@HANDLE` field, selectable rarity/status badges (`MAIN CHARACTER`, `FINAL BOSS`, `RARE DROP`, `LVL 99`, `GLITCHED`, etc.), and a **Randomize Vibe** generator.
- **Before/After Inspection:** Press-and-hold **Hold for Original** toggle to compare the raw source image against the processed pixel output.

### Export & Feedback
- **Instant Export:** One-click high-resolution **Download PNG** and **Copy Image** to system clipboard.
- **Procedural 8-Bit Audio:** Toggleable synthesized retro sound effects (UI clicks, countdown ticks, camera shutter) generated on the fly with zero audio asset files.

---

## Tech Stack & Browser APIs

PIXSELFIE is intentionally built as a **single-file, framework-free static application** to maximize load speed, portability, and privacy.

| Layer | Technology / API | Purpose & Implementation Details |
| :--- | :--- | :--- |
| **Markup** | HTML5 Semantic Elements | Accessible layout structure, `<canvas>` rendering surfaces, `<video>` stream container, and file inputs. |
| **Styling** | CSS3 (Custom Properties, Grid, Flexbox) | Neo-brutalist Y2K design system using hard offset `box-shadow`s, thick solid borders, high-contrast color tokens, and responsive breakpoints. |
| **Core Logic** | Vanilla JavaScript (ES6+) | State management, `requestAnimationFrame` render loop for live camera mode, and event handling without build tools or bundlers. |
| **Graphics Engine** | HTML5 Canvas 2D API (`CanvasRenderingContext2D`) | Offscreen downsampling, `imageSmoothingEnabled = false` nearest-neighbor upscaling, and compositing of the 4:5 Arcade Trading Card frame. |
| **Pixel Manipulation** | `ImageData` (`Uint8ClampedArray`) | Per-pixel brightness/contrast transforms, Bayer 4×4 threshold matrix dithering, and Euclidean RGB distance palette quantization. |
| **Camera Capture** | Media Capture & Streams API (`navigator.mediaDevices.getUserMedia`) | Live webcam video stream acquisition, mirroring via canvas transforms, and frame freezing on shutter release. |
| **File Ingestion** | HTML5 File API & Drag-and-Drop API | Client-side parsing of user-uploaded images via `FileReader` / `URL.createObjectURL()`. |
| **Audio Synthesis** | Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`) | Real-time generation of square/triangle-wave chiptune sound effects without external `.mp3`/`.wav` assets. |
| **Export & Sharing** | Canvas Export (`toDataURL` / `toBlob`) & Async Clipboard API (`navigator.clipboard.write`) | Lossless PNG generation, programmatic file downloads, and direct `ClipboardItem` image copying. |

---

## Architecture & Image Processing Pipeline

All image processing runs synchronously on the client's CPU/GPU via offscreen and onscreen `<canvas>` elements. No user photos or webcam frames ever leave the browser.

```text
┌───────────────────┐     ┌────────────────────┐     ┌─────────────────────────┐
│   Input Source    │     │  Offscreen Canvas  │     │   Pixel Buffer Engine   │
│ • Webcam Stream   │────▶│  Center-Crop &     │────▶│  1. Brightness/Contrast │
│ • Uploaded File   │     │  Downsample (1/N)  │     │  2. Bayer 4×4 Dithering │
│ • Procedural Demo │     └────────────────────┘     │  3. Palette Quantize    │
└───────────────────┘                                └────────────┬────────────┘
                                                                  │
┌───────────────────┐     ┌────────────────────┐                  │
│   Final Export    │     │  Onscreen Canvas   │                  │
│ • Download PNG    │◀────│  • Nearest-Neighbor│◀─────────────────┘
│ • Copy Clipboard  │     │    Upscale         │
└───────────────────┘     │  • CRT / Grid FX   │
                          │  • 4:5 Card Frame  │
                          └────────────────────┘
```

### Core Algorithms
1. **Nearest-Neighbor Pixelation:** The source frame is drawn onto a small offscreen buffer sized to $\lfloor W / \text{blockSize} \rfloor \times \lfloor H / \text{blockSize} \rfloor$. It is then drawn back to the display canvas with `ctx.imageSmoothingEnabled = false` to preserve razor-sharp pixel edges.
2. **Bayer 4×4 Ordered Dithering:** Each pixel at coordinates $(x, y)$ receives a normalized threshold offset from the 4×4 Bayer matrix:
   $$M_{4\times4} = \frac{1}{16}\begin{bmatrix} 0 & 8 & 2 & 10 \\ 12 & 4 & 14 & 6 \\ 3 & 11 & 1 & 9 \\ 15 & 7 & 13 & 5 \end{bmatrix} - 0.5$$
   Adding this scaled offset prior to color quantization produces crisp, deterministic retro shading patterns without the noise artifacts of random dithering.
3. **Palette Color Mapping:** For restricted palettes (e.g., *GameBoy*, *Cyberpunk*), each dithered RGB triplet is mapped to the closest palette color by minimizing squared Euclidean distance in RGB space:
   $$d^2 = (R - R_i)^2 + (G - G_i)^2 + (B - B_i)^2$$
4. **Procedural Web Audio:** Sound effects instantiate short-lived `OscillatorNode` graphs routed through exponential-decay `GainNode` envelopes, keeping memory overhead near zero.

---

## Project Structure

```text
pixselfie/
├── index.html       # Complete self-contained application (HTML, CSS, JS, Canvas engine, Web Audio)
└── README.md        # Project documentation
```

---

## Getting Started

### Prerequisites
- Any modern web browser (Chrome, Edge, Firefox, Safari).
- *(Optional)* A local HTTP server (recommended for Webcam and Clipboard API permissions).

### Running Locally

**Option 1: Direct Open (Upload & Demo Modes)**
Double-click `index.html` to open it directly in your browser.

**Option 2: Local Development Server (Recommended for Full Webcam & Clipboard Support)**
Browsers restrict `getUserMedia()` and `navigator.clipboard.write()` to **Secure Contexts** (`https://` or `http://localhost`). Run any lightweight static server in the project root:

```bash
# Using Python 3
python3 -m http.server 8080

# OR using Node.js (npx)
npx serve .

# OR using VS Code
# Right-click index.html -> "Open with Live Server"
```

Then navigate to `http://localhost:8080`.

---

## Deployment

Because PIXSELFIE has zero build steps and zero backend dependencies, it deploys instantaneously to any static hosting provider with automatic HTTPS:

- **GitHub Pages:** Push `index.html` to a repository, go to **Settings → Pages**, and select the `main` branch (`/root`).
- **Vercel:** Run `vercel --prod` from the project directory or import the Git repository with Framework Preset set to **Other**.
- **Netlify:** Drag and drop the project folder directly into Netlify Drop or link the repository.
- **Cloudflare Pages:** Connect the repository with no build command and output directory set to `/`.

---

## Customization Guide

All configuration constants live cleanly inside the `<script>` block of `index.html`:

- **Adding a New Color Palette:** Locate the `PALETTES` dictionary and append a new key with an array of `[R, G, B]` tuples:
  ```javascript
  myPalette: {
    name: "Vaporwave",
    colors: [
      [25, 16, 46],
      [255, 113, 206],
      [1, 205, 254],
      [5, 255, 161]
    ]
  }
  ```
- **Adding Custom Trading Card Badges:** Extend the `BADGES` array with additional status titles (e.g., `"NPC ENERGY"`, `"SPEEDRUNNER"`, `"S-TIER"`).
- **Adjusting Dither Strength:** Modify the Bayer spread multiplier in the pixel-processing loop to make dithering subtler or more pronounced.

---

## Browser Support & Security Notes

| Feature | Chrome / Edge | Firefox | Safari (Desktop & iOS) |
| :--- | :---: | :---: | :---: |
| Canvas Pixelation & Dithering | Full | Full | Full |
| Webcam Capture (`getUserMedia`) | Full (HTTPS / localhost) | Full (HTTPS / localhost) | Full (HTTPS / localhost) |
| Web Audio 8-Bit SFX | Full (unlocks on click) | Full (unlocks on click) | Full (unlocks on click) |
| Copy Image (`ClipboardItem`) | Full (HTTPS / localhost) | Full (HTTPS / localhost) | Full (HTTPS / localhost) |

> **Privacy Note:** All camera streams and uploaded photos are processed exclusively in volatile browser memory. No analytics, tracking pixels, or external API calls are used.

---

## Roadmap

- [ ] **Hardware Shell Frames:** GameBoy Camera plastic border, Y2K digicam overlay, and instant Polaroid frame modes.
- [ ] **Animated GIF / WebM Recording:** Record 3-second looping pixelated selfie clips from the live webcam.
- [ ] **Custom Pixel Stickers:** Drag-and-drop 8-bit sunglasses, sparkles, speech bubbles, and crowns onto the canvas.
- [ ] **PWA Support:** Add `manifest.json` and a Service Worker for full offline mobile installation.

---

## License

Distributed under the **MIT License**. Free to use, modify, and distribute for personal and commercial projects.