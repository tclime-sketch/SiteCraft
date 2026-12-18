import type { Block } from '../../../types/blocks';
export default function ContactDetailsBlock({ block }: { block: Block<'contactDetails'> }) {
  const p:any=block.props;
  const row=(label:string,val:string)=> val ? <div style={{display:'flex',gap:10,fontSize:14}}><span style={{fontWeight:700,color:'#374151',minWidth:70}}>{label}</span><span style={{color:'#4b5563'}}>{val}</span></div> : null;
  return <div style={{padding:20,border:'1px solid #e5eaf1',borderRadius:14,background:'#fff'}}>
    <div style={{fontWeight:800,fontSize:18,marginBottom:12,color:'#111827'}}>{p.title||'Contact'}</div>
    <div style={{display:'flex',flexDirection:'column',gap:10}}>
      {row('Email',p.email)}{row('Phone',p.phone)}{row('Address',p.address)}
    </div>
  </div>;
}
