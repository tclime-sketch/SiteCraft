import { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';

export default function PageTabs() {
  const pages = useEditorStore((s) => s.pages);
  const activePageId = useEditorStore((s) => s.activePageId);
  const addPage = useEditorStore((s) => s.addPage);
  const renamePage = useEditorStore((s) => s.renamePage);
  const deletePage = useEditorStore((s) => s.deletePage);
  const duplicatePage = useEditorStore((s) => s.duplicatePage);
  const movePage = useEditorStore((s) => s.movePage);
  const makeHomePage = useEditorStore((s) => s.makeHomePage);
  const setActivePage = useEditorStore((s) => s.setActivePage);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const startRename = (id: string, name: string) => {
    setEditingId(id);
    setDraft(name);
  };

  const commitRename = () => {
    if (editingId && draft.trim()) renamePage(editingId, draft);
    setEditingId(null);
  };

  return (
    <div className="page-tabs" aria-label="Pages">
      <div className="page-tabs-scroll">
        {pages.map((p, index) => {
          const active = p.id === activePageId;
          return (
            <div
              key={p.id}
              className={`page-tab ${active ? 'active' : ''}`}
              onClick={() => setActivePage(p.id)}
              onDoubleClick={() => startRename(p.id, p.name)}
              title="Double-click to rename"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') setActivePage(p.id); }}
            >
              <span className="page-tab-index">{index === 0 ? '🏠' : '📄'}</span>
              {editingId === p.id ? (
                <input
                  className="page-tab-input"
                  value={draft}
                  autoFocus
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="page-tab-name">{p.name}</span>
              )}
              <div className="page-tab-actions">
                {index !== 0 && <button type="button" className="page-tab-action" title="Set as Home (first page)" onClick={(e) => { e.stopPropagation(); makeHomePage(p.id); }}>⌂</button>}
                <button type="button" className="page-tab-action" title="Move left" onClick={(e) => { e.stopPropagation(); movePage(p.id, -1); }}>←</button>
                <button type="button" className="page-tab-action" title="Move right" onClick={(e) => { e.stopPropagation(); movePage(p.id, 1); }}>→</button>
                <button type="button" className="page-tab-action" title="Duplicate page" onClick={(e) => { e.stopPropagation(); duplicatePage(p.id); }}>⧉</button>
                {pages.length > 1 && (
                  <button
                    type="button"
                    className="page-tab-action danger"
                    title="Delete page"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Delete page "${p.name}"?`)) deletePage(p.id);
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <button type="button" className="page-tab-add" onClick={() => addPage()} title="Add new page">
          + New page
        </button>
      </div>
      <div className="page-tabs-hint">Tabs = pages of your site. Double-click to rename. First tab exports as Home (index.html).</div>
    </div>
  );
}
