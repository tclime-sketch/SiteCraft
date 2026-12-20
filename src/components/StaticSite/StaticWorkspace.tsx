import { useEffect, useState } from 'react';
import type { StaticSite } from '../../types/global';
import './workspace.css';

type Draft = { original: string; text: string };

export default function StaticWorkspace({ site, onClose }: { site: StaticSite; onClose: () => void }) {
  const [page, setPage] = useState(site.index);
  const [file, setFile] = useState(site.index);
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [revision, setRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const draft = Object.hasOwn(drafts, file) ? drafts[file] : undefined;
  const dirty = Object.values(drafts).some(item => item.text !== item.original);

  useEffect(() => {
    if (!editing || draft) return;
    let active = true;
    window.api.readStaticFile(site.id, file).then(text => {
      if (active) setDrafts(current => ({ ...current, [file]: { original: text, text } }));
    }).catch(error => { if (active) setMessage(String(error)); });
    return () => { active = false; };
  }, [site.id, file, editing, draft]);

  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => {
      if (!window.confirm('Discard unsaved static site edits?')) event.returnValue = false;
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  async function save() {
    if (saving || !draft || draft.original === draft.text) return;
    setSaving(true);
    try {
      await window.api.saveStaticFile(site.id, file, draft.original, draft.text);
      setDrafts(current => ({ ...current, [file]: { original: draft.text, text: draft.text } }));
      setRevision(value => value + 1);
      setMessage(`Saved ${file}`);
    } catch (error) {
      setMessage(String(error));
    } finally {
      setSaving(false);
    }
  }

  return <>
    <header className="topbar">
      <strong>SiteCraft · {site.name}</strong>
      <div className="topbar-right">
        <button className="btn btn-primary" aria-pressed={editing} onClick={() => setEditing(!editing)}>Edit HTML/CSS</button>
        <button className="btn btn-ghost" disabled={saving} onClick={() => {
          if (!dirty || confirm('Discard unsaved static site edits and return to widgets?')) onClose();
        }}>Back to widgets</button>
      </div>
    </header>
    <main className="static-workspace" onKeyDown={event => {
      if (editing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void save();
      }
    }}>
      <section className="static-canvas">
        <label>Canvas page <select value={page} onChange={event => {
          setPage(event.target.value);
          setFile(event.target.value);
        }}>{site.sources.filter(name => /\.html?$/i.test(name)).map(name => <option key={name}>{name}</option>)}</select></label>
        <iframe key={revision} title="Static site canvas" sandbox="" src={`static-site://${site.id}/${page.split('/').map(encodeURIComponent).join('/')}`} />
      </section>
      {editing && <section className="source-panel">
        <label>Source file <select disabled={saving} value={file} onChange={event => {
          const next = event.target.value;
          setMessage('');
          setFile(next);
          if (/\.html?$/i.test(next)) setPage(next);
        }}>{site.sources.map(name => <option key={name} value={name}>{name}{drafts[name]?.text !== drafts[name]?.original ? ' *' : ''}</option>)}</select></label>
        <textarea aria-label={`Source of ${file}`} spellCheck={false} disabled={!draft || saving} value={draft?.text ?? ''} onChange={event => {
          if (draft) setDrafts({ ...drafts, [file]: { ...draft, text: event.target.value } });
        }} />
        <button className="btn btn-primary" disabled={saving || !draft || draft.text === draft.original} onClick={save}>Save file and refresh</button>
        <button className="btn btn-ghost" disabled={saving} onClick={() => {
          if (draft && draft.text !== draft.original && !confirm(`Discard edits to ${file} and reload it from disk?`)) return;
          setDrafts(current => {
            const next = { ...current };
            delete next[file];
            return next;
          });
          setMessage('');
          setRevision(value => value + 1);
        }}>Reload from disk</button>
        <small>Changes are saved to the original file. Scripts are disabled in the canvas.</small>
        <span role="status">{message}</span>
      </section>}
    </main>
  </>;
}
