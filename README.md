# SiteCraft

<div align="center">
  <img src="public/icon.png" alt="SiteCraft logo" width="88">
</div>

<h1 align="center">SiteCraft</h1>

<p align="center">
  <strong>Build your site, block by block.</strong><br>
  A visual desktop website builder with drag-and-drop widgets, interactive previews, and static-site export.
</p>

<div align="center" style="margin: 24px 0; padding: 16px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; color: white; max-width: 600px; margin-left: auto; margin-right: auto;">
  <h2 style="margin-top: 0; color: white;">SiteCraft 3.0.0</h2>
  <p style="margin-bottom: 0; opacity: 0.9;">
    The editing canvas now uses the same widget HTML, CSS and appearance skins as Preview and export.
  </p>
</div>

<p align="center">
  <a href="https://img.shields.io/badge/version-3.0.0-2563eb?style=for-the-badge">
    <img src="https://img.shields.io/badge/version-3.0.0-2563eb?style=for-the-badge" alt="Version 3.0.0">
  </a>
  <a href="https://img.shields.io/badge/platform-Linux%20%7C%20Windows-6366f1?style=for-the-badge">
    <img src="https://img.shields.io/badge/platform-Linux%20%7C%20Windows-6366f1?style=for-the-badge" alt="Linux and Windows">
  </a>
</p>

<p align="center">
  <a href="#getting-started">Get started</a> ·
  <a href="#widgets">Explore widgets</a> ·
  <a href="#development">Build from source</a> ·
  <a href="https://github.com/tclime-sketch/SiteCraft/issues">Report a bug</a>
</p>

---

## What is SiteCraft?

Create landing pages, portfolios, business websites, and playful interactive experiences without writing page code. Edit locally, save your project, and export a static website you can host on any static hosting service.

> **Beta software:** save your work regularly. External embeds and connected services require internet access and remain subject to their providers' restrictions.

## ✨ Highlights

- **Visual editor:** drag, position, resize, duplicate, and reorder widgets
- **Multi-page projects:** create pages and connect them with internal links
- **Five page layouts:** free placement, single column, two columns, three columns, and Hero + cards
- **Design studio:** customize widget spacing, corners, borders, surface colors, opacity, and shadows
- **Interactive Preview:** test the generated site in Fit, Desktop, Tablet, and Mobile views
- **Draggable Live Preview:** keep a desktop preview nearby while editing
- **Portable exports:** generate a ZIP or folder containing HTML, CSS, JavaScript, and uploaded assets
- **Workspace preferences:** light/dark themes, interface zoom, and remembered Live Preview settings
- **Motion tools:** record widget movement, apply animations, and delay a widget's appearance

## 📦 Widgets

### Content and website building

Build pages with headings, text, images, buttons, galleries, navigation, cards, pricing sections, testimonials, tables, forms, business information, and more.

Additional tools include Google Search, Print Page, remembered toggles, calendar events, recently viewed pages, and downloadable files.

### Media and charts

- YouTube embeds with covers, click-to-play, start time, portrait/landscape formats, and playback options
- Video widgets and TikTok embeds
- Audio players, playlists, podcast cards, a spinning **Vinyl Player**, and a **Soundboard**
- File and audio uploads, with local assets included in exports
- Bar, column, line, and donut charts with editable values, colors, units, and legends

#### Media organization

| Folder | Contents |
|---|---|
| **Images & documents** | Images, documents, video widgets, and other visual media |
| **áudio** | Audio widgets, players, playlists, and sound pads |

### Interactive experiences

| Widget | Experience |
|---|---|
| **Spotlight 3D** | A tilting card with a cursor-following glow |
| **Cosmic Portal** | An animated starfield with pointer connections and touch ripples |
| **Orbital Deck** | A 3D card gallery with arrow, keyboard, and swipe controls |
| **Prism Cards** | Luminous cards that flip to reveal another side |
| **Neon Sketch** | A glowing drawing canvas with mirroring, undo, clearing, and PNG download |
| **Focus Garden** | A focus timer with a breathing guide and a gradually blooming garden |
| **Lucky Wheel** | A customizable wheel that randomly selects an idea or option. No real prizes are awarded |
| **Habitation Run** | A city runner where clearing 30 houses earns €300,000 and displays **YOU WIN!** |

> Habitation Run includes three difficulty levels, day/sunset/night scenery, optional double jumps, pause/resume, sound controls, and saved personal-best scores.

The five newest experiences are available in the **Surprises** category.

## 🚀 Getting started

### Using a packaged build

Use a packaged build when provided, or [build from source](#development). Binary packages are separate from the source code; cloning this repository does not install the application.

| Platform | Package |
|---|---|
| Linux x64 | `SiteCraft-3.0.0-x86_64.AppImage` |
| Windows x64 | `SiteCraft-3.0.0-Portable.exe` |

On Linux, make the AppImage executable before launching it:

```bash
chmod +x SiteCraft-3.0.0-x86_64.AppImage
./SiteCraft-3.0.0-x86_64.AppImage
```

### Build your first page

1. Drag widgets from the widget bar onto the canvas
2. Select a widget to edit its content and appearance in **Properties**
3. Choose a **Page layout**, or use free layout to position widgets yourself
4. Add more pages and internal links as needed
5. Open **Preview** to try interactions and check different screen sizes
6. Save your editable project through **Settings → Projects**
7. Export the finished website as a ZIP or folder

#### Layout tips

- Automatic layouts arrange existing widgets; they do not add sample content
- Use at least three widgets to see the differences between the layout patterns
- Use the ↑ / ↓ controls to change widget order
- The editor keeps desktop columns visible. Preview and exported sites stack columns below **560 px**
- Returning to free layout preserves your original widget coordinates

## 📤 Export and publish

Choose **Export → Export as ZIP** or **Export as Folder**.

The exported site contains:

```text
index.html
other-page.html
styles.css
assets/
```

Additional HTML pages and the `assets/` directory depend on your project. Interactive widgets use inline JavaScript.

Upload the exported files to a static host such as Cloudflare Pages, GitHub Pages, or Netlify. Follow the host's upload or deployment instructions, and keep the exported directory structure intact.

> **Visitors do not need SiteCraft, Electron, Node.js, or a SiteCraft account to view the exported website.**

> An exported website is not the editable project file. Keep your saved project if you want to continue editing it in SiteCraft.

## 🛠️ Development

### Requirements

- Node.js **20+** and npm
- A desktop environment capable of running Electron
- Platform-specific packaging dependencies for release builds

Clone the repository and install its locked dependencies:

```bash
git clone https://github.com/tclime-sketch/SiteCraft.git
cd SiteCraft
npm ci
npm run dev
```

This starts the Vite development server and Electron application.

#### Windows PowerShell

The combined development script uses POSIX-style environment variables. On Windows, use two terminals instead.

**Terminal 1**

```powershell
npx vite
```

**Terminal 2**

```powershell
npm run build:electron
$env:VITE_DEV_SERVER_URL = "http://localhost:5173"
npx electron .
```

### Build packages

Install dependencies with `npm ci` before building.

| Command | Output |
|---|---|
| `npm run build` | Linux AppImage |
| `npm run build:win` | Windows x64 installer and portable executable |
| `npm run build:renderer` | Production renderer in `dist-renderer/` |
| `npm run build:electron` | Compiled Electron code in `dist-electron/` |

Packaged applications are written to **`release/`**. Cross-platform packaging can require additional tools; building on the target platform is the simplest starting point.

### Checks and tests

```bash
npm run typecheck
npm run test:regressions
```

The regression suite runs Electron and checks exported widgets, Preview behavior, layouts, media, project handling, and motion recording. It needs a graphical environment or a suitable virtual display.

To use a specific Electron binary on Linux:

```bash
SITECRAFT_TEST_ELECTRON=/path/to/electron npm run test:regressions
```

A production smoke test is also available after building the renderer:

```bash
/path/to/electron tests/production-smoke.cjs
```

### Project structure

```text
electron/              Desktop application, IPC, project handling, and export
src/components/        Editor interface, canvas, properties, settings, and previews
src/editor/           Widget catalog, shared runtimes, and site serialization
src/store/            Editor state and project operations
src/styles/           Application and widget styles
src/types/            Shared TypeScript types
tests/                Functional regressions and production smoke tests
public/               Renderer assets
build/                Packaging resources
```

**Built with:** Electron, React, TypeScript, Vite, Zustand, dnd-kit, and JSZip.

Source files are available directly in this repository. Generated builds and `node_modules/` are excluded from version control.

## ⌨️ Keyboard shortcuts

| Action | Shortcut |
|---|---|
| Save project | `Ctrl + S` |
| Open Preview | `Ctrl + P` |
| Undo | `Ctrl + Z` |
| Redo | `Ctrl + Shift + Z` or `Ctrl + Y` |
| Duplicate selected widget | `Ctrl + D` |
| Cut / paste widget | `Ctrl + X` / `Ctrl + V` |
| Delete selected widget | `Delete` or `Backspace` |
| Move widget in free layout | Arrow keys |
| Move by 10 px in free layout | `Shift` + arrow keys |
| Deselect / close Preview | `Esc` |

In automatic layouts, arrow keys reorder the selected widget instead of moving its free-layout coordinates.

## 🆕 What's new in 3.0.0

- The editing canvas now uses the same widget HTML, CSS and appearance skins as Preview and export
- Preview opens at **Match canvas** width by default; Live Preview uses the actual canvas width rather than a forced 1000px minimum
- Unified widget padding, typography, responsive breakpoints and free-layout page sizing
- Retained the professional editor chrome and shared foundation for all 339 widgets, including the redesigned catalog defaults
- Updated Linux AppImage and Windows portable packaging to 3.0.0

### Previous release: 2.0.2

- Rebranded the application as **SiteCraft** with a new ArtCraft-inspired engraved bear app icon
- Updated package metadata, window titles, project dialogs, and workspace preferences for the new name
- Included everything from **2.0.1**:
  - Added **Orbital Deck, Prism Cards, Neon Sketch, Focus Garden, and Lucky Wheel**
  - Separated audio-only widgets from videos and other visual media
  - Fixed scrollbars covering widget names at different interface zoom levels
  - Added distinct layout miniatures and corrected desktop/mobile preview inconsistencies
  - Added device-size Preview controls, anchor navigation, downloads, and Escape handling
  - Prevented Live Preview from automatically starting media
  - Renamed the game to **Habitation Run**, without a numbered suffix

## ⚠️ Known limitations

- **YouTube:** desktop embeds supply application identification when needed and offer a "Watch on YouTube" fallback. Restricted videos, network conditions, and YouTube policies can still prevent playback. The reported error **151** has not been independently reproduced, so it is not claimed to be conclusively fixed.
- **External content:** remote media and third-party embeds require internet access
- **Forms and service widgets:** not every catalog widget includes a working backend. Some are visual placeholders or links; collecting submissions, sending email, payments, and authentication require an appropriate external service or backend
- **Browser storage:** game records and remembered widget state are local to the browser/device. Neon Sketch drawings are temporary unless downloaded as PNG
- **Platforms:** current packaging targets Linux and Windows. No macOS package is configured
- **Windows releases:** the current build process does not configure a code-signing certificate
- **Language:** the editor interface is in English

## 🤝 Contributing and reporting issues

Bug reports, suggestions, and focused pull requests are welcome.

Open an [issue](https://github.com/tclime-sketch/SiteCraft/issues) for bugs or feature requests, or submit a pull request with a clear description of your changes.

For a bug report, include your operating system, SiteCraft version, reproduction steps, expected behavior, and screenshots or error messages when possible. Remove private content before sharing project files.

Before submitting code changes, run the type checks and regression suite. For widget changes, check both the editor and exported site.

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE).

The SiteCraft bear logo adapts a public-domain bear illustration from the Pearson Scott Foresman collection.