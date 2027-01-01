import { useEffect, useRef, useState } from 'react';
import { nanoid } from 'nanoid';
import { useEditorStore } from '../../store/editorStore';
import { type ComponentMaster } from '../../editor/projectMeta';
import { WIDGETS as registry, defaultProps } from '../../editor/blockRegistry';
import { LEGACY_ONLY } from '../../editor/widgetCatalog';
const WIDGETS = registry.filter(w=>!LEGACY_ONLY.has(w.type));
import { previewDocuments } from '../../editor/previewDocument';
import Icon from '../UI/Icon';
import type { AnyBlock, BlockType } from '../../types/blocks';

export default function ComponentLibrary() {
  const masters = useEditorStore(s => s.meta.components);
  const selection = useEditorStore(s => s.selectedIds);
  return <div className="component-library">
    <button className="btn btn-primary" disabled={!selection.length} onClick={() => {
      const name = prompt('Component name');
      if (name) useEditorStore.getState().createComponent(name);
    }}><Icon name="plus" />Create from selection</button>
    {!masters.length && <span className="sidebar-hint">Select styled widgets, then create a reusable component.</span>}
    {masters.map(master => <div className="component-card" key={master.id}>
      <strong><Icon name="layers" /> {master.name}</strong>
      <button className="btn btn-ghost" onClick={() => useEditorStore.getState().insertComponent(master.id)}>Insert instance</button>
      <button className="btn btn-ghost" onClick={() => window.dispatchEvent(new CustomEvent('sitecraft:component-edit', { detail: master.id }))}>Edit master</button>
      <button className="btn btn-ghost" aria-label={`Delete ${master.name}`} onClick={() => { if (confirm('Delete this master and detach all its instances?')) useEditorStore.getState().deleteComponent(master.id); }}><Icon name="trash" /></button>
    </div>)}
  </div>;
}

export function ComponentEditorHost() {
  const [editing, setEditing] = useState<ComponentMaster | null>(null);
  useEffect(() => {
    const edit = (event: Event) => {
      const master = useEditorStore.getState().meta.components.find(m => m.id === (event as CustomEvent).detail);
      if (master) setEditing(JSON.parse(JSON.stringify(master)));
    };
    window.addEventListener('sitecraft:component-edit', edit);
    return () => window.removeEventListener('sitecraft:component-edit', edit);
  }, []);
  return editing ? <MasterEditor master={editing} onClose={() => setEditing(null)} /> : null;
}

function MasterEditor({ master, onClose }: { master: ComponentMaster; onClose: () => void }) {
  const meta = useEditorStore(s=>s.meta);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(master);
  const [selected, setSelected] = useState(master.blocks[0]?.id);
  const [error, setError] = useState('');
  const block = draft.blocks.find(b => b.id === selected);
  const [propsText, setPropsText] = useState(JSON.stringify(block?.props || {}, null, 2));
  const [type, setType] = useState<BlockType>('text');
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => { setPropsText(JSON.stringify(block?.props || {}, null, 2)); }, [selected]);
  function patch(changes: Partial<AnyBlock>) {
    setDraft(current => ({ ...current, blocks: current.blocks.map(b => b.id === selected ? { ...b, ...changes } as AnyBlock : b) }));
  }
  function propsValid() {
    try {
      const props = JSON.parse(propsText);
      if (!props || typeof props !== 'object' || Array.isArray(props)) throw new Error('Expected a properties object.');
      return props;
    } catch { setError('Properties must be a valid JSON object.'); return null; }
  }
  function switchBlock(id: string) {
    const props = propsValid(); if (!props) return;
    patch({ props }); setSelected(id); setError('');
  }
  return <dialog ref={dialog} className="studio-dialog" onCancel={event => { event.preventDefault(); if (confirm('Discard master edits?')) onClose(); }} aria-labelledby="master-title">
    <h2 id="master-title"><Icon name="layers" /> Edit component master</h2>
    <label>Name <input className="prop-input" value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} /></label>
    <p>Changes apply to every linked instance when saved. Widget properties use their exact JSON representation, including lists, links and uploaded asset references.</p>
    <div className="studio-columns">
      <section>
        <label>Widget <select className="prop-input" value={selected} onChange={event => switchBlock(event.target.value)}>{draft.blocks.map(b => <option key={b.id} value={b.id}>{b.type} · {b.id}</option>)}</select></label>
        {block && <>
          <details open><summary>Content</summary>{Object.entries(block.props).filter(([,value])=>['string','number','boolean'].includes(typeof value)).map(([key,value])=><label key={key}>{key}
            <input className={typeof value==='boolean'?'':'prop-input'} type={typeof value==='boolean'?'checkbox':typeof value==='number'?'number':'text'} checked={typeof value==='boolean'?value:undefined} value={typeof value==='boolean'?undefined:String(value)} onChange={event=>{
              const next={...block.props,[key]:typeof value==='boolean'?event.target.checked:typeof value==='number'?Number(event.target.value):event.target.value};
              patch({props:next});setPropsText(JSON.stringify(next,null,2));
            }}/>
          </label>)}</details>
          <details><summary>Advanced property JSON (lists, links and nested content)</summary><label>Widget properties<textarea className="studio-code" value={propsText} spellCheck={false} onChange={e => setPropsText(e.target.value)} onBlur={() => { const props = propsValid(); if (props) patch({ props }); }} /></label></details>
          <fieldset><legend>Geometry & design studio</legend>
            {(['x', 'y', 'width'] as const).map(key => <label key={key}>{key}<input className="prop-input" type="number" min={key === 'width' ? 120 : 0} value={block[key]} onChange={e => patch({ [key]: Math.max(key === 'width' ? 120 : 0, Number(e.target.value)) })} /></label>)}
            {(['padding', 'radius', 'opacity', 'borderWidth'] as const).map(key => <label key={key}>{key}<input className="prop-input" type="number" min="0" max={key === 'opacity' ? 100 : 200} value={block.appearance?.[key] ?? (key === 'opacity' ? 100 : 0)} onChange={e => patch({ appearance: { ...block.appearance, [key]: Number(e.target.value) } })} /></label>)}
            {(['background', 'borderColor'] as const).map(key => <label key={key}>{key}<input className="prop-input" value={block.appearance?.[key] || ''} placeholder="Unchanged" onChange={e => patch({ appearance: { ...block.appearance, [key]: e.target.value } })} /></label>)}
            <label>Shadow<select className="prop-input" value={block.appearance?.shadow || 'none'} onChange={e => patch({ appearance: { ...block.appearance, shadow: e.target.value as any } })}>{['none', 'soft', 'lifted', 'glow'].map(value => <option key={value}>{value}</option>)}</select></label>
          </fieldset>
          <button className="btn btn-ghost" disabled={draft.blocks.length < 2} onClick={() => { const blocks = draft.blocks.filter(b => b.id !== selected); setDraft({ ...draft, blocks }); setSelected(blocks[0].id); }}>Remove widget from master</button>
        </>}
        <label>Add widget<select className="prop-input" value={type} onChange={e => setType(e.target.value as BlockType)}>{WIDGETS.map(w => <option key={w.type} value={w.type}>{w.label}</option>)}</select></label>
        <button className="btn btn-ghost" onClick={() => {
          if (!propsValid()) return;
          const next = { id: nanoid(10), type, props: defaultProps(type), x: 0, y: draft.blocks.length * 140, width: 420 } as AnyBlock;
          setDraft({ ...draft, blocks: [...draft.blocks.map(b => b.id === selected ? { ...b, props: JSON.parse(propsText) } as AnyBlock : b), next] }); setSelected(next.id);
        }}><Icon name="plus" />Add to master</button>
      </section>
      <section><h3>Widget preview</h3>{block && <iframe title="Component widget preview" sandbox="allow-scripts" className="component-preview" style={{ width: '100%', height: 500 }} srcDoc={previewDocuments([{ id: 'preview', name: 'Preview', blocks: [block], page: { layout: 'stack' } } as any], false,meta)[0].html} />}<p>Preview of the selected widget; relative placement is preserved on the canvas.</p></section>
    </div>
    <p role="alert">{error}</p>
    <div className="studio-actions">
      <button className="btn btn-primary" disabled={!draft.name.trim()} onClick={() => {
        const props = propsValid(); if (!props) return;
        useEditorStore.getState().updateComponent({ ...draft, blocks: draft.blocks.map(b => b.id === selected ? { ...b, props } as AnyBlock : b) }); onClose();
      }}>Save master and update instances</button>
      <button className="btn btn-ghost" onClick={() => { if (confirm('Discard master edits?')) onClose(); }}>Cancel</button>
    </div>
  </dialog>;
}
