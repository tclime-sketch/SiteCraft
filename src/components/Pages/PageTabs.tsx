import { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import Icon from '../UI/Icon';
import { brokenPageLinks } from '../../editor/pageLinks';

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
               aria-pressed={active}
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') setActivePage(p.id); }}
            >
              <span className="page-tab-index"><Icon name={index === 0 ? 'home' : 'file'} /></span>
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
                {index !== 0 && <button type="button" className="page-tab-action" aria-label="Set as Home (first page)" title="Set as Home (first page)" onClick={(e) => { e.stopPropagation(); makeHomePage(p.id); }}><Icon name="home" /></button>}
                <button type="button" className="page-tab-action" aria-label="Move left" title="Move left" onClick={(e) => { e.stopPropagation(); movePage(p.id, -1); }}><Icon name="left" /></button>
                <button type="button" className="page-tab-action" aria-label="Move right" title="Move right" onClick={(e) => { e.stopPropagation(); movePage(p.id, 1); }}><Icon name="right" /></button>
                <button type="button" className="page-tab-action" aria-label="Duplicate page" title="Duplicate page" onClick={(e) => { e.stopPropagation(); duplicatePage(p.id); }}><Icon name="copy" /></button>
                {pages.length > 1 && (
                  <button
                    type="button"
                    className="page-tab-action danger"
                    title="Delete page"
                    aria-label="Delete page"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Delete page "${p.name}"?`)) deletePage(p.id);
                    }}
                  >
                    <Icon name="close" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <button type="button" className="page-tab-add" onClick={() => addPage()} title="Add new page">
          <Icon name="plus" /> New page
        </button>
      </div>
      <div className="page-tabs-hint">Double-click to rename · First page exports as index.html · Use the home button to set homepage.
        {brokenPageLinks(pages, pages).length > 0 && <strong role="alert"> ⚠ Broken internal links — inspect widget warnings.</strong>}
      </div>
    </div>
  );
}
