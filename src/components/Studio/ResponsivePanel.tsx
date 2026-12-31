import { useEditorStore } from '../../store/editorStore';
import type { AnyBlock } from '../../types/blocks';
export default function ResponsivePanel({ block }: { block: AnyBlock }) {
  const breakpoint = useEditorStore(s => s.editingBreakpoint);
  const free = useEditorStore(s => s.page.layout === 'free');
  if (breakpoint === 'desktop') return <details><summary>Responsive overrides</summary><p>Switch the canvas to Tablet or Mobile to edit breakpoint overrides.</p></details>;
  const o = block.responsive?.[breakpoint] || {};
  const update = (patch: any) => useEditorStore.getState().setResponsive(block.id, { ...o, ...patch });
  return <fieldset><legend>{breakpoint} overrides</legend>
    <p>Blank values inherit desktop. Position overrides apply only in free layout; structured layouts retain their flow. Columns affect grids inside this widget.</p>
    {(['x','y','width','fontScale','columns'] as const).map(key => <label key={key}>{key}
      <input className="prop-input" type="number" disabled={(key === 'x' || key === 'y') && !free} step={key === 'fontScale' ? .05 : 1} min={key === 'fontScale' ? .5 : key === 'columns' ? 1 : key === 'width' ? 120 : 0} max={key === 'fontScale' ? 3 : key === 'columns' ? 6 : 10000} value={o[key] ?? ''} onChange={event => update({ [key]: event.target.value === '' ? undefined : Number(event.target.value) })} />
    </label>)}
    <label>Visibility<select className="prop-input" value={o.visible === undefined ? 'inherit' : o.visible ? 'show' : 'hide'} onChange={e=>update({visible:e.target.value==='inherit'?undefined:e.target.value==='show'})}><option value="inherit">Inherit visibility</option><option value="show">Show</option><option value="hide">Hide</option></select></label>
    <button className="btn btn-ghost" onClick={()=>useEditorStore.getState().setResponsive(block.id,undefined)}>Reset this breakpoint</button>
  </fieldset>;
}
