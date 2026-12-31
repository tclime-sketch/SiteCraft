import { useMemo, useState } from 'react';
import { serializeSite } from '../../editor/serialize';
import { useEditorStore } from '../../store/editorStore';

export default function WidgetSource() {
  const pages = useEditorStore(state => state.pages);
  const meta = useEditorStore(state => state.meta);
  const active = useEditorStore(state => state.activePageId);
  const output = useMemo(() => serializeSite(pages, meta), [pages, meta]);
  const page = output.pages[pages.findIndex(item => item.id === active)];
  const [css, setCss] = useState(false);
  return <section className="source-panel">
    <label>Generated source <select value={css ? 'css' : 'html'} onChange={event => setCss(event.target.value === 'css')}>
      <option value="html">{page?.fileName}</option><option value="css">styles.css</option>
    </select></label>
    <textarea aria-label="Generated widget source" readOnly spellCheck={false} value={css ? output.css : page?.html ?? ''} />
    <small>Read-only. Edit widgets on the canvas to change this code.</small>
  </section>;
}
