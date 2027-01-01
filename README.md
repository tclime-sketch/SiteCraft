<p align="center">
  <img src="docs/banner.svg" alt="SiteCraft 3.0.1 — Build your site, block by block. Drag & drop widgets, static HTML / CSS, preview & export." width="100%">
</p>

<p align="center">
  <a href="https://github.com/tclime-sketch/SiteCraft/releases/tag/3.0.1">
    <img alt="Version 3.0.1" src="https://img.shields.io/badge/version-3.0.1-4f46e5?style=for-the-badge">
  </a>
  <a href="https://github.com/tclime-sketch/SiteCraft/releases/tag/3.0.1">
    <img alt="Download release" src="https://img.shields.io/badge/release-v3.0.1-0ea5e9?style=for-the-badge">
  </a>
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-10b981?style=for-the-badge">
</p>

<p align="center">
  <a href="#getting-started">Get started</a> ·
  <a href="#widgets">Explore widgets</a> ·
  <a href="#development">Build from source</a> ·
  <a href="https://github.com/tclime-sketch/SiteCraft/issues">Report a bug</a>
</p>

---

## What is SiteCraft?

**SiteCraft is a local desktop website builder with two ways to work.**

- **Visual widget editor** — drag, arrange, resize, and style widgets on a canvas. Apply motion, test interactions in Preview, then export a self-contained static website.
- **Static site editor** — open an existing folder of plain HTML and CSS, view the page where widgets normally live, and edit its source files beside the canvas. No widgets or conversion required.

Everything runs locally on your computer. Save editable projects, export a ZIP or folder, and host the result on any static hosting service.

> **Beta software:** save your work regularly. External embeds and connected services require internet access and remain subject to their providers' restrictions.

## A quick look

**Interactive widgets:** open **Insert → Interactive** for Palette Lab, Snippet
Studio, Guide Finder, Terrain Atlas, Learning Path and Collection Browser.
Search **interactive** in Premade sites to try ten examples. Each widget
works locally with editable content and exports to static HTML.

**100 premade sites:** use the top-bar **Premade sites** button to browse editable
four-page demo websites across business, creative, hospitality, shops, learning,
events, community, outdoors, technology and editorial subjects. The collection
uses 35 palettes and 12 design families. Each brand has its own typography,
navigation, opening layout, illustration choices and section order.
Search by name, industry or style; filter by personality, family, layout and light/dark mode.
Preview any page at desktop, tablet or mobile width. These fictional sites include
original demo copy and theme-matched offline illustrations, not live services.
See the [premade-site guide](docs/premade-sites.md).

<p align="center">
  <img src="docs/editor-screenshot.png" alt="SiteCraft editor showing the widget canvas, page layouts, and properties panel" width="100%">
</p>

<p align="center">
  <em>The visual canvas uses the same widget HTML, CSS, and appearance skins as Preview and export.</em>
</p>

## ✨ Highlights

**Super upgrades:** reusable linked components, an opt-in CSS-variable design system,
sandboxed Custom Code, configurable forms, 40 theme presets and 24 starters,
animation timelines, IndexedDB snapshots, responsive editing, site SEO, single-file
HTML and PWA-lite export. See the [feature guide and compatibility decisions](docs/super-upgrades.md).

**Editor quality-of-life:** grouped Undo/Redo, local autosave and crash recovery,
multi-selection with smart guides/alignment, project manifest imports, an asset
manager, automatic navigation, export options, and breakpoint visibility.
See the [usage and compatibility notes](docs/quality-of-life.md).

| | |
|---|---|
| 🧱 **Visual editor** | Drag, position, resize, duplicate, and reorder widgets. |
| 🗂️ **Multi-page projects** | Create pages and connect them with internal links. |
| 🧩 **Five page layouts** | Free placement, single column, two columns, three columns, and Hero + cards. |
| 🎨 **Design studio** | Customize widget spacing, corners, borders, surface colors, opacity, and shadows. |
| 👁️ **Interactive Preview** | Test the generated site in Match canvas, Fit, Desktop, Tablet, and Mobile views. |
| 🪟 **Draggable Live Preview** | Keep a desktop preview nearby while editing. |
| 📦 **Portable exports** | Generate a ZIP or folder containing HTML, CSS, JavaScript, and uploaded assets. |
| ⚙️ **Workspace preferences** | Light/dark themes, interface zoom, and remembered Live Preview settings. |
| 🎬 **Motion tools** | Record widget movement, apply animations, and delay a widget's appearance. |
| 🧑‍💻 **Static HTML & CSS** | Open a non-widget site folder and edit its pages and stylesheets directly. |

## 🚀 Getting started

### Download SiteCraft 3.0.1

| Platform | Package | Download |
|---|---|---|
| **Linux x64** | `SiteCraft-3.0.1-x86_64.AppImage` | [Download](https://github.com/tclime-sketch/SiteCraft/releases/download/3.0.1/SiteCraft-3.0.1-x86_64.AppImage) |
| **Windows x64** | `SiteCraft-3.0.1-Portable.exe` | [Download](https://github.com/tclime-sketch/SiteCraft/releases/download/3.0.1/SiteCraft-3.0.1-Portable.exe) |

On Linux, make the AppImage executable before launching it:

```bash
chmod +x SiteCraft-3.0.1-x86_64.AppImage
./SiteCraft-3.0.1-x86_64.AppImage
```

Binary packages are separate from the source code; cloning this repository does not install the application.

### Build with widgets

1. Drag widgets from the widget bar onto the canvas
2. Select a widget to edit its content and appearance in **Properties**
3. Choose a **Page layout**, or use free layout to position widgets yourself
4. Add more pages and internal links as needed
5. Open **Preview** to try interactions and check different screen sizes
6. Save your editable project through **Settings → Projects**
7. Export the finished website as a ZIP or folder

**Layout tips**

- Automatic layouts arrange existing widgets; they do not add sample content
- Use at least three widgets to see the differences between the layout patterns
- Use the ↑ / ↓ controls to change widget order
- The editor keeps desktop columns visible. Preview and exported sites stack columns below **560 px**
- Returning to free layout preserves your original widget coordinates

### Work with a static HTML/CSS site

1. Click **Open static site** on the top bar and choose a folder containing an `.html` page
2. The site appears in the main canvas area with its local styles and images
3. Click **Edit HTML/CSS** on the top bar to open the source panel beside the canvas
4. Pick an `.html` or `.css` file, edit it, then click **Save file and refresh**
5. Use the page selector to preview other HTML pages in the folder
6. Click **Back to widgets** to return to the project you had open

> Scripts are disabled in the static-site canvas. Changes are saved to the original files; **Reload from disk** discards local edits to the selected file. In a widget project, **View code** shows the generated HTML and CSS read-only.

## Widgets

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

> An exported website is not the editable project file. Keep your saved project if you want to continue editing it in SiteCraft. Static sites opened with **Open static site** stay as plain HTML/CSS files in their original folder.

## Development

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

Additional focused checks after building the renderer:

```bash
/path/to/electron tests/production-smoke.cjs
/path/to/electron tests/static-workspace.cjs
```

### Project structure

```text
electron/              Desktop application, IPC, project handling, static sites, and export
src/components/        Editor interface, canvas, properties, settings, previews, and source editors
src/editor/            Widget catalog, shared runtimes, and site serialization
src/store/             Editor state and project operations
src/styles/            Application and widget styles
src/types/             Shared TypeScript types
tests/                 Functional regressions and smoke tests
public/                Renderer assets
build/                 Packaging resources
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

In automatic layouts, arrow keys reorder the selected widget instead of moving its free-layout coordinates. In the static-site source editor, `Ctrl + S` saves the current file.

## 🆕 What's new in 3.0.1

- **Open static site:** choose a folder of plain HTML/CSS and view it in the main canvas area
- **Edit HTML/CSS:** edit page and stylesheet source beside the canvas, save back to disk, and refresh the preview
- **View code:** inspect the generated HTML and CSS of a widget project read-only
- Static-site previews load relative local assets with scripts disabled; unsaved edits prompt before leaving
- **Previous:** 3.0.0 unified the canvas, Preview, and export rendering across all 339 widgets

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

Before submitting code changes, run the type checks and regression suite. For widget changes, check both the editor and exported site. For static-site changes, test HTML/CSS editing, saving, and returning to widgets.

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE).

The SiteCraft bear logo adapts a public-domain bear illustration from the Pearson Scott Foresman collection.
