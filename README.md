<p align="center">
  <img src="docs/banner.svg" alt="SiteCraft 3.1.0 — Build your site, block by block. Interactive widgets, 100 premade sites, static HTML / CSS, preview & export." width="100%">
</p>

<p align="center">
  <a href="https://github.com/tclime-sketch/SiteCraft/releases/tag/3.1.0">
    <img alt="Version 3.1.0" src="https://img.shields.io/badge/version-3.1.0-4f46e5?style=for-the-badge">
  </a>
  <a href="https://github.com/tclime-sketch/SiteCraft/releases/tag/3.1.0">
    <img alt="Download release" src="https://img.shields.io/badge/release-v3.1.0-0ea5e9?style=for-the-badge">
  </a>
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-10b981?style=for-the-badge">
  <img alt="346 widgets" src="https://img.shields.io/badge/widgets-346-7c3aed?style=for-the-badge">
  <img alt="100 premade sites" src="https://img.shields.io/badge/premade_sites-100-f59e0b?style=for-the-badge">
  <img alt="40 themes" src="https://img.shields.io/badge/themes-40-0d9488?style=for-the-badge">
  <img alt="24 starters" src="https://img.shields.io/badge/starters-24-e11d48?style=for-the-badge">
</p>

<p align="center">
  <a href="#whats-new-in-310">What's new</a> ·
  <a href="#interactive-widgets">Interactive widgets</a> ·
  <a href="#premade-sites">Premade sites</a> ·
  <a href="#getting-started">Download</a> ·
  <a href="#development">Build from source</a> ·
  <a href="https://github.com/tclime-sketch/SiteCraft/issues">Report a bug</a>
</p>

---

## What is SiteCraft?

**SiteCraft is a local desktop website builder with two ways to work.**

- **Visual widget editor** — drag, arrange, resize, and style widgets on a canvas using a library of **346 widgets**, including six interactive ones. Apply motion, test interactions in Preview, then export a self-contained static website.
- **Static site editor** — open an existing folder of plain HTML and CSS, view the page where widgets normally live, and edit its source files beside the canvas. No widgets or conversion required.

Everything runs locally on your computer. Save editable projects, preview responsive layouts, export a ZIP, folder, or single HTML file, and host the result on any static hosting service.

> **Beta software:** save your work regularly. External embeds and connected services require internet access and remain subject to their providers' restrictions.

## A quick look

<p align="center">
  <img src="docs/editor-screenshot.png" alt="SiteCraft 3.1.0 editor showing the Interactive widget picker, colour palette canvas, and properties panel" width="100%">
</p>

<p align="center">
  <em>The visual canvas uses the same widget HTML, CSS, and appearance skins as Preview and export.</em>
</p>

### Interactive sites

Six new widgets put real visitor interactions inside editable, exportable static pages:

- **Palette Lab** — lock colours, shuffle the remaining swatches, copy hex codes, and reset.
- **Snippet Studio** — switch files and backgrounds, copy code, or save a text file. Code is shown as text and never executed.
- **Guide Finder** — search titles and answers locally and expand matching articles.
- **Terrain Atlas** — select numbered locations or names to read notes on an illustrated landscape.
- **Learning Path** — expand steps and check them off to update a progress bar.
- **Collection Browser** — filter images by category and expand them to read captions.

<p align="center">
  <img src="docs/interactive-sites.png" alt="Ten interactive premade homepages: Grain House, Colour Pantry, Code Garden, Common Map, Wild Canvas, Ridge Routes, Signal Stack, Quiet Cloud, Byte Size, and Open Manual" width="100%">
</p>

Ten premade sites — Grain House, Colour Pantry, Code Garden, Common Map, Wild Canvas, Ridge Routes, Signal Stack, Quiet Cloud, Byte Size, and Open Manual — put these widgets to work. Search **interactive** in the **Premade sites** gallery, then open **Preview** to try them. See [Interactive widgets](#interactive-widgets) for details.

<a id="premade-sites"></a>

### 100 premade sites

Use the top-bar **Premade sites** button to browse **100 editable, four-page demo websites** across business, creative, hospitality, shops, learning, events, community, outdoors, technology, and editorial subjects. The collection spans **12 design families** and **35 palettes**; each brand has its own typography, navigation, opening layout, illustration choices, and section order.

Search by name, industry, or style; filter by personality, family, layout, and light/dark mode; and preview any page at desktop, tablet, or mobile width. These fictional sites include original demo copy and theme-matched offline illustrations — not live services. See the [premade-site guide](docs/premade-sites.md) for examples, editing tips, and publishing notes.

## Highlights

| | |
|---|---|
| 🖱️ **Interactive widgets** | Palette Lab, Snippet Studio, Guide Finder, Terrain Atlas, Learning Path, and Collection Browser in **Insert → Interactive**. |
| 🏬 **100 premade sites** | Editable four-page sites in 12 design families, including ten interactive examples, with search, filters, and responsive previews. |
| 🎨 **40 themes & 24 starters** | Searchable design-token presets, light/dark variants, and three-page starter projects for many subjects. |
| 🧱 **346 widgets** | Text, media, marketing, commerce, forms, data, events, portfolio, utility, and playful widgets. |
| 🖥️ **Visual editor** | Drag, position, resize, duplicate, align, and reorder widgets with smart guides and layers. |
| 🗂️ **Multi-page projects** | Create pages, connect internal links, auto-list pages in navigation, and spot broken links. |
| 🧩 **Five page layouts** | Free placement, single column, two columns, three columns, and Hero + cards. |
| 🎛️ **Design studio** | Spacing, corners, borders, surface colors, opacity, shadows, reusable components, and CSS-variable tokens. |
| 👁️ **Interactive Preview** | Test Match canvas, Fit, Desktop, Tablet, and Mobile views, with a draggable Live Preview. |
| 🎬 **Motion & animation** | Record movement, apply presets, build keyframe timelines, and trigger on load, scroll, hover, or click. |
| 📱 **Responsive editing** | Edit tablet and mobile breakpoints with isolated overrides and visibility controls. |
| 🔍 **Site SEO** | Titles, descriptions, favicon, Open Graph image, canonical URL, sitemap, and robots.txt. |
| 📦 **Portable exports** | Static ZIP or folder, single-file HTML, and PWA-lite offline viewing with a hosting README. |
| 🧑‍💻 **Static HTML & CSS** | Open a non-widget site folder and edit its pages and stylesheets directly. |
| 💾 **Safety & recovery** | Grouped undo/redo, autosave, crash recovery, IndexedDB snapshots, and project import. |
| ⚙️ **Workspace preferences** | Light/dark interface, zoom, and remembered Live Preview settings. |

**Super upgrades:** reusable linked components, an opt-in CSS-variable design system, sandboxed Custom Code, configurable forms, 40 theme presets and 24 starters, animation timelines, IndexedDB snapshots, responsive editing, site SEO, single-file HTML, and PWA-lite export. See the [feature guide and compatibility decisions](docs/super-upgrades.md).

**Editor quality-of-life:** grouped Undo/Redo, local autosave and crash recovery, multi-selection with smart guides/alignment, project manifest imports, an asset manager, automatic navigation, export options, and breakpoint visibility. See the [usage and compatibility notes](docs/quality-of-life.md).

## Getting started

### Download SiteCraft 3.1.0

| Platform | Package | Download |
|---|---|---|
| **Linux x64** | `SiteCraft-3.1.0-x86_64.AppImage` | [Download](https://github.com/tclime-sketch/SiteCraft/releases/download/3.1.0/SiteCraft-3.1.0-x86_64.AppImage) |
| **Windows x64** | `SiteCraft-3.1.0-Portable.exe` | [Download](https://github.com/tclime-sketch/SiteCraft/releases/download/3.1.0/SiteCraft-3.1.0-Portable.exe) |

On Linux, make the AppImage executable before launching it:

```bash
chmod +x SiteCraft-3.1.0-x86_64.AppImage
./SiteCraft-3.1.0-x86_64.AppImage
```

The Windows portable build is unsigned, so SmartScreen may show a warning. Binary packages are separate from the source code; cloning this repository does not install the application.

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

SiteCraft includes **346 widgets** for building pages, adding media, collecting form input, showing data, and adding interactive experiences.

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

<a id="interactive-widgets"></a>

### Interactive widgets

Find these six widgets under **Insert → Interactive**. Each works locally, has editable content, and exports to static HTML.

| Widget | Try it in | What visitors can do |
|---|---|---|
| **Palette Lab** | Colour Pantry | Lock colours, shuffle the remaining swatches, copy hex codes, and reset. |
| **Snippet Studio** | Byte Size, Signal Stack, Code Garden | Switch files and backgrounds, copy code, or save a text file. Code is displayed as text and never executed. |
| **Guide Finder** | Open Manual, Quiet Cloud | Search titles and answers locally and expand matching articles. |
| **Terrain Atlas** | Common Map, Ridge Routes | Select numbered locations or names to read notes on an illustrated landscape. Marker positions are editable percentages; the map is fictional and unsuitable for navigation. |
| **Learning Path** | Code Garden, Ridge Routes | Expand steps and check them off to update a progress bar. Progress resets on reload. |
| **Collection Browser** | Grain House, Wild Canvas | Filter by category and expand images to read their captions. Replace the included images with your own in Properties. |

Visitor interactions are temporary. Copying can require permission from the browser; when unavailable, the widget selects the text for manual copying.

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

These older experiences live under **Surprises**, **Marketing**, and **Utility** in the widget picker.

## Export and publish

Choose **Export → Export as ZIP** or **Export as Folder**. The export menu also supports selecting a page subset, optional PNG/JPEG compression, CSS/JS compaction, dependency warnings, and **Open exported site in browser**.

The exported site contains:

```text
index.html
other-page.html
styles.css
assets/
project.json
README.md
```

Additional HTML pages and the `assets/` directory depend on your project. Interactive widgets use inline JavaScript.

- **ZIP / folder export** includes a hosting README, metadata files, and an editable `project.json` manifest. You can re-import the manifest and its assets later with **Import project**. Remove `project.json` before publishing if you do not want editable metadata public.
- **Single-file HTML** embeds one selected page's CSS and uploaded assets as data URLs. Remote services stay online, and links to other pages still need those pages hosted separately.
- **PWA-lite offline viewing** adds a manifest and service worker that cache local pages, styles, and assets after an initial online visit. It requires HTTPS or localhost, not `file://`; external embeds and APIs remain online dependencies.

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

Packaged applications are written to **`release/`**. Cross-platform packaging can require additional tools; building on the target platform is the simplest starting point. The Windows installer target needs Wine when built on Linux; the portable target can be built without it.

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
node tests/interactive.mjs
node tests/premade-sites.mjs
node tests/premade-browser.mjs
node tests/site-personality.mjs
node tests/theme-library.mjs
node tests/super.mjs
```

Standalone smoke tests are also available:

```bash
/path/to/electron tests/production-smoke.cjs
/path/to/electron tests/static-workspace.cjs
```

### Project structure

```text
electron/              Desktop application, IPC, project handling, static sites, and export
src/components/        Editor interface, canvas, properties, settings, previews, and source editors
src/editor/            Widget catalog, shared runtimes, premade sites, starters, and serialization
src/store/             Editor state and project operations
src/styles/            Application and widget styles
src/types/             Shared TypeScript types
tests/                 Functional regressions and smoke tests
public/                Renderer assets
build/                 Packaging resources
```

**Built with:** Electron, React, TypeScript, Vite, Zustand, dnd-kit, and JSZip.

Source files are available directly in this repository. Generated builds and `node_modules/` are excluded from version control.

## Keyboard shortcuts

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

## What's new in 3.1.0

- **Six interactive widgets:** Palette Lab, Snippet Studio, Guide Finder, Terrain Atlas, Learning Path, and Collection Browser in **Insert → Interactive**, with editable content, local behavior, and static HTML export.
- **Ten interactive premade sites:** Grain House, Colour Pantry, Code Garden, Common Map, Wild Canvas, Ridge Routes, Signal Stack, Quiet Cloud, Byte Size, and Open Manual showcase the new widgets. Search `interactive` in the Premade sites gallery.
- **100 premade sites:** editable four-page websites across 12 design families and 35 palettes, with individual typography, navigation, illustrations, and editable **Site personality** controls.
- **40 themes and 24 starters:** searchable theme presets with light/dark variants, and editable three-page starter projects across many subjects.
- **Super upgrades:** reusable linked components, CSS-variable design tokens, sandboxed Custom Code, form field builder, animation timelines, IndexedDB snapshots, breakpoint canvas editing, site SEO, single-file HTML export, and PWA-lite offline output.
- **Editor quality-of-life:** grouped undo/redo, autosave and crash recovery, multi-select with alignment/smart guides/layers, project import, asset library, automatic navigation, export options, and breakpoint visibility.
- **Tidier picker:** twelve redundant entries retired from the Insert and component menus while older projects keep rendering and export support. See [changes to the Insert menu](docs/premade-sites.md#changes-to-the-insert-menu).
- **Previous releases:** 3.0.1 added static-site HTML/CSS editing; 3.0.0 unified canvas, Preview, and export rendering across the widget library.

## Known limitations

- **YouTube:** desktop embeds supply application identification when needed and offer a "Watch on YouTube" fallback. Restricted videos, network conditions, and YouTube policies can still prevent playback. The reported error **151** has not been independently reproduced, so it is not claimed to be conclusively fixed.
- **External content:** remote media and third-party embeds require internet access.
- **Forms and service widgets:** not every catalog widget includes a working backend. The form builder submits to an HTTPS endpoint that accepts `FormData` and allows your origin, or opens a mailto draft; collecting submissions, sending email, payments, and authentication require an appropriate external service or backend.
- **Custom Code:** runs in an opaque-origin iframe with `allow-scripts` only. It cannot access the editor page, submit forms, make network fetches, or load remote scripts; HTTPS and data-URL images are allowed.
- **Custom fonts:** choosing a font family name does not download it; the font must already exist on the device or be supplied by your site.
- **Browser storage:** game records, remembered widget state, recovery drafts, and snapshots are local to the browser/device. Snapshots are local state versions, not portable backups of asset files. Neon Sketch drawings are temporary unless downloaded as PNG.
- **Premade sites:** every brand is fictional and labelled as a demonstration. Replace sample copy, pricing, and contact details with verified information before publishing.
- **Platforms:** current packaging targets Linux and Windows. No macOS package is configured.
- **Windows releases:** builds are unsigned, so SmartScreen may warn. The 3.1.0 Windows package was cross-built on Linux and has not been run on Windows in this environment.
- **Language:** the editor interface is in English.

## Contributing and reporting issues

Bug reports, suggestions, and focused pull requests are welcome.

Open an [issue](https://github.com/tclime-sketch/SiteCraft/issues) for bugs or feature requests, or submit a pull request with a clear description of your changes.

For a bug report, include your operating system, SiteCraft version, reproduction steps, expected behavior, and screenshots or error messages when possible. Remove private content before sharing project files.

Before submitting code changes, run the type checks and regression suite. For widget changes, check both the editor and exported site. For static-site changes, test HTML/CSS editing, saving, and returning to widgets.

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE).

The SiteCraft bear logo adapts a public-domain bear illustration from the Pearson Scott Foresman collection.
