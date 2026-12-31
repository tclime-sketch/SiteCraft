import { useEffect, useRef, useState } from 'react';
import Icon from '../UI/Icon';
import DesignPanel from './DesignPanel';
import SnapshotPanel from './SnapshotPanel';
import SeoPanel from './SeoPanel';
export default function ProjectStudio({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab,setTab]=useState('Design tokens');
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="studio-dialog" onCancel={event => { event.preventDefault(); onClose(); }} aria-labelledby="studio-title">
    <h2 id="studio-title"><Icon name="appearance" />Project studio</h2>
    <nav className="studio-actions" aria-label="Project studio sections">{['Design tokens','Snapshots','Site & SEO'].map(name=><button className={`btn ${tab===name?'btn-primary':'btn-ghost'}`} key={name} onClick={()=>setTab(name)}>{name}</button>)}</nav>
    {tab==='Design tokens'&&<DesignPanel />}
    {tab==='Snapshots'&&<SnapshotPanel />}
    {tab==='Site & SEO'&&<SeoPanel />}
    <div className="studio-actions"><button className="btn btn-primary" onClick={onClose}>Done</button></div>
  </dialog>;
}
