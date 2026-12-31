import { useEffect, useMemo, useRef, useState } from 'react';
import { PREMADE_SITES, premadeProject, compositionLabel } from '../../editor/premadeSites';
import { THEMES } from '../../editor/starters';
import { previewDocuments } from '../../editor/previewDocument';
import { useEditorStore } from '../../store/editorStore';
import Icon from '../UI/Icon';

export default function PremadePicker({onClose}:{onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  const [selected,setSelected]=useState(PREMADE_SITES[0].id);
  const [pageIndex,setPageIndex]=useState(0);
  const [width,setWidth]=useState(820);
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('All types');
  const [layout,setLayout]=useState('All layouts');
  const [mode,setMode]=useState('All styles');
  const filtered=useMemo(()=>PREMADE_SITES.filter(site=>
    (category==='All types'||(site.family||'Original collection')===category)&&
    (layout==='All layouts'||site.layout===layout)&&
    (mode==='All styles'||(THEMES.find(t=>t.name===site.theme)?.mode||'light')===mode)&&
    `${site.name} ${site.category} ${site.tagline} ${site.theme} ${compositionLabel(site)}`.toLowerCase().includes(query.toLowerCase())
  ),[query,category,layout,mode]);
  const [listPage,setListPage]=useState(0);
  const perPage=12;
  const pageCount=Math.ceil(filtered.length/perPage);
  const visible=filtered.slice(Math.min(listPage,Math.max(0,pageCount-1))*perPage,(Math.min(listPage,Math.max(0,pageCount-1))+1)*perPage);
  const project=useMemo(()=>premadeProject(selected),[selected]);
  const documents=useMemo(()=>previewDocuments(project.pages,false,project.meta),[project]);
  useEffect(()=>{ref.current?.showModal();},[]);
  return <dialog ref={ref} className="studio-dialog premade-dialog" aria-labelledby="premade-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <h2 id="premade-title"><Icon name="home"/>Premade sites</h2>
    <p>{PREMADE_SITES.length} fictional four-page websites with original copy, themed offline illustrations and working navigation. Shared composition patterns offer different styles and section arrangements; every section becomes an editable widget. No live bookings, checkout or form services are connected.</p>
    <div className="premade-filters">
      <label>Search<input className="prop-input" aria-label="Search premade sites" placeholder="Brand, industry, theme or composition…" value={query} onChange={e=>{setQuery(e.target.value);setListPage(0);}}/></label>
      <label>Site type<select className="prop-input" aria-label="Premade site type" value={category} onChange={e=>{setCategory(e.target.value);setListPage(0);}}>{['All types',...new Set(PREMADE_SITES.map(s=>s.family||'Original collection'))].map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Layout<select className="prop-input" aria-label="Premade site layout" value={layout} onChange={e=>{setLayout(e.target.value);setListPage(0);}}>{['All layouts','stack','grid2','grid3','feature'].map(value=><option key={value} value={value}>{({stack:'Single column',grid2:'Two columns',grid3:'Three columns',feature:'Hero + cards'} as Record<string,string>)[value]||value}</option>)}</select></label>
      <label>Appearance<select className="prop-input" aria-label="Premade site appearance" value={mode} onChange={e=>{setMode(e.target.value);setListPage(0);}}><option>All styles</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
    </div>
    <p role="status">{filtered.length} matching sites{!filtered.some(s=>s.id===selected)&&' · Preview below still shows your previous selection.'}</p>
    <div className="premade-site-list">
      {visible.map(site=><button key={site.id} className={`btn premade-site-card ${selected===site.id?'btn-primary':'btn-secondary'}`} aria-pressed={selected===site.id} onClick={()=>{setSelected(site.id);setPageIndex(0);}}>
        <span className="premade-mini-layout" data-layout={site.layout} aria-hidden="true" style={{backgroundColor:THEMES.find(t=>t.name===site.theme)!.tokens.background,color:THEMES.find(t=>t.name===site.theme)!.tokens.primary}}>{[0,1,2,3,4,5].map(i=><i key={i}/>)}</span>
        <strong>{site.name}</strong><small>{site.category} · {site.theme}</small><small>{compositionLabel(site)}</small>
      </button>)}
    </div>
    {pageCount>1&&<nav className="studio-actions" aria-label="Premade site results">
      <button className="btn btn-ghost" disabled={listPage===0} onClick={()=>setListPage(p=>Math.max(0,p-1))}><Icon name="left"/>Previous</button>
      <span>Page {Math.min(listPage+1,pageCount)} of {pageCount}</span>
      <button className="btn btn-ghost" disabled={listPage>=pageCount-1} onClick={()=>setListPage(p=>Math.min(pageCount-1,p+1))}>Next<Icon name="right"/></button>
    </nav>}
    {!filtered.length&&<p>No sites match these filters. Try another search or choose All types.</p>}
    <div className="studio-actions">
      <label>Preview page<select className="prop-input" aria-label="Premade preview page" value={pageIndex} onChange={e=>setPageIndex(Number(e.target.value))}>{project.pages.map((p,i)=><option value={i} key={p.id}>{p.name}</option>)}</select></label>
      <label>Preview width<select className="prop-input" value={width} onChange={e=>setWidth(Number(e.target.value))}><option value={1100}>Desktop</option><option value={820}>Tablet</option><option value={390}>Mobile</option></select></label>
    </div>
    <div className="premade-preview-scroll"><iframe key={`${selected}-${pageIndex}-${width}`} title="Premade site preview" sandbox="allow-scripts" style={{width,height:480,border:0,display:'block',margin:'0 auto'}} srcDoc={documents[pageIndex]?.html||documents[0].html}/></div>
    <div className="studio-actions">
      <button className="btn btn-primary" disabled={!filtered.some(s=>s.id===selected)} onClick={()=>{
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
