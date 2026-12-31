import { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import Icon from '../UI/Icon';
export default function SeoPanel() {
  const seo = useEditorStore(s => s.meta.seo);
  const page = useEditorStore(s => s.page);
  const [message,setMessage] = useState('');
  const update = (patch: Partial<typeof seo>) => useEditorStore.getState().updateMeta({seo:{...seo,...patch}});
  return <section><h3><Icon name="search" />Site settings & SEO</h3>
    {(['title','description','language','publicUrl'] as const).map(key=><label key={key}>{key}<input className="prop-input" value={seo[key]} placeholder={key==='publicUrl'?'https://example.com/':''} onChange={e=>update({[key]:e.target.value})}/></label>)}
    <p>Set the public URL to generate canonical URLs and a populated sitemap.xml. Basic robots.txt is included with exports. Page titles/descriptions inherit site values unless overridden below.</p>
    {(['favicon','ogImage'] as const).map(kind=><div key={kind}>
      <label>{kind} {seo[`${kind}FileName`]}</label>
      <button className="btn btn-secondary" onClick={async()=>{try{const picked=await window.api.pickAsset('image');if(picked)update({[`${kind}FileName`]:picked.fileName,[`${kind}Src`]:picked.src});}catch(e){setMessage(String(e));}}}><Icon name="image"/>Upload {kind}</button>
      <button className="btn btn-ghost" onClick={()=>update({[`${kind}FileName`]:'',[`${kind}Src`]:''})}>Remove</button>
    </div>)}
    <fieldset><legend>Current page metadata</legend>
      <label>Page title<input className="prop-input" value={page.seoTitle||''} placeholder="Automatic from page/site title" onChange={e=>useEditorStore.getState().updatePage({seoTitle:e.target.value})}/></label>
      <label>Page description<textarea className="prop-input" value={page.seoDescription||''} placeholder="Inherit the site description" onChange={e=>useEditorStore.getState().updatePage({seoDescription:e.target.value})}/></label>
    </fieldset><p role="status">{message}</p>
  </section>;
}
