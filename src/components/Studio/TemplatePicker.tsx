import { useEffect, useRef, useState } from 'react';
import { STARTERS, starterProject } from '../../editor/starters';
import { previewDocuments } from '../../editor/previewDocument';
import { useEditorStore } from '../../store/editorStore';
import Icon from '../UI/Icon';
export default function TemplatePicker({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(STARTERS[0].id);
  const [project, setProject] = useState(() => starterProject(selected));
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="studio-dialog" onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="template-title">
    <h2 id="template-title"><Icon name="grid" />Start something new</h2>
    <div className="studio-columns">
      <section><p>Choose an editable, three-page starter made from real widgets, or start blank. Sample copy and forms need your details before publishing.</p>
        <div className="template-grid">{STARTERS.map(starter => <button className={`btn ${selected === starter.id ? 'btn-primary' : 'btn-secondary'}`} key={starter.id} onClick={() => { setSelected(starter.id); setProject(starterProject(starter.id)); }}>{starter.name}</button>)}</div>
      </section>
      <iframe title="Starter preview" sandbox="allow-scripts" style={{ width: '100%', height: 420, border: 0 }} srcDoc={previewDocuments(project.pages, false, project.meta)[0].html} />
    </div>
    <div className="studio-actions">
      <button className="btn btn-primary" onClick={() => { useEditorStore.getState().loadProject(project, 'new-' + Date.now()); useEditorStore.setState({ savedContent: '', dirty: true }); onClose(); }}>Use this starter</button>
      <button className="btn btn-secondary" onClick={() => { useEditorStore.getState().clear(); onClose(); }}>Blank project</button>
      <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
    </div>
  </dialog>;
}
