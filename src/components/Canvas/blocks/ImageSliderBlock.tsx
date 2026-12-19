import { useState } from 'react';
import type { Block } from '../../../types/blocks';
export default function ImageSliderBlock({ block }: { block: Block<'imageSlider'> }) {
  const p:any=block.props; const images=Array.isArray(p.images)?p.images:[]; const [i,setI]=useState(0); const idx = images.length? ((i%images.length)+images.length)%images.length : 0; const cur=images[idx];
  return <div style={{border:'1px solid #e5eaf1',borderRadius:12,overflow:'hidden',background:'#000'}}>
    <div style={{position:'relative',minHeight:260,display:'flex',alignItems:'center',justifyContent:'center'}}>
      {cur?.src ? <img src={cur.src} alt="" style={{width:'100%',height:320,objectFit:'cover',display:'block'}} draggable={false}/> : <div style={{height:260,display:'flex',alignItems:'center',justifyContent:'center',color:'#94a3b8',width:'100%',background:'#f3f6fa'}}>Slide {idx+1}</div>}
      {images.length>1 && <>
        <button type="button" onClick={e=>{e.stopPropagation(); setI(v=>v-1);}} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',width:36,height:36,borderRadius:999,border:'none',background:'rgba(255,255,255,0.9)',cursor:'pointer'}}>‹</button>
        <button type="button" onClick={e=>{e.stopPropagation(); setI(v=>v+1);}} style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',width:36,height:36,borderRadius:999,border:'none',background:'rgba(255,255,255,0.9)',cursor:'pointer'}}>›</button>
      </>}
    </div>
    {cur?.caption ? <div style={{padding:'10px 12px',background:'#fff',fontSize:14,color:'#374151',textAlign:'center'}}>{cur.caption}</div> : null}
  </div>;
}
