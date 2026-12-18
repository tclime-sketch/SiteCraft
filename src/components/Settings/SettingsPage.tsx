import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import '../../styles/settings.css';

type RecentProject = { path: string; name: string; openedAt: string };
type Props = {
  onClose: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  zoom: number;
  onZoomChange: (value: number) => void;
  livePreviewVisible: boolean;
  onLivePreviewChange: (value: boolean) => void;
  onResetPreviewPosition: () => void;
  onNew: () => Promise<void>;
  onOpen: () => Promise<void>;
  onSave: () => Promise<void>;
  onOpenRecent: (path: string) => Promise<void>;
  onAIBuilder: () => void;
  status: string | null;
};

const sections = [
  { id: 'appearance', icon: '◐', label: 'Appearance', description: 'Make your workspace feel like yours.' },
  { id: 'workspace', icon: '▦', label: 'Workspace', description: 'Choose how you preview and work on your site.' },
  { id: 'projects', icon: '▤', label: 'Projects', description: 'Save your work and pick up where you left off.' },
  { id: 'shortcuts', icon: '⌘', label: 'Keyboard shortcuts', description: 'Keep your hands on the keyboard.' },
  { id: 'about', icon: 'ⓘ', label: 'About', description: 'A little more about SiteCraft.' },
] as const;

export default function SettingsPage(props: Props) {
  const [section, setSection] = useState<typeof sections[number]['id']>('appearance');
  const [recents, setRecents] = useState<RecentProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLElement>(null);
  const selected = sections.find(item => item.id === section)!;
  const command = /Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl';

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    dialog.current?.showModal();
    return () => {
      dialog.current?.close();
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    content.current?.scrollTo(0, 0);
    setError('');
    setNotice('');
    if (section !== 'projects' || !window.api?.getRecentProjects) return;
    let active = true;
    setLoading(true);
    window.api.getRecentProjects()
      .then(items => { if (active) setRecents(items || []); })
      .catch(() => { if (active) setError('Could not load recent projects. Try reopening this section.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [section]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await action();
      if (window.api?.getRecentProjects) setRecents(await window.api.getRecentProjects() || []);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  return createPortal(
    <dialog ref={dialog} className="settings-page" aria-labelledby="settings-title"
      onCancel={event => { event.preventDefault(); if (!busy) props.onClose(); }}
      onKeyDown={event => event.stopPropagation()}>
      <header className="settings-page-header">
        <div><span className="settings-eyebrow">YOUR WORKSPACE</span><h1 id="settings-title">Settings</h1></div>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={props.onClose}>← Back to editor</button>
      </header>
      <div className="settings-page-body">
        <nav className="settings-nav" aria-label="Settings sections">
          {sections.map(item => <button key={item.id} type="button" aria-current={section === item.id ? 'page' : undefined}
            onClick={() => setSection(item.id)}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}
          <div className="settings-nav-footer">SiteCraft <span className="beta-badge">BETA</span></div>
        </nav>
        <main className="settings-content" ref={content} aria-labelledby="settings-section-title">
          <div className="settings-section-heading"><h2 id="settings-section-title">{selected.label}</h2><p>{selected.description}</p></div>
          {section === 'appearance' && <>
            <section className="settings-card">
              <h3>Color theme</h3><p>Choose the appearance of the editor.</p>
              <div className="settings-theme-options">
                {(['light', 'dark'] as const).map(theme => <button type="button" key={theme} className={`settings-theme-option ${theme}`}
                  aria-pressed={props.theme === theme} onClick={() => { if (props.theme !== theme) props.onToggleTheme(); }}>
                  <span className="settings-theme-sample" aria-hidden="true"><i /><span><b /><b /><b /></span></span>
                  <span>{theme === 'light' ? '☀ Light' : '☾ Dark'}<span>{props.theme === theme ? '✓ Selected' : 'Select'}</span></span>
                </button>)}
              </div>
            </section>
            <section className="settings-card settings-row">
              <div><h3><label htmlFor="settings-zoom">Interface zoom</label></h3><p>Adjust the size of editor controls.</p></div>
              <div className="settings-inline">
                <select id="settings-zoom" className="prop-input" value={Math.round(props.zoom * 100)} onChange={event => props.onZoomChange(Number(event.target.value) / 100)}>
                  {[70, 80, 90, 100, 110, 120, 130, 140, 150].map(value => <option key={value} value={value}>{value}%</option>)}
                </select>
                <button className="btn btn-secondary" type="button" onClick={() => props.onZoomChange(1)}>Reset</button>
              </div>
            </section>
          </>}
          {section === 'workspace' && <>
            <section className="settings-card">
              <div className="settings-row">
                <div><h3 id="live-preview-setting">Live Preview</h3><p>Keep a floating preview beside your canvas.</p></div>
                <button type="button" className="settings-switch" role="switch" aria-checked={props.livePreviewVisible}
                  aria-labelledby="live-preview-setting" onClick={() => props.onLivePreviewChange(!props.livePreviewVisible)}><span /></button>
              </div>
              <div className="settings-row settings-card-divider">
                <div><h3>Preview position</h3><p>Move the floating preview back to its default position.</p></div>
                <button type="button" className="btn btn-secondary" onClick={() => { props.onResetPreviewPosition(); setNotice('Live Preview position reset.'); }}>Reset position</button>
              </div>
            </section>
            <section className="settings-card"><h3>Page and widget settings</h3><p>Select a widget to edit its properties. Click an empty area of the canvas to edit the page background, music, and widget theme.</p></section>
          </>}
          {section === 'projects' && <>
            <section className="settings-card"><h3>Your project</h3><p>Save an editable project to continue working later. Use Export in the editor when your website is ready.</p>
              <div className="settings-actions">
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void run(props.onSave)}>Save project</button>
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void run(props.onOpen)}>Open project</button>
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void run(props.onNew)}>New project</button>
              </div>
            </section>
            <section className="settings-card">
              <div className="settings-row"><div><h3>Recent projects</h3><p>Your recently opened projects on this computer.</p></div>
                {recents.length > 0 && window.api?.clearRecentProjects && <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => void run(async () => { await window.api!.clearRecentProjects(); setRecents([]); })}>Clear list</button>}
              </div>
              {loading ? <p role="status">Loading projects…</p> : recents.length ? <ul className="settings-recent-list">{recents.map(recent => <li key={recent.path}>
                <button type="button" disabled={busy} onClick={() => void run(() => props.onOpenRecent(recent.path))}>
                  <span><strong>{recent.name}</strong><small>{recent.path}</small></span><span aria-hidden="true">→</span>
                </button>
              </li>)}</ul> : <div className="settings-empty">{typeof window.api?.getRecentProjects === 'function' ? 'No recent projects yet. Open or save a project to see it here.' : 'Project files are available in the desktop app.'}</div>}
            </section>
            <section className="settings-card settings-row"><div><h3>AI Builder</h3><p>Start a page with the help of AI.</p></div><button type="button" className="btn btn-secondary" disabled={busy} onClick={props.onAIBuilder}>Open AI Builder</button></section>
          </>}
          {section === 'shortcuts' && <section className="settings-card">
            <h3>Editor shortcuts</h3>
            <dl className="settings-shortcuts">{[
              ['Save project', `${command} + S`], ['Open Preview', `${command} + P`],
              ['Undo', `${command} + Z`], ['Redo', `${command} + Shift + Z / ${command} + Y`],
              ['Duplicate widget', `${command} + D`], ['Cut widget', `${command} + X`],
              ['Paste widget', `${command} + V`], ['Delete selected widget', 'Delete / Backspace'],
              ['Move widget by 1 px', 'Arrow keys'], ['Move widget by 10 px', 'Shift + Arrow keys'],
              ['Deselect widget', 'Esc'],
            ].map(([label, keys]) => <div key={label}><dt>{label}</dt><dd><kbd>{keys}</kbd></dd></div>)}</dl>
          </section>}
          {section === 'about' && <section className="settings-card settings-about">
            <img src="./icon.png" alt="" width="56" height="56" />
            <h3>SiteCraft {__APP_VERSION__} <span className="beta-badge">BETA</span></h3>
            <p>Build your site, block by block.</p>
            <p>A visual website builder with drag-and-drop widgets, interactive previews, and HTML/CSS export.</p>
          </section>}
          {error && <p className="settings-error" role="alert">{error}</p>}
          <p className="settings-feedback" role="status">{notice || props.status}</p>
        </main>
      </div>
      <footer className="settings-page-footer">Preferences are saved automatically on this device.</footer>
    </dialog>, document.body);
}
