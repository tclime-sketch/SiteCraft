# Canvas / Preview parity — 3.0.0

The old canvas had separate React renderers for classic and catalog widgets, while
Preview used exported HTML. Different heading sizes, markup, wrapper padding
(10px/12px versus 8px), page height estimates, editor theme overrides and viewport
widths caused visible differences.

`SiteWidgetBlock` now calls the same serializer renderer and appearance wrapper
used by export. It resolves local assets for the desktop protocol and attaches
editing-safe widget interactions with cleanup; links cannot navigate the editor
away from the project. Games, media, Surprises and the foundation reuse their
existing scoped initializers.

The canvas loads `siteCss()` under a native CSS `@scope` rooted at its dropzone.
The exported stylesheet is cached, not independently reimplemented. Viewport
media queries are evaluated against the logical page container, and `vw` units
are resolved against its measured width rather than the application window.
Chrome styles remain outside that scope. Canvas widget boxes use the same 8px
padding as exported `.sb-placed` boxes, without an extra border/content wrapper.

The logical desktop page is at least 760px wide and scrolls inside the workspace
when necessary. Preview defaults to **Match canvas**, copying its logical width
and height. Other device presets and Fit window remain available for responsive
testing. Live Preview no longer forces an unrelated 1000px width. Free-layout
minimum heights use the same helper in the editor and export.

Run `node tests/canvas-preview-parity.mjs` after `npm run build:renderer`. It compares
widget box dimensions and computed typography, padding, margins, radii and colors
for all 339 widgets across all five layouts. Reports are saved under
`/tmp/opencode/sitecraft-3-parity`.
