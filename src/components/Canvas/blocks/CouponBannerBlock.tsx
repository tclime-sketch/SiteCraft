import type { Block } from '../../../types/blocks';
export default function CouponBannerBlock({ block }: { block: Block<'couponBanner'> }) {
  const p:any=block.props;
  return <div style={{background:p.bgColor||'#fef3c7',color:p.textColor||'#92400e',padding:'16px 20px',borderRadius:12,display:'flex',gap:12,alignItems:'center',justifyContent:'center',flexWrap:'wrap',fontWeight:700}}>
    <span>{p.text||''}</span>
    <span style={{padding:'6px 12px',background:'rgba(255,255,255,0.7)',border:'1px dashed currentColor',borderRadius:8,fontFamily:'ui-monospace,monospace'}}>{p.code||''}</span>
  </div>;
}
