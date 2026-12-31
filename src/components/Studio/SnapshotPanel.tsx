import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import { useEditorStore } from '../../store/editorStore';
import { snapshotStorage, type SavedSnapshot } from '../../editor/snapshots';
import { previewDocuments } from '../../editor/previewDocument';
import Icon from '../UI/Icon';
export default function SnapshotPanel() {
  const key = useEditorStore(s => s.meta.snapshotId);
  const [list, setList] = useState<SavedSnapshot[]>([]);
  const [label, setLabel] = useState('');
  const [selected, setSelected] = useState<SavedSnapshot | null>(null);
  const [pageId, setPageId] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const refresh = async (id = key) => {
    if (!id) { setList([]); return; }
    try { setList(await snapshotStorage.list(id)); } catch (e) { setMessage(String(e)); }
  };
  useEffect(() => { void refresh(); }, [key]);
  return <section><h3><Icon name="copy" />Version snapshots</h3>
    <p>Stored in this browser profile’s IndexedDB, not on other machines. Assets stay in the local library. Save a project file for a portable backup.</p>
    <label>Snapshot label (optional)<input className="prop-input" value={label} onChange={e => setLabel(e.target.value)} /></label>
    <button className="btn btn-primary" disabled={busy} onClick={async () => {
      setBusy(true);
      try {
        const state = useEditorStore.getState(), id = state.meta.snapshotId || nanoid(16);
        if (!state.meta.snapshotId) state.updateMeta({ snapshotId: id });
        const current = useEditorStore.getState();
        await snapshotStorage.save({ id: nanoid(16), projectId: id, label: label.trim(), timestamp: new Date().toISOString(), project: JSON.parse(JSON.stringify({ version: 2, pages: current.pages, activePageId: current.activePageId, meta: current.meta })) });
        setMessage('Snapshot saved.'); setLabel(''); await refresh(id);
      } catch (e) { setMessage(`Snapshot failed: ${String(e)}`); } finally { setBusy(false); }
    }}>Save snapshot</button>
    <ul className="asset-list">{list.map(snapshot => <li key={snapshot.id}>
      <span>{snapshot.label || 'Untitled snapshot'} · {new Date(snapshot.timestamp).toLocaleString()}</span>
      <button className="btn btn-ghost" onClick={() => { setSelected(snapshot); setPageId(snapshot.project.pages[0].id); }}>Preview</button>
      <button className="btn btn-ghost" disabled={busy} onClick={() => { if (confirm('Restore this snapshot? Current changes remain available through Undo.')) { useEditorStore.getState().restoreSnapshot(snapshot.project); setMessage('Snapshot restored. Undo reverses this restore.'); } }}>Restore</button>
      <button className="btn btn-ghost" disabled={busy} aria-label="Delete snapshot" onClick={async () => { if (!confirm('Permanently delete this snapshot?')) return; try { await snapshotStorage.remove(snapshot.id); if (selected?.id === snapshot.id) setSelected(null); await refresh(); } catch (e) { setMessage(String(e)); } }}><Icon name="trash" /></button>
    </li>)}</ul>
    {selected && <div>
      <label>Snapshot page<select className="prop-input" value={pageId} onChange={e=>setPageId(e.target.value)}>{selected.project.pages.map((p:any)=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <iframe title="Snapshot preview" sandbox="allow-scripts" style={{ width:'100%',height:400,border:0 }} srcDoc={previewDocuments(selected.project.pages,false,selected.project.meta).find(page=>page.id===pageId)?.html || ''} />
    </div>}
    <p role="status">{message}</p>
  </section>;
}
