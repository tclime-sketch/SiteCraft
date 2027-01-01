import { useEditorStore } from '../../store/editorStore';
import { SITE_FONTS, type ArtDirection } from '../../editor/siteArtDirection';
export default function ArtDirectionPanel() {
  const art=useEditorStore(s=>s.meta.artDirection);
  if(!art)return null;
  const update=(patch:Partial<ArtDirection>)=>useEditorStore.getState().updateMeta({artDirection:{...art,...patch}});
  return <details><summary>Site personality · {art.label}</summary>
    <p>This premade project has its own typography and section styling. Content and links remain ordinary editable widgets. Changing these controls affects every page.</p>
    <div className="token-grid">
      {(['heading','body'] as const).map(key=><label key={key}>{key} font<select className="prop-input" value={art[key]} onChange={e=>update({[key]:e.target.value})}>{Object.keys(SITE_FONTS).map(font=><option key={font}>{font}</option>)}</select></label>)}
      {(['size','width','gap','inset','radius'] as const).map(key=><label key={key}>{key}<input className="prop-input" type="number" value={art[key]} onChange={e=>update({[key]:Number(e.target.value)})}/></label>)}
      <label>Navigation<select className="prop-input" value={art.nav} onChange={e=>update({nav:e.target.value as ArtDirection['nav']})}>{['split','center','rule','stack','capsule','index'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label><input type="checkbox" checked={art.uppercase} onChange={e=>update({uppercase:e.target.checked})}/>Uppercase hero</label>
    </div>
    <button className="btn btn-ghost" onClick={()=>{if(confirm('Remove premade art direction? Your widget content and theme tokens will remain.'))useEditorStore.getState().updateMeta({artDirection:undefined});}}>Use standard widget styling</button>
  </details>;
}
