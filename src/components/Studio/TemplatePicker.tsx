import { useEffect, useRef, useState } from 'react';
import { STARTERS, starterProject, starterCategory, starterLayout } from '../../editor/starters';
import { previewDocuments } from '../../editor/previewDocument';
import { useEditorStore } from '../../store/editorStore';
import Icon from '../UI/Icon';
export default function TemplatePicker({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(STARTERS[0].id);
  const [project, setProject] = useState(() => starterProject(selected));
  const [query,setQuery]=useState(''),[category,setCategory]=useState('All types'),[layout,setLayout]=useState('All layouts');
  const shown=STARTERS.filter(s=>(category==='All types'||starterCategory(s)===category)&&(layout==='All layouts'||starterLayout(s)===layout)&&`${s.name} ${s.subtitle}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(()=>{
    if(shown.length&&!shown.some(s=>s.id===selected)){setSelected(shown[0].id);setProject(starterProject(shown[0].id));}
  },[query,category,layout,selected]);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="studio-dialog" onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="template-title">
    <h2 id="template-title"><Icon name="grid" />Start something new</h2>
    <div className="studio-columns">
      <section><p>Choose from {STARTERS.length} editable, three-page starters with distinct sections and grid arrangements, or start blank. Sample content and forms need your details before publishing.</p>
        <input className="prop-input" aria-label="Search starter sites" placeholder="Search site types…" value={query} onChange={e=>setQuery(e.target.value)}/>
        <div className="studio-actions">
          <select className="prop-input" aria-label="Starter site type" value={category} onChange={e=>setCategory(e.target.value)}>{['All types',...new Set(STARTERS.map(starterCategory))].map(name=><option key={name}>{name}</option>)}</select>
          <select className="prop-input" aria-label="Starter layout" value={layout} onChange={e=>setLayout(e.target.value)}>{['All layouts','stack','grid2','grid3','feature'].map(name=><option key={name}>{name}</option>)}</select>
        </div>
        <div className="starter-preset-list">{shown.map(starter => <button className={`btn ${selected === starter.id ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={selected===starter.id} key={starter.id} onClick={() => { setSelected(starter.id); setProject(starterProject(starter.id)); }}><strong>{starter.name}</strong><small>{starterCategory(starter)} · {starterLayout(starter)} · {starter.theme}</small></button>)}</div>
        {!shown.length&&<p role="status">No starter sites match these filters.</p>}
      </section>
      <iframe title="Starter preview" sandbox="allow-scripts" style={{ width: '100%', height: 420, border: 0 }} srcDoc={previewDocuments(project.pages, false, project.meta)[0].html} />
    </div>
    <div className="studio-actions">
      <button className="btn btn-primary" disabled={!shown.length} onClick={() => { useEditorStore.getState().loadProject(project, 'new-' + Date.now()); useEditorStore.setState({ savedContent: '', dirty: true }); onClose(); }}>Use this starter</button>
      <button className="btn btn-secondary" onClick={() => { useEditorStore.getState().clear(); onClose(); }}>Blank project</button>
      <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
    </div>
  </dialog>;
}
