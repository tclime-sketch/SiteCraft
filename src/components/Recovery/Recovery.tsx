import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { projectSignature, type ProjectMeta } from '../../editor/projectMeta';

const KEY = 'sitecraft-recovery-v1';
let offered = false;
type Draft = { id: string; savedContent: string; at: string; project: { version: number; pages: any[]; activePageId: string; meta?: ProjectMeta } };

function readDrafts(): Draft[] {
  const data = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (!Array.isArray(data) || data.some(d => typeof d.id !== 'string' || typeof d.savedContent !== 'string' || !Array.isArray(d.project?.pages) || !d.project.pages.length)) {
    throw new Error('Recovery data is invalid. It has not been overwritten.');
  }
  return data;
}

export default function Recovery() {
  const dirty = useEditorStore(state => state.dirty);
  const [pending, setPending] = useState<Draft[]>([]);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Saved');
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try { if (!offered) { setPending(readDrafts()); offered = true; } setReady(true); }
    catch (error) { setStatus(String(error)); }
  }, []);
  useEffect(() => { if (pending.length) dialog.current?.showModal(); }, [pending]);
  useEffect(() => {
    if (!ready || pending.length) return;
    let timer: ReturnType<typeof setTimeout>;
    const persist = () => {
      clearTimeout(timer);
      try {
        const state = useEditorStore.getState();
        const drafts = readDrafts().filter(d => d.id !== state.projectId);
        if (state.dirty) drafts.push({ id: state.projectId, at: new Date().toISOString(), savedContent: state.savedContent,
          project: { version: 2, pages: state.pages, meta: state.meta, activePageId: state.activePageId } });
        localStorage.setItem(KEY, JSON.stringify(drafts));
        setStatus(state.dirty ? 'Saved locally' : 'Saved');
      } catch { setStatus('Autosave failed — save a project file now.'); }
    };
    const unsubscribe = useEditorStore.subscribe((state, previous) => {
      if (state.pages === previous.pages && state.meta === previous.meta && state.projectId === previous.projectId && state.savedContent === previous.savedContent) return;
      if (state.projectId !== previous.projectId) {
        try {
          const drafts = readDrafts().filter(d => d.id !== previous.projectId);
          if (previous.dirty && projectSignature(previous.pages, previous.meta) !== state.savedContent) drafts.push({
            id: previous.projectId, at: new Date().toISOString(), savedContent: previous.savedContent,
            project: { version: 2, pages: previous.pages, meta: previous.meta, activePageId: previous.activePageId },
          });
          localStorage.setItem(KEY, JSON.stringify(drafts));
        } catch { setStatus('Autosave failed — save a project file now.'); }
      }
      setStatus('Saving…');
      clearTimeout(timer);
      timer = setTimeout(persist, 800);
    });
    const interval = setInterval(persist, 4000);
    const hidden = () => { if (document.visibilityState === 'hidden') persist(); };
    window.addEventListener('pagehide', persist);
    window.addEventListener('beforeunload', persist);
    document.addEventListener('visibilitychange', hidden);
    return () => { persist(); unsubscribe(); clearInterval(interval); clearTimeout(timer); window.removeEventListener('pagehide', persist); window.removeEventListener('beforeunload', persist); document.removeEventListener('visibilitychange', hidden); };
  }, [ready, pending.length]);

  function resolve(recover: boolean) {
    const [draft, ...rest] = pending;
    try {
      if (recover) {
        useEditorStore.getState().loadProject(draft.project, draft.id);
        const state = useEditorStore.getState();
        useEditorStore.setState({ savedContent: draft.savedContent, dirty: projectSignature(state.pages, state.meta) !== draft.savedContent });
      } else localStorage.setItem(KEY, JSON.stringify(readDrafts().filter(d => d.id !== draft.id)));
      setPending(rest);
    } catch { setStatus('Recovery storage failed — draft kept.'); }
  }
  return <>
    <span className="recovery-status" role="status" title="Local recovery copies do not replace saving a portable project file.">
      {dirty && <strong>● Unsaved changes · </strong>}{status}
    </span>
    {pending.length > 0 && <dialog ref={dialog} onCancel={event => event.preventDefault()} aria-labelledby="recovery-title">
      <h2 id="recovery-title">Recover unsaved project?</h2>
      <p>A local recovery copy was saved {new Date(pending[0].at).toLocaleString()}.</p>
      <p>{pending[0].project.pages.length} page(s). Uploaded assets remain on this computer.</p>
      <button className="btn btn-primary" onClick={() => resolve(true)}>Recover unsaved project</button>
      <button className="btn btn-ghost" onClick={() => resolve(false)}>Discard recovery copy</button>
    </dialog>}
  </>;
}
