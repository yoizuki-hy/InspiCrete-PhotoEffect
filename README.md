# InspiCrete-PhotoEffect

Local-first AI photo editing in your browser: RAW, AI masks, pro color grading, creative effects, and image stacking.

[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.jp.md)

<div align="center">
  <img src="static/icon.png" width="112" alt="InspiCrete PhotoEffect アプリアイコン">
  <h1>InspiCrete PhotoEffect</h1>
  <p><strong>A local AI photo studio, right in your browser</strong></p>
  <p>AI masking · Professional color · Creative effects · Image stacking</p>
  <p>
    <img alt="Version" src="https://img.shields.io/badge/version-v27.0101-8b5cf6?style=flat-square">
    <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&amp;logo=python&amp;logoColor=white">
    <img alt="Frontend" src="https://img.shields.io/badge/Frontend-Vanilla%20JS-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black">
    <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-green?style=flat-square"></a>
  </p>
</div>

InspiCrete PhotoEffect is a **local-first, non-destructive** photo-editing workbench that runs entirely on your machine. The Python backend handles RAW decoding, AI masking, full-resolution export, and multi-image stacking, while the vanilla JavaScript and Canvas 2D frontend provides real-time previews in a Material You 3–inspired interface. Start the local server, open the app in your browser, and go from import to finished export without installing a desktop client.

> **Local by design**: The server listens only on `127.0.0.1` by default. There are no accounts, telemetry, or cloud uploads. Photos, masks, and editing state stay on your computer, and imported original files are never overwritten.

## Features

### Import & RAW Support

- Supports **JPEG, PNG, WebP, TIFF, and BMP**, plus common camera RAW formats including **DNG, CR2, CR3, CRW, NEF, NRW, ARW, RAF, ORF, RW2, PEF, SRW, 3FR, ERF, KDC, DCR, X3F, IIQ, and RWL**.
- RAW files are decoded with **rawpy / LibRaw**, using the camera white balance and highlight blend recovery, then converted to 8-bit sRGB and fed into the standard editing pipeline.
- Import by button, multi-select, or drag and drop. Each upload is limited to **256 MB**. Images are rotated according to EXIF orientation and stored as normalized working copies with a long edge of at most **6000 px**.
- Use **“Skip AI Masks for Now”** during import to start color grading, apply presets, and use effects immediately. AI analysis can be run later from the **Masks** panel without deleting an existing manual mask.
- HEIC is not supported. Embedded RAW XMP adjustments and camera profiles are not applied.

### AI Masks & Manual Masking

- **Automatic subject segmentation**: OpenCV Haar face detection determines the scene type. `U2Net Human Seg` is preferred when faces are detected; the lightweight `U2Netp` handles general subjects. If the preferred model is missing or inference fails, the app falls back automatically.
- **Content-aware local masks**: Subject and background masks are always generated. Skin, sky, highlights, and shadows are added only when the image content warrants them.
- **Refined edges**: AI output passes through a Guided Filter to soften edges, remove isolated noise, and fill interior holes. Skin detection combines YCrCb / HSV / RGB checks with face-ROI protection.
- **One-click AI looks**: The app analyzes the scene and chooses a portrait, landscape, or subject strategy, adjusting subject, background, skin, sky, and color settings together.
- **Manual painting**: Use Brush, Eraser, Linear Gradient, Radial Gradient, Invert, and Clear. Brush size ranges from 8–240 px and edge hardness from 0–100%. Strokes are saved automatically.
- **Independent local adjustments**: Every mask can be enabled or disabled and has its own strength, exposure, contrast, highlights, shadows, saturation, temperature, tint, clarity, and blur controls, plus quick region-specific filters.
- Each photo keeps one editable manual mask, stored as a grayscale PNG with a long edge of at most 1400 px. Switching back to AI Auto or regenerating AI masks does not erase it.

### Lightroom-Style Editing

- **Basic adjustments**: 17 controls across Lighting, Color, and Texture & Mood — exposure, contrast, highlights, shadows, whites, blacks, shadow compression, highlight compression, temperature, tint, vibrance, saturation, clarity, sharpening, fade, grain, and vignette.
- **Interactive RGB histogram**: Displays red, green, blue, and luminance curves. Drag horizontally to adjust exposure, vertically to adjust contrast, or use the side handles to compress shadows or highlights.
- **Tone Curve**: A master RGB curve plus independent red, green, and blue curves, using smooth monotone cubic interpolation. Add and drag control points, double-click to remove one, or reset a single channel.
- **Color Mixer**: 8 hue ranges — red, orange, yellow, green, aqua, blue, purple, and magenta — each with Hue, Saturation, and Luminance controls, for 24 sliders in total. Adjacent hue bands are interpolated smoothly and neutral grays remain neutral.
- **Color Grading**: Independent Hue, Saturation, and Luminance controls for shadows, midtones, and highlights, with draggable color wheels, Blending, and Balance.
- **Non-destructive editing**: All parameters live in each photo’s edit state, with up to **70 steps** of undo history. `Ctrl+Z` undoes; `Ctrl+Shift+Z` or `Ctrl+Y` redoes.
- **Compare and inspect**: Press `B` to toggle the original, or `C` for a draggable split-screen comparison. Zoom, pan, fit the image to the window, or double-click the preview to reset the view.
- **Copy and paste settings**: Transfer global adjustments, curves, Color Mixer, Color Grading, mask-layer parameters, HDR, light sources, and pixel effects to another photo. Only editable parameters are copied — mask bitmaps stay with the target photo.

### Presets & Smart Looks

- Includes **12 built-in styles** plus Original Photo: **Clear Portrait, Creamy Soft Light, Warm Film, Teal & Orange Cinema, Vintage Fade, Afternoon Golden, Forest Cool Green, Mirror Sky, Textured Still Life, Minimal B&W, Hard B&W, and Cyber Neon**.
- Several presets bundle smart-mask adjustments, Color Mixer settings, tone curves, color grading, and HDR parameters, so subject, background, skin, sky, highlights, and shadows can be styled independently.
- **Custom presets** save the current color adjustments, curves, grading, mixer, mask-layer settings, and effects to browser `localStorage`, ready to reuse or delete.
- **Quick mask filters** are available for subject, background, skin, sky, highlights, and shadows, covering actions such as brightening, darkening, skin softening, sky enhancement, and highlight recovery.

### Creative Effects

- **HDR Effect**: Applied after global color grading using large-radius local contrast, shadow lift, gentle highlight roll-off, and added color. Adjust HDR strength, local range, and color strength.
- **Add Light Source**: Place up to **4 draggable light sources** per photo. Each source has its own enable switch, position, range, strength, temperature, and softening controls. Sources are screen-blended and included in exported images.
- **Lens Blur**: Choose **Background Blur**, driven by the subject mask, or **Full-image soft focus**.
- **Pixel Stretch**: Use **One-way Streak** or **Two-way Stretch**, with controls for strength, stretch length, angle, and anchor position.
- **Pixel Sorting**: Sort bright pixels above a luminance threshold into segments. Adjust strength, sorting length, horizontal or vertical direction, and luminance threshold for glitch and pixel-dissolve looks.
- Every effect is rendered in the Canvas preview and in the full-resolution Python export.

### Multi-Image Stacking

Select **2–12 photos** from the library to create a new stacked image:

| Mode | Method | Typical use |
| --- | --- | --- |
| Average | Per-pixel mean | Noise reduction and simulated long exposure |
| Light Trail Stacking | Per-pixel maximum | Star trails, light painting, and traffic trails |
| Median | Per-pixel median | Removing moving objects or people |
| Exposure Fusion | Mertens multi-exposure fusion, with a weighted fallback | Combining highlight and shadow detail from different exposures |
| Focus Stacking | Per-pixel selection by local sharpness | Extending depth of field |

- **Auto Align** uses ECC translation registration and falls back to phase correlation when needed.
- Stacking reads the original pixels of normalized working copies without applying the source photos’ current edits. Frames are fitted to the smallest selected frame with a centered crop and a **3200 px** long-edge limit.
- The result is added to the library as a new photo and automatically analyzed for AI masks. Source photos are never modified or removed.

### Export & Interface

- Export as **JPEG (quality 60–100)** or **PNG**. Output long-edge options are **Original (up to 6000 px), 4K (3840 px), 2K (2560 px), and 1600 px**.
- The server re-renders from the working copy at the target size instead of enlarging the preview. Adjustments, curves, mixer, grading, HDR, local and manual masks, blur, pixel effects, light sources, vignette, and grain are all included. Exports carry `Software` metadata.
- **Material You 3–inspired interface** with six theme palettes — Violet, Indigo, Teal, Amber, Rose, and Pine Green — each adapting to light and dark modes, plus a follow-system option.
- **Roboto** and **Material Symbols** are bundled locally, so no external CDN is required.
- Supports **7 interface languages**: Simplified Chinese, Traditional Chinese, English, Japanese, Korean, French, and Russian. Language and theme preferences are saved in the browser.
- Includes a responsive layout, keyboard navigation, accessibility labels, snackbars, and modal dialogs.

## Quick Start

### Requirements

| Item | Requirement |
| --- | --- |
| Operating system | Windows 10/11 is the primary target for the startup scripts; other platforms can run the server manually |
| Python | 3.10 or newer; tested with Python 3.13 |
| Browser | A modern browser with ES Modules, Canvas 2D, and `<dialog>` support; recent Chrome or Edge recommended |
| Node.js | Only needed to run the tests; Node.js 20+ recommended |
| Network | Required for first-time dependency and model installation; the app runs offline afterward |

### One-Click Launch on Windows

Double-click `start.bat` in the project root, or run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

The launcher automatically:

1. Reuses `INSPICRETE_PYTHON`, the project `.venv`, or a `.venv` in the parent workspace, in that order. If none is available, it creates `.venv` and installs the dependencies pinned in `requirements.txt`.
2. Calls `download_models.py` when either ONNX model is missing. The models total roughly 172 MB, plus a few small Haar cascade files.
3. Starts the local server and opens **http://127.0.0.1:8787**. If the service is already running, it only opens the page and does not start a second process.

Specify another port or disable automatic browser launch:

```powershell
.\start.ps1 -Port 8777 -NoBrowser
```

> If model download fails, the app still starts, but AI subject masking falls back to a local saliency algorithm and quality drops noticeably. You can rerun `python download_models.py` later.

### Manual Setup

```bash
python -m venv .venv

# Activate the environment:
# Windows PowerShell   .venv\Scripts\Activate.ps1
# macOS / Linux        source .venv/bin/activate

python -m pip install -r requirements.txt
python download_models.py
python server.py --port 8787
```

Open **http://127.0.0.1:8787** after startup. Press `Ctrl+C` in the terminal to stop the server.

### Configuration

| Variable or option | Purpose |
| --- | --- |
| `INSPICRETE_DATA_DIR` | Override the directory for the library, photos, masks, and exports — useful for testing or separate libraries |
| `INSPICRETE_PYTHON` | Tell `start.ps1` to use a specific Python interpreter, useful in offline or managed environments |
| `--port <port>` / `start.ps1 -Port` | Server port; defaults to `8787` |
| `--host <address>` | Listening address; defaults to `127.0.0.1` |
| `--no-browser` / `start.ps1 -NoBrowser` | Start without opening a browser window |

Example:

```powershell
$env:INSPICRETE_DATA_DIR = "D:\photo-effect-data"
.\start.ps1 -Port 8787
```

### Desktop Shortcut

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\create_desktop_shortcut.ps1
```

This creates an **InspiCrete PhotoEffect** shortcut on the current user’s desktop. It points to `start.bat` and uses `static\icon.ico` as its icon. Rerun the script after moving the project folder to refresh the shortcut target.

## Workflow

1. **Import**: Click **Import Photos** or drop images into the window. Enable **Skip AI Masks for Now** for a faster start.
2. **Develop**: Adjust exposure, temperature, and tone, then explore Tone Curve, Color Mixer, and Color Grading. Drag the histogram for quick exposure and contrast changes, and use `B` / `C` to compare against the original.
3. **Masks**: Use **AI Auto** to inspect automatic masks, apply local adjustments, or try a one-click AI enhancement. Switch to **Manual Paint** to refine regions with brushes and gradients.
4. **Presets & Effects**: Try a built-in style or add HDR, draggable light sources, Lens Blur, and pixel effects under **Effects**.
5. **Stack & Sync**: Combine multiple photos under **Stack**, or use the toolbar Copy / Paste buttons to reuse color settings on another photo.
6. **Export**: Choose a format, quality, and output size, then let the server render the final full-resolution image.

### Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| Import photos | `Ctrl + O` |
| Open export dialog | `Ctrl + E` |
| Undo | `Ctrl + Z` |
| Redo | `Ctrl + Shift + Z` or `Ctrl + Y` |
| Copy current color settings | `Ctrl + Shift + C` |
| Paste color settings | `Ctrl + Shift + V` |
| Toggle original image | `B` |
| Toggle split-screen comparison | `C` |
| Show / hide mask overlay | `M` |
| Fit to window / zoom in / zoom out | `0` / `+` / `-` |
| Open the shortcuts panel | `?` |

## Architecture

```text
Browser (Vanilla JS · Canvas 2D · ES Modules)
  ├─ Library, import, zoom, split view, histogram, and keyboard interaction
  ├─ Manual mask painting: brush / eraser / linear and radial gradients
  └─ Real-time preview engine in static/js/engine.js (up to 1400 px long edge)
          │  HTTP: JSON / image bytes / PNG masks
          ▼
Python local server (http.server.ThreadingHTTPServer)
  ├─ server.py: static assets, JSON API, library records, file persistence
  └─ image_engine.py
       ├─ rawpy / LibRaw → Pillow, normalized to 8-bit sRGB JPEG working copies
       ├─ OpenCV Haar face detection → ONNX Runtime (CPU)
       │    └─ U2Net Human Seg / U2Netp → Guided Filter refinement
       ├─ Skin, sky, highlight, and shadow region masks
       ├─ NumPy + OpenCV: color pipeline and effects matching the frontend
       └─ Multi-image stacking, ECC / phase-correlation alignment, exposure fusion
```

The preview and export share one parameter model. Rendering runs through these stages:

```text
Global tone → Clarity / Sharpening → Tone Curve → Color Mixer → Color Grading → HDR
→ Local mask grading & blur → Lens Blur → Pixel Stretch / Sorting → Light Sources → Vignette / Grain
```

- **Real-time previews** run on a derived preview image with a long edge of up to 1400 px. Manual masks are also stored as grayscale PNGs with a long edge of at most 1400 px.
- **Final exports** are recomputed by `image_engine.py` from the normalized working copy at the requested output size. Manual masks are resized to the target dimensions and composited during export.
- `engine.js` on the frontend and `image_engine.py` on the backend are **two independent implementations**. When changing formulas, coefficients, or parameters, update both and run the smoke test.

## Project Structure

```text
inspicrete-photoeffect/
├── server.py                      # HTTP server, REST API, library persistence
├── image_engine.py                # RAW, AI masks, grading, export, and stacking
├── download_models.py             # Downloads ONNX models and Haar cascades
├── requirements.txt               # Pinned Python dependencies
├── start.bat / start.ps1          # Windows one-click launcher
├── tools/
│   └── create_desktop_shortcut.ps1
├── models/                        # Model weights and haarcascades (large files)
├── data/                          # Local runtime data: library.json, photos/, masks/
├── static/
│   ├── index.html
│   ├── icon.ico / icon.png
│   ├── css/styles.css
│   ├── fonts/                     # Roboto and Material Symbols
│   └── js/
│       ├── app.js                 # App state, UI, interactions, manual masking
│       ├── engine.js              # Canvas preview rendering engine
│       ├── presets.js             # Looks, mask filters, AI recipes, stack modes
│       ├── i18n.js                # UI localization
│       └── i18n-data.js           # Translation dictionaries for 6 target languages
├── tests/
│   └── engine_smoke.mjs           # Frontend rendering smoke test
├── LICENSE
└── README.md
```

## Local API

The server exposes the following endpoints for scripting and further development. Requests and responses are primarily UTF-8 JSON; uploads, masks, and exports use binary payloads.

| Method and path | Description |
| --- | --- |
| `GET /api/health` | Returns the version, model loading status, and number of library photos |
| `GET /api/library` | Returns all library records, including mask metadata and each photo’s edit state |
| `POST /api/import?name=...` | Raw image bytes as the request body; append `&skipMasks=1` to skip AI masks |
| `POST /api/analyze` | JSON: `{"photoId":"..."}`. Generates or regenerates AI masks while preserving the manual mask |
| `POST /api/manual-mask?photoId=...` | Grayscale PNG mask bytes as the request body; saves or replaces the photo’s manual mask |
| `POST /api/state` | JSON: `{"photoId":"...","state":{...}}`. Saves the non-destructive edit state |
| `POST /api/stack` | JSON: `{"ids":[...],"mode":"average","align":true}`. Returns a new photo record |
| `POST /api/export` | JSON: `{"photoId":"...","state":{...},"format":"jpeg","quality":92,"longEdge":"original"}`. Returns the rendered image as binary data |
| `DELETE /api/photos/{id}` | Removes a photo and its derived files from the library |

For `/api/stack`, `mode` accepts `average`, `max`, `median`, `fusion`, or `focus`. For `/api/export`, `format` accepts `jpeg` or `png`, and `longEdge` accepts `original`, `4k`, `2k`, `1600`, or a numeric pixel value.

## Data, Privacy & Limitations

- **Where data lives**: Library records, photo working copies, and masks are stored under `data/`; set `INSPICRETE_DATA_DIR` to relocate them. Theme, language, custom presets, and some interface preferences are stored in browser `localStorage`. The app has no account system, telemetry, or cloud sync.
- **Source material**: Imports and exports never overwrite your original files. Internally, however, the app stores a normalized JPEG working copy with a long edge of at most 6000 px. It does not retain original RAW container data, complete EXIF metadata, or camera color profiles; exports only add application-specific EXIF / PNG metadata. Back up the originals separately when those details matter.
- **Model downloads**: Dependencies and models require network access during initial setup. After installation, image processing does not depend on external services.
- **Before publishing**: When publishing a repository or sharing an archive, exclude `.venv/`, `__pycache__/`, `data/library.json`, `data/photos/`, `data/masks/`, `data/exports/`, and the large `models/*.onnx` files. They may contain personal photos, thumbnails, masks, and edit history, and model weights exceed GitHub’s regular file-size limit. Models can be downloaded again with `download_models.py`.
- **Do not expose the server directly**: The app has no login, authorization, or TLS and listens only on `127.0.0.1` by default. Do not use `--host` to expose it on untrusted networks, and do not deploy it directly to the public internet.
- **Format limits**: HEIC is not supported. Camera RAW compatibility depends on whether rawpy / LibRaw supports the specific camera model.
- **AI limits**: Subject, skin, and sky detection vary with image complexity; low-contrast scenes, heavy occlusion, or highly stylized images may need manual refinement. ONNX Runtime uses the CPU by default, so processing time depends on image size and hardware.

## Testing

```bash
node tests/engine_smoke.mjs
```

Expected output:

```text
engine smoke test: OK
```

The smoke test requires neither a browser nor Python. It uses generated pixel patterns to exercise basic adjustments, shadow and highlight compression, blur, mask overlay, Color Mixer, manual mask layers, Tone Curve, Color Grading, HDR, light sources, and pixel stretching and sorting.

## Contributing

Issues and pull requests are welcome. If you change rendering logic:

1. Check both `static/js/engine.js` and `image_engine.py` so preview and export behavior stay consistent.
2. Run `node tests/engine_smoke.mjs` and add tests for new features.
3. When changing interface text, update every language dictionary in `static/js/i18n-data.js`.
4. Do not include personal library data, original photos, or large model weights in commits.

## License & Credits

Project code is licensed under the [MIT License](LICENSE), Copyright © 2026 Alvin / InspiCrete.

Third-party components remain under their respective licenses:

- **U2Net / U2Netp** — Xuebin Qin et al., *U²-Net: Going Deeper with Nested U-Structure for Salient Object Detection*; models are distributed via [rembg](https://github.com/danielgatis/rembg) under the Apache License 2.0.
- **ONNX Runtime** (MIT), **OpenCV** (Apache License 2.0), **NumPy** (BSD-3-Clause), **Pillow** (HPND), **rawpy** (MIT), and **LibRaw** (LGPL 2.1 / CDDL dual license).
- **Roboto** and **Material Symbols** — Google, Apache License 2.0; font files are bundled with the project.

Models, fonts, and other third-party components remain the property of their respective authors. Follow their licenses when using or redistributing them.

---

<div align="center">
  <sub>InspiCrete PhotoEffect · v27.0101 -Alvin · Crafted with care by Alvin</sub>
  <br>
  <sub>Every photograph, a spark of inspiration.</sub>
</div>
