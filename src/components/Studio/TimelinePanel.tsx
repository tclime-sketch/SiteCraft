import { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { EASINGS, type Timeline, type TimelineKey } from '../../editor/timeline';
import type { AnyBlock } from '../../types/blocks';
import Icon from '../UI/Icon';
const frame: TimelineKey = { offset: 0, x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
export default function TimelinePanel({ block }: { block: AnyBlock }) {
  const [selected, setSelected] = useState(0);
  const timeline = block.timeline;
  const update = (patch: Partial<Timeline>) => useEditorStore.getState().setBlockTimeline(block.id, { ...timeline!, ...patch });
  if (!timeline) return <button className="btn btn-secondary" onClick={() => useEditorStore.getState().setBlockTimeline(block.id, { duration: 1000, delay: 0, easing: 'ease-out', trigger: 'load', keys: [{ ...frame, y: 30, opacity: 0 }, { ...frame, offset: 1 }] })}><Icon name="record" />Add animation timeline</button>;
  const index = Math.min(selected, timeline.keys.length - 1), key = timeline.keys[index];
  return <details open><summary>Animation timeline</summary>
    <p>Transforms animate inside the widget, so layout and existing recorded motion remain intact. Reduced-motion preferences are respected.</p>
    <div className="timeline-track" role="group" aria-label="Keyframes">{timeline.keys.map((key, i) => <button key={i} className={`timeline-marker ${index === i ? 'active' : ''}`} style={{ left: `calc(${key.offset*100}% - ${key.offset*24}px)` }} title={`${Math.round(key.offset * timeline.duration)} ms`} aria-label={`Keyframe ${i + 1}`} onClick={() => setSelected(i)}><Icon name="record" /></button>)}</div>
    {key && <fieldset><legend>Keyframe {index + 1}</legend>
      {(['offset','x','y','scale','rotation','opacity'] as const).map(field => <label key={field}>{field}
        <input className="prop-input" type="number" step={['offset','scale','opacity'].includes(field) ? .05 : 1} min={field === 'offset' || field === 'opacity' || field === 'scale' ? 0 : undefined} max={field === 'offset' || field === 'opacity' ? 1 : undefined} value={key[field]} onChange={event => {
          const next = { ...key, [field]: Number(event.target.value) };
          if (field === 'offset' || field === 'opacity') next[field] = Math.max(0,Math.min(1,next[field]));
          const keys = timeline.keys.map((k,i)=>i===index?next:k);
          update({ keys });
        }} />
      </label>)}
      <button className="btn btn-ghost" disabled={timeline.keys.length < 3} onClick={() => { update({ keys: timeline.keys.filter((_,i)=>i!==index) }); setSelected(0); }}><Icon name="trash" />Remove keyframe</button>
    </fieldset>}
    <div className="studio-actions">
      <button className="btn btn-ghost" disabled={timeline.keys.length >= 100} onClick={() => { update({ keys: [...timeline.keys, { ...frame, offset: .5 }] }); setSelected(timeline.keys.length); }}><Icon name="plus" />Add keyframe</button>
      <button className="btn btn-ghost" onClick={() => {
        Array.from(document.querySelectorAll<HTMLElement>('#canvas-surface [data-block-id]')).find(el=>el.dataset.blockId===block.id)?.querySelector('[data-sc-timeline]')?.dispatchEvent(new Event('sc-preview'));
      }}><Icon name="eye" />Play preview</button>
    </div>
    {(['duration','delay'] as const).map(field => <label key={field}>{field} (ms)<input className="prop-input" type="number" min={field === 'duration' ? 50 : 0} max="60000" value={timeline[field]} onChange={event => update({ [field]: Number(event.target.value) })} /></label>)}
    <label>Easing<select className="prop-input" value={timeline.easing} onChange={e=>update({easing:e.target.value})}>{EASINGS.map(easing=><option key={easing}>{easing}</option>)}</select></label>
    <label>Trigger<select className="prop-input" value={timeline.trigger} onChange={e=>update({trigger:e.target.value as Timeline['trigger']})}>{['load','scroll','hover','click'].map(trigger=><option key={trigger}>{trigger}</option>)}</select></label>
    <button className="btn btn-ghost" onClick={() => useEditorStore.getState().setBlockTimeline(block.id, undefined)}>Remove timeline</button>
  </details>;
}
