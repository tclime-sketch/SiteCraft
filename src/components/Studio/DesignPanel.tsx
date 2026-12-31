import { useEditorStore } from '../../store/editorStore';
import { lightTokens, safeTokens, type Tokens } from '../../editor/designTokens';
export default function DesignPanel() {
  const design = useEditorStore(s => s.meta.design);
  const update = (patch: Partial<typeof design>) => useEditorStore.getState().updateMeta({ design: { ...design, ...patch } });
  return <section>
    <h3>Global design tokens</h3>
    <label><input type="checkbox" checked={design.enabled} onChange={e => update({ enabled: e.target.checked })} />Enable global tokens (existing projects are unchanged until enabled)</label>
    <label>Preview/export theme<select className="prop-input" value={design.active} onChange={e => update({ active: e.target.value as 'light' | 'dark' })}><option>light</option><option>dark</option></select></label>
    <label><input type="checkbox" checked={design.both} onChange={e => update({ both: e.target.checked })} />Export both sets with data-theme</label>
    <TokenFields tokens={{ ...lightTokens, ...design[design.active] }} onChange={tokens => update({ [design.active]: tokens })} />
  </section>;
}
export function TokenFields({ tokens, onChange }: { tokens: Tokens; onChange: (tokens: Tokens) => void }) {
  return <div className="token-grid">{Object.entries(lightTokens).map(([key, fallback]) => <label key={key}>{key}
    <input className="prop-input" type={typeof fallback === 'number' ? 'number' : 'text'} value={tokens[key as keyof Tokens]} onChange={e => onChange({ ...tokens, [key]: typeof fallback === 'number' ? Number(e.target.value) : e.target.value })} />
  </label>)}</div>;
}
