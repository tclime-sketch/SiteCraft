# Widget foundation and identities

## What changed

All **339 palette widgets** now inherit the `sc-widget-root` foundation in the
editor and exported documents. The repeated generic catalog treatment is replaced
by **220 explicit type-to-composition registrations** (including the legacy
passwordless-signup type). Dedicated chart, media, game, Surprise and classic
renderers retain their behavior and receive scoped identity treatments.

The identity map is hand-assigned by purpose, not by random color or an ID hash:

- Commerce: product display, illustrated bundle, price lockup, receipt, size
  segments, quantity stepper, payment chips and perforated ticket tiers.
- Editorial: oversized feature, serif pull quote, byline, terminal, reading note,
  numbered summary and illustrated post list.
- Information: definition rows, specification sheet, comparison table, timelines,
  roadmap cards, schedule and calendar.
- People: circular author portrait, arched speaker portrait, instructor panel,
  resume strip, member stack and team/speaker grids.
- Navigation: breadcrumbs, numbered contents, previous/next, navbar, side menu,
  jump links and multi-column footer.
- Interaction: real native form fields, selectable variants, local poll, file
  chooser, accessible day tabs and draggable before/after comparison.

Siblings receive distinct typography, composition, proportions, grouping and
silhouettes in `widgetIdentities.css`, not just a changed heading. Classic cards,
profiles, team members, author boxes, event cards and price menus also have distinct
first-insert compositions. Existing explicit appearance skins remain authoritative.

## Base

- `src/editor/widgetFoundation.ts`: type/family map, validated color variables,
  shared default palette and offline sample SVG illustrations.
- `src/styles/widgetFoundation.css`: scoped `--sw-*` tokens for system/monospace
  type, 4px spacing unit, padding, gaps, radii, text sizes, semantic colors,
  borders and focus. Every root gets its own palette, so adjacent light/dark
  widgets do not leak styles into one another.
- `src/styles/widgetIdentities.css`: family layouts and type-specific rules.
  Flexible grids and widget-width container queries keep the designs usable
  inside narrow columns as well as mobile pages.
- `src/editor/designedWidgets.ts`: a single escaped HTML renderer shared by the
  editor, Preview and export. Uploaded assets still resolve through the existing
  asset mechanism; URLs are sanitized.
- `src/editor/widgetFoundationRuntime.ts`: local interactions, event cleanup,
  clipboard fallback, native validation, tabs and event countdowns. The function
  is self-contained and serialized into exported HTML without imports.

The widget palette is intentionally independent of the editor's `--ui-*` tokens.
User-selected page/widget colors and saved appearance settings are preserved.

## Defaults and compatibility

`src/editor/widgetDefaults.ts` refines defaults at creation time. It adds
purposeful sample copy, realistic lists, future event dates and editable embedded
illustrations instead of empty media boxes. Default objects and nested arrays
are cloned, preventing edits to one widget from changing future inserts.
Existing projects are **not migrated or rewritten**; their stored content and
custom colors are not replaced with the new samples.

No hosting or backend is invented. New form templates validate locally and clearly
report when no destination is configured. An optional **Form recipient** property
opens a mailto draft; it does not claim that a message was sent. Poll choices and
file selection are local demonstrations, not server-side collection. QR blocks
require an actual QR image; the empty state is not a fake scannable code.
External embeds still require the appropriate external service or media URL.

Exported CSS contains the foundation and identity styles verbatim. Exported HTML
contains the tiny runtime, native controls and inline SVG artwork. No new runtime
dependency, font service, stylesheet CDN or JavaScript framework is needed by
the generated site.

## Verification

```sh
npm run typecheck
npm run build:renderer
npm run test:regressions
node tests/widget-foundation.mjs
```

The additional test renders every default widget, checks safe cloned defaults and
escaped content, exercises new interactions in exported HTML and Preview, opens
them in the production editor, and checks a 390px mobile page. Contact sheets and
screenshots are saved in `/tmp/opencode/sitecraft-widget-foundation`.
