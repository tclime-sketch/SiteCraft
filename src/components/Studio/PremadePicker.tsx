import { useEffect, useMemo, useRef, useState } from 'react';
import { PREMADE_SITES, premadeProject } from '../../editor/premadeSites';
import { previewDocuments } from '../../editor/previewDocument';
import { useEditorStore } from '../../store/editorStore';
import Icon from '../UI/Icon';

export default function PremadePicker({onClose}:{onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  const [selected,setSelected]=useState(PREMADE_SITES[0].id);
  const [pageIndex,setPageIndex]=useState(0);
  const [width,setWidth]=useState(820);
  const project=useMemo(()=>premadeProject(selected),[selected]);
  const documents=useMemo(()=>previewDocuments(project.pages,false,project.meta),[project]);
  useEffect(()=>{ref.current?.showModal();},[]);
  return <dialog ref={ref} className="studio-dialog premade-dialog" aria-labelledby="premade-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <h2 id="premade-title"><Icon name="home"/>Premade sites</h2>
    <p>Six complete, fictional four-page websites with finished demo copy, original offline illustrations and working navigation. Every section becomes an editable widget. No live bookings, checkout or form services are connected.</p>
    <div className="premade-site-list">
      {PREMADE_SITES.map(site=><button key={site.id} className={`btn ${selected===site.id?'btn-primary':'btn-secondary'}`} aria-pressed={selected===site.id} onClick={()=>{setSelected(site.id);setPageIndex(0);}}>
        <strong>{site.name}</strong><small>{site.category} · {site.theme}</small>
      </button>)}
    </div>
    <div className="studio-actions">
      <label>Preview page<select className="prop-input" value={pageIndex} onChange={e=>setPageIndex(Number(e.target.value))}>{project.pages.map((p,i)=><option value={i} key={p.id}>{p.name}</option>)}</select></label>
      <label>Preview width<select className="prop-input" value={width} onChange={e=>setWidth(Number(e.target.value))}><option value={1100}>Desktop</option><option value={820}>Tablet</option><option value={390}>Mobile</option></select></label>
    </div>
    <div className="premade-preview-scroll"><iframe key={`${selected}-${pageIndex}-${width}`} title="Premade site preview" sandbox="allow-scripts" style={{width,height:480,border:0,display:'block',margin:'0 auto'}} srcDoc={documents[pageIndex]?.html||documents[0].html}/></div>
    <div className="studio-actions">
      <button className="btn btn-primary" onClick={()=>{
        const state=useEditorStore.getState();
        if(state.dirty&&!confirm('Open this premade site in place of the current project? Save your project first if you need a portable backup. Its local recovery copy will be retained.'))return;
        state.loadProject(project,`premade-${Date.now()}`);
        useEditorStore.setState({savedContent:'',dirty:true,editingBreakpoint:'desktop'});
        onClose();
      }}><Icon name="plus"/>Use this website</button>
      <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
    </div>
  </dialog>;
}
