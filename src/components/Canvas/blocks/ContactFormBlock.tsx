import type { Block } from '../../../types/blocks';
export default function ContactFormBlock({ block }: { block: Block<'contactForm'> }) {
  const p:any=block.props;
  const inputStyle={width:'100%',padding:'10px 12px',border:'1px solid #d1d5db',borderRadius:8,font:'inherit'} as const;
  return <div style={{ background:p.bgColor||'#f8fafc', border:'1px solid #e5eaf1', borderRadius:14, padding:24 }}>
    <div style={{ fontSize:24, fontWeight:700, color:'#111827', marginBottom:16 }}>{p.title||'Contact us'}</div>
    <div style={{ display:'grid', gap:10 }}>
      <input style={inputStyle} placeholder={p.namePlaceholder ?? 'Name'} readOnly />
      <input style={inputStyle} placeholder={p.emailPlaceholder ?? 'Email'} readOnly />
      <textarea style={{...inputStyle, minHeight:100}} placeholder={p.messagePlaceholder ?? 'Message'} readOnly />
      <button type="button" style={{ padding:'11px 16px', background:'#2563eb', color:'#fff', border:'none', borderRadius:8, fontWeight:700, cursor:'default' }}>{p.buttonLabel||'Send'}</button>
      <div style={{ fontSize:12, color:'#6b7280' }}>Form sends to: {p.emailTo||'(set email in properties)'}</div>
    </div>
  </div>;
}
