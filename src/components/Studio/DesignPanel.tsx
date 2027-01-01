import { useEditorStore } from '../../store/editorStore';
import { lightTokens, type Tokens } from '../../editor/designTokens';
import { THEMES } from '../../editor/starters';
import { useState } from 'react';
import ArtDirectionPanel from './ArtDirectionPanel';
export default function DesignPanel() {
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('All');
  const category=(theme:typeof THEMES[number])=>theme.category||(theme.mode==='dark'?'Dark':['Editorial','Terracotta','Sandstone'].includes(theme.name)?'Editorial':['Botanical','Coastal'].includes(theme.name)?'Nature':'Studio');
  const shown=THEMES.filter(theme=>(filter==='All'||filter==='Light'&&theme.mode!=='dark'||filter==='Dark'&&theme.mode==='dark'||category(theme)===filter)&&`${theme.name} ${theme.description}`.toLowerCase().includes(query.toLowerCase()));
  const design = useEditorStore(s => s.meta.design);
  const update = (patch: Partial<typeof design>) => useEditorStore.getState().updateMeta({ design: { ...design, ...patch } });
  return <section>
    <h3>Global design tokens</h3>
    <ArtDirectionPanel/>
    <fieldset><legend>Curated themes · {THEMES.length}</legend>
      <div className="studio-actions">
        <input className="prop-input" aria-label="Search themes" placeholder="Search themes…" value={query} onChange={e=>setQuery(e.target.value)}/>
        <select className="prop-input" aria-label="Theme collection" value={filter} onChange={e=>setFilter(e.target.value)}>{['All','Light','Dark',...new Set(THEMES.map(category).filter(name=>name!=='Dark'))].map(name=><option key={name}>{name}</option>)}</select>
      </div>
      <p>{shown.length} themes · pick a complete style, then customize it below.</p>
      <div className="theme-preset-grid">{shown.map(theme => {
        const mode = theme.mode || 'light';
        const active = design.enabled && design.active === mode && JSON.stringify(design[mode]) === JSON.stringify(theme.tokens);
        return <button className={`theme-preset ${active ? 'is-active' : ''}`} key={theme.name} aria-pressed={active} title={theme.description}
          onClick={() => update({ enabled: true, active: mode, [mode]: { ...theme.tokens } })}>
          <span className="theme-preset-swatches" aria-hidden="true">{(['background','surface','primary','secondary','text'] as const).map(key => <i key={key} style={{ backgroundColor: theme.tokens[key] }} />)}</span>
          <span className="theme-preset-heading"><strong>{theme.name}</strong><small>{mode === 'dark' ? 'Dark' : 'Light'}</small></span>
          <span className="theme-preset-description">{theme.description}</span>
        </button>;
      })}</div>
      {!shown.length&&<p role="status">No themes match this search.</p>}
      <p>Applies a complete preset to its light or dark set without overwriting the other set. You can customize every token below.</p>
    </fieldset>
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
