import { useState } from 'react';
import type { AssetKind } from '../../types/global';

export default function AssetUploadField({ kind, fileName, onChange }: {
  kind: AssetKind;
  fileName?: string;
  onChange: (src: string, fileName: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async () => {
    if (!window.api?.pickAsset) { setError('File upload is available in the desktop app.'); return; }
    setBusy(true);
    setError('');
    try {
      const file = await window.api.pickAsset(kind);
      if (file) onChange(file.src, file.fileName);
    } catch { setError('Could not import the file. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className="prop-field">
    <span className="prop-label">{kind === 'file' ? 'Download file' : `${kind[0].toUpperCase()}${kind.slice(1)} file`}</span>
    <div className="file-row">
      <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void pick()}>{busy ? 'Importing…' : `Upload ${kind}`}</button>
      {fileName && <button type="button" className="btn btn-ghost" onClick={() => onChange('', '')}>Remove file</button>}
    </div>
    {fileName && <span className="file-name" style={{ overflowWrap: 'anywhere' }}>{fileName}</span>}
    {error && <span role="alert" className="prop-help">{error}</span>}
  </div>;
}
