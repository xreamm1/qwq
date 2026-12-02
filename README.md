<p align="center">
  <a href="https://xreamm1.github.io/qwq/"><img src="docs/cover.svg" alt="qwq — a local image and video effects studio" width="100%"></a>
</p>

<p align="center">
  <strong>Make photos and videos look like something else.</strong><br>
  A free creative studio that runs on your device — with no accounts, subscriptions, or processing server.
</p>

<p align="center">
  <a href="https://xreamm1.github.io/qwq/"><strong>Live website</strong></a> ·
  <a href="https://xreamm1.github.io/qwq/app/"><strong>Open the studio</strong></a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#what-to-expect">What to expect</a>
</p>

---

## Your image. Your style.

Turn a photo into ASCII, chunky pixels, a print-style composition, a glass distortion, or a new color palette. Combine looks in **Flow**, fine-tune the result, and export it without a watermark.

<table>
  <tr>
    <td align="center"><img src="landing-assets/hero/characters-after-1280.webp" width="280" alt="ASCII cloud preview"><br><sub>ASCII &amp; text</sub></td>
    <td align="center"><img src="app/media/preview-risograph.jpg" width="280" alt="Risograph style reference"><br><sub>Print &amp; paper</sub></td>
    <td align="center"><img src="app/media/preview-flutedglass.jpg" width="280" alt="Fluted glass style reference"><br><sub>Glass &amp; distortion</sub></td>
  </tr>
</table>

<sub>Bundled gallery images are visual references. The independent local renderers can produce different results.</sub>

## Inside the studio

| Feature | What you can do |
| :--- | :--- |
| **127 style presets** | Explore ASCII, pixel art, dithering, print, geometry, color, glass, blur, and signal-inspired looks. Presets share some rendering techniques. |
| **Live adjustments** | Change cell size, intensity, brightness, contrast, saturation, character ramps, and palettes. |
| **Flow** | Connect a linear sequence of up to eight effects. Move the cards, change the order, and see source and output previews. |
| **Finishing touches** | Add text, rotate, mirror, crop to an aspect ratio, or paint a mask to reveal the source. |
| **Post-processing** | Stack vignette, scan lines, bloom, grain, glitch, and RGB split. |
| **Portable recipes** | Save presets in your browser or import and export them as JSON. |
| **Image exports** | Download PNG, JPEG, or WebP up to **3840 px on the longest edge**. |
| **Text & video** | Export ASCII text or record silent WebM video using your browser encoder. |
| **Two languages** | Choose English or Russian on your first visit; switch anytime with **RU / EN**. |

### Dedicated local renderers

The studio includes dedicated implementations for thermal color mapping, brightness-run pixel sorting, CMYK ink dots, oil-style neighborhood filtering, watercolor, clay, stippling, crosshatching, engraving, Truchet patterns, gradient maps, duotone, embossing, chrome, polar transforms, twirl, and several glass displacement patterns.

These complement the shared ASCII, cell, dither, edge, distortion, and blur renderers. Everything runs in the browser through Canvas 2D and standard web APIs.

## Get started

1. Open the [studio](https://xreamm1.github.io/qwq/app/) and choose your language.
2. Upload an image or video, drop a file onto the preview, paste an image, or try a bundled demo.
3. Choose a style and adjust the controls. Open **Flow** to combine effects.
4. Select **Export**, choose a format and resolution, and download the result.

**Shortcuts:** `Ctrl/Cmd + V` pastes an image; `Ctrl/Cmd + Z` undoes a change; `Ctrl/Cmd + Shift + Z` redoes it.

## Run locally

No build step, package installation, API keys, or environment variables are required.

```sh
git clone https://github.com/xreamm1/qwq.git
cd qwq
python -m http.server 18943 --bind 127.0.0.1
```

Open [localhost:18943](http://localhost:18943/). Serve the folder over HTTP rather than opening the HTML files directly.

## Privacy

Uploaded media is processed locally and is not sent to an image-processing service. Language preferences and saved recipes use browser storage. Clearing that storage removes them.

GitHub Pages serves the application files when you use the hosted version. The site has no application analytics, login, payment integration, or external rendering API.

## What to expect

- **Independent effects:** this is a local implementation inspired by a visual reference, not a byte-for-byte recreation of its rendering engine. Some presets are variations of the same algorithm.
- **Procedural styling:** no generative AI model, cloud render queue, or MCP service is included.
- **Linear Flow:** graph branching is not implemented, and the main adjustments are shared across the chain.
- **Browser video:** WebM export is silent and records in real time. Codec support, frame rate, and 4K performance depend on your browser and hardware. MP4 is not promised.
- **Local media:** the gallery contains bundled files, so it does not depend on remote image URLs.

## Project map

```text
app/
  core.js          Preset catalog, palettes, and shared math
  renderer.js      Shared Canvas 2D renderers
  advanced.js      Dedicated image-processing algorithms
  studio.js        Editor, Flow, masks, recipes, and export
  translate.js     English / Russian interface
  media/           Bundled previews and demo images
landing-assets/    Fonts and landing media
tests/             Core checks and browser renderer checks
```

## Checks

```sh
node tests/core.mjs
```

Open [`tests/render.html`](https://xreamm1.github.io/qwq/tests/render.html) for the browser rendering check. It verifies that every preset renders a nonempty image with the expected dimensions.

Manual checks cover language selection, file upload, style switching, Flow, JSON recipes, a **3840 × 2016 PNG**, and a decoded **24-frame WebM**. This does not guarantee identical performance on every browser or device.

## Media & fonts

Bundled fonts and reference/demo images retain their existing rights. This repository does not grant a new license to third-party assets.

---

<p align="center"><strong>qwq</strong><br><sub>Open a file. Find a look. Make it yours.</sub></p>
