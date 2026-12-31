import { nanoid } from 'nanoid';
import { useEditorStore } from '../../store/editorStore';
import type { AnyBlock } from '../../types/blocks';
import type { FormField } from '../../editor/forms';
import Icon from '../UI/Icon';

export default function FormBuilder({ block }: { block: AnyBlock }) {
  const p = block.props as any;
  const fields: FormField[] | undefined = p.fields;
  const update = (patch: any) => useEditorStore.getState().updateBlock(block.id, patch);
  const change = (index: number, patch: Partial<FormField>) => update({ fields: fields!.map((field, i) => i === index ? { ...field, ...patch } : field) });
  if (!fields) return <button className="btn btn-secondary" onClick={() => update({ fields: [
    { id: 'name', label: 'Name', type: 'text', required: true }, { id: 'email', label: 'Email', type: 'email', required: true }, { id: 'message', label: 'Message', type: 'textarea', required: true },
  ] })}>Enable field builder</button>;
  return <fieldset><legend>Form field builder</legend>
    <p>HTTPS endpoints must accept multipart form data and permit cross-origin submissions from your published site. Mailto opens a draft; it does not send automatically.</p>
    <label>Endpoint URL<input className="prop-input" type="url" value={p.endpoint || ''} placeholder="https://form-service.example/your-form" onChange={e => update({ endpoint: e.target.value })} /></label>
    <label>Mailto fallback<input className="prop-input" type="email" value={p.email || ''} onChange={e => update({ email: e.target.value })} /></label>
    {['successMessage', 'errorMessage'].map(key => <label key={key}>{key}<input className="prop-input" value={p[key] || ''} onChange={e => update({ [key]: e.target.value })} /></label>)}
    {fields.map((field, index) => <fieldset key={field.id}><legend>{field.label || `Field ${index + 1}`}</legend>
      <label>Submission field name<input className="prop-input" defaultValue={field.id} onInput={e=>e.currentTarget.setCustomValidity('')} onBlur={e=>{
        const id=e.currentTarget.value.trim();
        if(!/^[a-zA-Z0-9_-]+$/.test(id)||fields.some((other,i)=>i!==index&&other.id===id)){e.currentTarget.setCustomValidity('Use a unique name containing letters, numbers, underscores or hyphens.');e.currentTarget.reportValidity();return;}
        if(id!==field.id)change(index,{id});
      }}/></label>
      <label>Label<input className="prop-input" value={field.label} onChange={e => change(index, { label: e.target.value })} /></label>
      <label>Type<select className="prop-input" value={field.type} onChange={e => change(index, { type: e.target.value as FormField['type'] })}>{['text','email','textarea','select','checkbox','radio','date'].map(type => <option key={type}>{type}</option>)}</select></label>
      <label><input type="checkbox" checked={!!field.required} onChange={e => change(index, { required: e.target.checked })} />Required</label>
      {['select', 'radio'].includes(field.type) && <label>Options (one per line)<textarea className="prop-input" value={(field.options || []).join('\n')} onChange={e => change(index, { options: e.target.value.split('\n') })} /></label>}
      <label>Validation message<input className="prop-input" value={field.message || ''} onChange={e => change(index, { message: e.target.value })} /></label>
      <div className="studio-actions">
        <button className="btn btn-ghost" disabled={!index} aria-label="Move field up" onClick={() => { const next = [...fields]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; update({ fields: next }); }}><Icon name="up" /></button>
        <button className="btn btn-ghost" disabled={index === fields.length - 1} aria-label="Move field down" onClick={() => { const next = [...fields]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; update({ fields: next }); }}><Icon name="down" /></button>
        <button className="btn btn-ghost" aria-label="Remove field" onClick={() => update({ fields: fields.filter((_, i) => i !== index) })}><Icon name="trash" /></button>
      </div>
    </fieldset>)}
    <button className="btn btn-secondary" onClick={() => update({ fields: [...fields, { id: nanoid(8), label: 'New field', type: 'text' }] })}><Icon name="plus" />Add field</button>
  </fieldset>;
}
