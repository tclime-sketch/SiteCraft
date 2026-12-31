# SiteCraft super upgrades

These features build on the existing widget serializer, skins, project history,
recovery and portable export format. Project metadata is additive under `meta`;
old projects load with empty components, disabled tokens and default SEO settings.
No new dependencies were added.

## 1. Reusable components

Select one or more widgets, open **Components** in the insert bar and choose
**Create from selection**. Insert linked instances from the same section.
**Edit master** edits content, relative geometry and design-studio appearance in
one dialog with a live preview. Simple properties have normal controls; structured
lists/links remain editable through advanced JSON.

Saving a master updates its instances on every page in one undoable command.
Instance origins and existing slot IDs remain stable. Internal widget-target
references are remapped for inserted/duplicated instances. Linked groups select
and move together; **Detach instance** restores independent ordinary widgets.
Deleting a master detaches its instances, rather than deleting their content.

Components are flattened to ordinary widget HTML in export: no component runtime
or framework is required. Their masters and links remain in `project.json` so a
reimport stays editable.

## 2. Design tokens

Open **Project studio → Design tokens**. Enable the system explicitly; legacy
projects otherwise keep their original styling. Light/dark sets contain palette,
body/heading fonts, radius, spacing, shadow and maximum content width. Choose
the Preview/export set, or emit both sets for the document's `data-theme`.

Exported CSS uses `--sc-*` custom properties. Existing widget skins consume the
variables without being replaced. Per-widget **Design token overrides** take
precedence; explicit appearance values can still override wrapper radius/padding.
Custom fonts must already exist on the device or be supplied by your site;
choosing a family name does not download a font.

## 3. Custom Code

**Text → Custom Code** accepts HTML, CSS and JavaScript with configurable height.
Source stays in the project and in the exported iframe's `srcdoc`. A shield badge
identifies code widgets in the canvas.

Code runs in an opaque-origin iframe with `allow-scripts` only. It cannot access
the editor/parent DOM, navigate the top page, submit forms, make network fetches
or load remote scripts. HTTPS images and data-URL images/fonts are allowed.
This isolation is deliberately retained in export, not silently removed.

## 4. Forms

Select a Contact Form and **Enable field builder**. Add/reorder/remove text,
email, textarea, select, checkbox, radio and date fields; set required flags and
validation messages. Field IDs are stable submission names. Native browser
validation works before submission, with inline validation/sending/success/error
messages and disabled submit controls during a request.

Configure an HTTPS endpoint that accepts `FormData` and supports your published
origin through CORS. Submissions use POST without credentials. A mailto destination
opens an email draft instead of claiming delivery. Missing destinations are called
out honestly. Canvas/Live Preview never send; the full interactive Preview and
published site can submit when deliberately used.

## 5. Themes and starters

Forty complete presets ship in Design tokens, spanning minimal, nature,
vibrant, editorial, studio and dark styles. Each applies colors, typography,
spacing, radius and shadow. The searchable picker shows palette swatches and
light/dark labels, with collection filters; applying a preset preserves the
other theme variant. Button foreground colors adapt to each accent palette.

**Settings → Projects → New project** opens 24 three-page starters for creative,
technology, hospitality, business, commerce, events, editorial, community,
health and learning sites. Search or filter by type and layout. The starters use
single-column, two-column, three-column and hero/cards arrangements with distinct
section compositions: galleries, menus, pricing, schedules, curricula, speaker
cards, property listings and more. Navigation, heroes and section headings can
span full grid rows; the same full-width-row option is available in widget
Properties. All pages are real widgets, with auto-navigation, editable sample
copy and a form needing your destination. A blank-project option remains. New
starters are unsaved drafts and participate in crash recovery.

## 6. Animation timeline

Widget Properties includes a timeline with selectable keyframe markers, offsets,
position, scale, rotation and opacity. Duration/delay and easing are editable;
triggers are load, first scroll intersection, hover and click. **Play preview**
tests the selected timeline.

Export embeds a standalone native Web Animations initializer. It needs no runtime
package. Reduced-motion preferences disable playback. Timeline transforms apply
inside the widget so layout geometry and existing recorded motion can coexist;
the original motion tools are intentionally retained.

## 7. Version snapshots

**Project studio → Snapshots** saves timestamped versions with optional labels in
IndexedDB. Preview any saved page without replacing the editor, restore a snapshot
as an undoable operation, or permanently delete it. Snapshot identity is stored in
project metadata so saving/reopening the project does not orphan its local list.

Snapshots are local state versions, not portable archives of asset bytes. Keep
saved project ZIPs for moving backups to another machine.

## 8. Responsive editing

The canvas selector changes its actual viewport between Desktop, Tablet (820 px)
and Mobile (390 px). Geometry changes at smaller breakpoints write overrides
instead of changing desktop values. Widgets support width, visibility, font scale
and nested-grid column overrides; free layouts also support position overrides.
Resetting a breakpoint restores inheritance.

**Compatibility decision:** structured layouts keep their document flow, including
the existing 560 px stacking rule. Position offsets are ignored there rather than
turning grids into absolute-position layouts. Nested-grid column controls affect
widget grids, not the page's overall layout. Mobile and tablet each inherit from
desktop independently. Hidden widgets can be dimmed for editing with **Show hidden
widgets**.

## 9. Site settings and SEO

**Project studio → Site & SEO** controls site title/description, language, favicon,
Open Graph image and public URL. Current-page titles/descriptions can override
site defaults. Exports include metadata, canonical links when configured,
`sitemap.xml` and `robots.txt`.

A valid public URL is required for absolute canonical/sitemap URLs. Without one,
the sitemap contains a configuration comment instead of inventing a domain.
Uploaded metadata images are included in project backups and exports.

## 10. Publish-friendly output

- **Static ZIP/folder:** existing output plus a hosting `README.md`, metadata files
  and the editable manifest.
- **Single-file HTML:** select exactly one page. Its generated CSS and uploaded
  assets are embedded as data URLs. Remote services are not downloaded or made
  offline; other page links still need those pages hosted separately.
- **PWA-lite:** enable for ZIP/folder output. A manifest and service worker cache
  exported local pages/styles/assets after an initial online visit. Requires HTTPS
  or localhost, not `file://`. External APIs/embeds remain online dependencies.

PWA-lite is offline viewing, not a promise of full installability on every device.
The exported README explains hosting, offline setup, forms and source manifests.
Remove `project.json` from a public host if you do not want editable metadata
published; keep it with `assets/` in your private backup.

## Validation

```sh
npm run typecheck
npm run build:renderer
npm run build:electron
node tests/super-store.mjs
node tests/super.mjs
node tests/qol-store.mjs
node tests/qol.mjs
npm run test:regressions
node tests/canvas-preview-parity.mjs
node tests/widget-foundation.mjs
```

The integration suite tests real component-editor and snapshot UI, form
success/error responses, iframe isolation, desktop-independent responsive edits,
SEO, single-file asset embedding, and an actual offline reload after service-worker
installation. Desktop Electron tests require a graphical session/virtual display.
