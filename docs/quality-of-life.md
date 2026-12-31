# Editor quality-of-life upgrades

These are eight independent changes, kept in the requested implementation order.
The existing widget skins and HTML/CSS/JavaScript export remain in use. No new
dependencies were added.

## 1. History

Use the Undo/Redo buttons or Ctrl+Z / Ctrl+Shift+Z (Ctrl+Y also works).
Content, geometry, appearance, layout and page operations restore together with
the active page and selection. Repeated edits of the same fields within 650 ms
coalesce. Resize and drag gestures explicitly bracket one command. A new edit
after undo discards the redo branch. Opening a different project isolates its
history; reopening that project's path restores its in-memory editing session.
Starting a new project starts a fresh history. Histories last until the app exits.

## 2. Autosave and recovery

Widget project drafts are saved to localStorage after an 800 ms pause, at least
every four seconds while editing, and on page hide/close. Multiple project
drafts can be recovered in sequence. Recovery copies are not portable backups:
they refer to this installation's uploaded asset library.

On reopen, choose **Recover unsaved project** or **Discard recovery copy**.
The status distinguishes **Saved locally** from a manually saved project file.
Undoing back to the manually saved content clears the dirty marker. Storage
errors are shown rather than silently claiming success. Static-site source
files still use their own explicit save and unsaved-edit confirmation.

## 3. Canvas tools

- Shift+click toggles a widget in the selection; dragging empty canvas draws a
  selection rectangle. Escape clears the selection.
- Delete/Backspace deletes the selection; Ctrl+D duplicates it.
- Arrow keys nudge by 1 px, Shift+arrows by 10 px. Structured layouts reorder
  instead of changing their preserved free-layout coordinates.
- Drag a selected widget's grip to move the group. Alignment and distribution
  work in free layout; distribution needs at least three widgets.
- Smart guides snap moving selections and resized right edges within six screen
  pixels of canvas/widget edges or centers. Width-only resizing is retained.
- Layer controls move selections forward/backward or to front/back without
  changing the relative order of selected widgets.
- Text entry and modal dialogs are protected from destructive canvas shortcuts.

## 4. Importing exports

New exports include `project.json` alongside the existing site files. **Import
project** accepts saved project archives, exported ZIPs, or an exported
`project.json` and its sibling `assets/` folder. Validation rejects malformed
geometry, missing block arrays, duplicate IDs and unsupported manifest versions.
Legacy single-page and v2 projects remain accepted. Imported assets with
conflicting filenames get unique names and their references are remapped.
Exports made before this feature cannot reconstruct widgets without a manifest.

## 5. Asset library

**Assets** lists uploaded files, image thumbnails, size, and usage in the current
project. Rename/replace updates exact references throughout every page, including
nested widget props and page backgrounds. Originals are retained so undo, other
open projects and recovery do not lose their files. Delete removes an unused
file from the library listing but retains its bytes for those same reasons.
Files over 5 MB are flagged, with confirmation before exporting referenced large
files. No automatic permanent garbage collection is performed.

## 6. Pages and links

The existing duplicate/reorder/homepage controls stay on page tabs and now
participate in history. A navigation widget's **Automatically list current pages**
option follows page names/order/homepage in canvas, Preview and export.
Removed-page links are highlighted on widgets and in Properties/page tabs,
including links embedded in text. Deleting a page does not silently rewrite
its links; undo restores the destination.

## 7. Export

The Export menu supports a page subset and optional PNG/JPEG compression.
Compression changes only exported copies and keeps originals when smaller;
other formats remain untouched. Optional CSS/JS compaction is conservative:
it reduces whitespace, preserving JavaScript line boundaries and leaving
complex regex/template scripts unchanged rather than risking behavior.

Exports warn about remote embeds/media/fonts, large files and missing or omitted
page targets. Selected HTML pages retain their original export filenames;
include the homepage to produce `index.html`. The manifest and assets contain
the selected pages. **Open exported site in browser** opens folder output or a
temporary extracted preview of ZIP output. These previews remain in the OS temp
directory for the browser to use and can be removed with normal temp cleanup.

## 8. Preview

Widget Properties can hide a widget on mobile (≤560 px) or tablet (561–1024 px).
Missing visibility settings mean visible, preserving old projects. The desktop
editing canvas keeps all widgets accessible. Preview/export apply the same
responsive classes. Live Preview refreshes from editor state, keeps its floating
position, and remembers Desktop/Tablet/Mobile mode. Preview scroll is retained
per page across updates; internal anchors still take priority.

## Verification

```sh
npm run typecheck
npm run build:renderer
npm run build:electron
node tests/qol-store.mjs
node tests/qol.mjs
npm run test:regressions
node tests/canvas-preview-parity.mjs
node tests/widget-foundation.mjs
```

Electron checks need a graphical desktop or virtual display. `tests/qol.mjs`
tests actual pointer gestures and uses isolated temporary data, not your projects.
