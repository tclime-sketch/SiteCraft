import type { Block } from '../../../types/blocks';
export default function CookieNoticeBlock({ block }: { block: Block<'cookieNotice'> }) {
  const p:any=block.props;
  return <div style={{background:p.bgColor||'#111827',color:p.textColor||'#fff',padding:'14px 18px',borderRadius:12,display:'flex',justifyContent:'space-between',gap:16,alignItems:'center',flexWrap:'wrap'}}>
    <div style={{fontSize:14}}>{p.text||''}</div>
    <button type="button" style={{padding:'9px 14px',background:'#fff',color:'#111827',border:'none',borderRadius:8,fontWeight:700}}>{p.buttonLabel||'OK'}</button>
  </div>;
}
