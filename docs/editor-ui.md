# Editor design system

## Inventory

Before this refresh, `src/styles/app.css` contained the original palette and base
controls, hardcoded chrome colors, separate dark-mode rules, a second “UI refresh”
palette, gradients, shadows and transform-on-hover overrides. It also contains
widget preview styles and animations; those must not be deleted with the chrome.
`src/styles/settings.css` supplied separate dialog dimensions, fonts and radii.
`src/styles/widgetDesign.css` mixes inspector controls with layout and widget
appearance CSS that is also embedded in exported sites. Palette icons came from
widget catalog strings (including emoji), and the emoji content picker had inline
chrome colors.

## Authoritative files

- `src/styles/editor.css` is the renderer stylesheet entry point. Historical
  app/settings styles are in the `legacy` cascade layer. This retains existing
  geometry, responsive behavior and widget preview rules without allowing old
  theme specificity to override new chrome rules.
- `src/styles/tokens.css` owns all new UI color literals, light/dark palettes,
  typography, 4px spacing scale, control/panel radii, icon sizes, motion and overlay
  depth. `--ui-*` tokens are semantic. Old names such as `--surface` and `--primary`
  alias these tokens for existing component classes. Theme thumbnails have
  intentionally fixed light/dark sample tokens.
- `src/styles/chrome.css` owns the current editor appearance. It uses existing
  class conventions and targets named chrome surfaces, not broad widget subtree
  selectors. Overrides for inspector controls in `widgetDesign.css` live here,
  not in the file shared with site export.
- `src/components/UI/Icon.tsx` is a small inline SVG set: 24px viewBox, 1.75 stroke,
  displayed at 16px, or 20px in the main toolbars. Icons inherit color and are
  decorative; icon-only controls retain accessible names. Palette icon selection
  is presentation-only and does not change catalog data or exported widgets.

Change a theme token rather than adding a component color. Use the existing
11/12/13/14/16/20px text scale, 4px spacing scale, 4px control radius and 8px
panel radius. Toolbars are square; overlays alone receive shadows. Primary,
selection and focus use desaturated indigo. Destructive controls retain a semantic
red, and recording trails retain their established red/blue meaning.

Selection uses underline, outline, weight or explicit selected text as well as
color, with `aria-pressed`/`aria-current` where applicable. Focus-visible uses a
solid 2px ring. Hover transitions last 150ms ease-out; reduced-motion disables
chrome transitions without disabling user-authored widget animation.

## Scope deliberately preserved

No widget components, widget defaults, serialized CSS/JS, site runtimes, store
schema, drag handlers or layout algorithms are redesigned. Page colors and
widget appearance values in property controls are content data, not UI tokens.
Emoji in widget content and its content picker remain available. The only removed
legacy rule applied site-wide widget colors to the editor selection toolbar;
the toolbar now correctly follows the editor theme.

There is no standalone layers list, application context-menu component or toast
system in this version. Existing page tabs, ordering controls, export menu and
inline live status receive the shared chrome styles; no new feature is introduced.
The bear application logo, version and release artifacts are not changed.
No runtime dependency is added.

## Verification

```sh
npm run typecheck
npm run build:renderer
npm run test:regressions
env -u ELECTRON_RUN_AS_NODE node_modules/.bin/electron tests/production-smoke.cjs
env -u ELECTRON_RUN_AS_NODE node_modules/.bin/electron tests/chrome-smoke.cjs
```

The chrome smoke test saves light/dark editor, settings, selection, menu and zoom
screenshots under `/tmp/opencode/sitecraft-chrome-review`. It checks computed
contrast for primary/secondary text, token radii, keyboard focus, palette labels
at 70/100/150% zoom, decorative-emoji removal and unchanged widget text color.
