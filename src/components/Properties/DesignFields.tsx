import type { AnyBlock, WidgetAppearance } from '../../types/blocks';
import { useEditorStore } from '../../store/editorStore';
import { LAYOUTS } from '../../editor/widgetDesign';

export function LayoutFields() {
  const page = useEditorStore(s => s.page);
  const update = useEditorStore(s => s.updatePage);
  const count = useEditorStore(s => s.blocks.length);
  return <details className="design-section" open>
    <summary>Page layout</summary>
    <div className="layout-picker">{LAYOUTS.map(layout => <button key={layout.id} type="button" className="layout-choice"
      aria-pressed={(page.layout || 'free') === layout.id} onClick={() => update({ layout: layout.id })}>
      <span className="layout-miniature" data-layout={layout.id} aria-hidden="true">{Array.from({length:6},(_,i)=><i key={i}/>)}</span>
      <strong>{layout.label}</strong><small>{layout.description}</small></button>)}</div>
    {page.layout && page.layout !== 'free' && <>
      <p className="prop-help">Widgets flow in page order. Use ↑ / ↓ to reorder. The editor keeps desktop columns; use Preview → Mobile to test stacking.</p>
      {count < 3 && <p className="prop-help">Add at least 3 widgets to see the full pattern. Layouts arrange your widgets; they do not add sample content.</p>}
      <label className="prop-field"><span className="prop-label">Gap (px)</span><input className="prop-input" type="number" min={0} max={100} value={page.layoutGap ?? 24} onChange={e => update({ layoutGap: Math.max(0, Math.min(100, Number(e.target.value))) })} /></label>
      <label className="prop-field"><span className="prop-label">Page padding (px)</span><input className="prop-input" type="number" min={0} max={100} value={page.layoutPadding ?? 32} onChange={e => update({ layoutPadding: Math.max(0, Math.min(100, Number(e.target.value))) })} /></label>
    </>}
  </details>;
}

export function AppearanceFields({ block }: { block: AnyBlock }) {
  const set = useEditorStore(s => s.setBlockAppearance);
  const value = block.appearance || {};
  const update = (patch: WidgetAppearance) => set(block.id, { ...value, ...patch });
  return <details className="design-section">
    <summary>Design studio · all widgets</summary>
    <div className="design-presets">{([
      ['Soft', { padding: 16, radius: 18, borderWidth: 0, shadow: 'soft' }],
      ['Outline', { padding: 16, radius: 12, borderWidth: 1, borderColor: '#cbd5e1', shadow: 'none' }],
      ['Floating', { padding: 24, radius: 24, borderWidth: 0, shadow: 'lifted' }],
      ['Glow', { padding: 20, radius: 20, borderWidth: 1, borderColor: '#818cf8', shadow: 'glow' }],
    ] as [string, WidgetAppearance][]).map(([label, preset]) => <button type="button" className="btn btn-secondary" key={label} onClick={() => set(block.id, preset)}>{label}</button>)}</div>
    {([
      ['padding', 'Inner spacing (px)', 0, 100, 0], ['radius', 'Corner radius (px)', 0, 80, 0],
      ['borderWidth', 'Border width (px)', 0, 12, 0], ['opacity', 'Opacity (%)', 10, 100, 100],
    ] as const).map(([key, label, min, max, fallback]) => <label className="prop-field" key={key}><span className="prop-label">{label}</span><input type="number" className="prop-input" min={min} max={max} value={value[key] ?? fallback} onChange={e => update({ [key]: Math.max(min, Math.min(max, Number(e.target.value) || 0)) })} /></label>)}
    <label className="prop-field"><span className="prop-label">Border color</span><input className="prop-color" type="color" value={value.borderColor || '#cbd5e1'} onChange={e => update({ borderColor: e.target.value, borderWidth: value.borderWidth || 1 })} /></label>
    <label className="prop-field"><span className="prop-label">Surface color</span><input className="prop-color" type="color" value={value.background || '#ffffff'} onChange={e => update({ background: e.target.value })} /></label>
    <label className="prop-field"><span className="prop-label">Shadow</span><select className="prop-input" value={value.shadow || 'none'} onChange={e => update({ shadow: e.target.value as WidgetAppearance['shadow'] })}><option value="none">None</option><option value="soft">Soft</option><option value="lifted">Floating</option><option value="glow">Glow</option></select></label>
    <button type="button" className="btn btn-ghost" onClick={() => set(block.id, undefined)}>Reset design</button>
  </details>;
}
