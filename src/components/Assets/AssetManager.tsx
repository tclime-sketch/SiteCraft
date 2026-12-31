import { useEffect, useRef, useState } from 'react';
import { collectProjectAssets } from '../../editor/serialize';
import { useEditorStore } from '../../store/editorStore';

export default function AssetManager({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [assets, setAssets] = useState<{ fileName: string; size: number }[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pages = useEditorStore(s => s.pages);
  const meta = useEditorStore(s => s.meta);
  const used = new Set(collectProjectAssets(pages, meta).map(a => a.fileName));
  const refresh = async () => { try { setAssets(await window.api.listAssets()); } catch (e) { setError(String(e)); } };
  useEffect(() => { ref.current?.showModal(); void refresh(); }, []);
  async function change(action: 'rename' | 'replace' | 'delete', name: string) {
    const label = action === 'rename' ? prompt('New filename (without extension):', name.replace(/\.[^.]+$/, '')) : undefined;
    if (action === 'rename' && !label) return;
    if (action === 'delete' && !confirm('Remove from the asset library? Copies are retained for undo/recovery and other projects.')) return;
    setBusy(true); setError('');
    try {
      const result = await window.api.changeAsset(action, name, label || undefined);
      if (result) useEditorStore.getState().replaceAssetReferences(name, result.fileName);
      await refresh();
    } catch (e) { setError(String(e)); } finally { setBusy(false); }
  }
  return <dialog ref={ref} className="asset-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} aria-labelledby="assets-title">
    <h2 id="assets-title">Asset manager</h2>
    <p>All uploaded files on this computer. Rename/replace updates every reference in this project; original bytes remain available to undo.</p>
    <button className="btn btn-ghost" disabled={busy} onClick={async () => {
      try { await window.api.pickAsset('file'); await refresh(); } catch (e) { setError(String(e)); }
    }}>Upload asset</button>
    <div role="status">{error}</div>
    <ul className="asset-list">
      {assets.map(asset => <li key={asset.fileName}>
        {/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(asset.fileName) && <img src={`asset://${asset.fileName}`} alt="" width="56" height="40" style={{ objectFit: 'contain' }} />}
        <span>{asset.fileName} · {(asset.size / 1048576).toFixed(2)} MB {used.has(asset.fileName) ? '· Used' : '· Unused in this project'} {asset.size > 5 * 1048576 ? '· ⚠ Large file' : ''}</span>
        <button className="btn btn-ghost" disabled={busy} onClick={() => change('rename', asset.fileName)}>Rename</button>
        <button className="btn btn-ghost" disabled={busy} onClick={() => change('replace', asset.fileName)}>Replace</button>
        <button className="btn btn-ghost" disabled={busy || used.has(asset.fileName)} title={used.has(asset.fileName) ? 'Remove widget references before deleting' : ''} onClick={() => change('delete', asset.fileName)}>Delete</button>
      </li>)}
    </ul>
    <button className="btn btn-primary" disabled={busy} onClick={onClose}>Close</button>
  </dialog>;
}
