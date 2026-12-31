import { useMemo, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { SitePage } from '../../store/editorStore';
import { previewDocuments } from '../../editor/previewDocument';
import { useEditorStore } from '../../store/editorStore';

export default function SitePreviewFrame({ pages, pageId, onNavigate, onEscape, recordVisits = true, style }: {
  pages: SitePage[];
  pageId: string;
  onNavigate?: (id: string) => void;
  onEscape?: () => void;
  recordVisits?: boolean;
  style?: CSSProperties;
}) {
  const meta = useEditorStore(s => s.meta);
  const documents = useMemo(() => previewDocuments(pages, recordVisits, meta), [pages, recordVisits, meta]);
  const current = documents.find(p => p.id === pageId) || documents[0];
  const frame = useRef<HTMLIFrameElement>(null);
  const pendingHash = useRef('');
  const scrollPositions = useRef(new Map<string, { x: number; y: number }>());
  return <iframe ref={frame} className="preview-frame" title="Site preview" style={style}
    srcDoc={current?.html || ''}
    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"
    allow="autoplay; fullscreen"
    onLoad={() => {
      let doc: Document | null | undefined;
      try { doc = frame.current?.contentDocument; } catch { return; }
      if (!doc) return;
      const scrollToHash = (hash: string) => {
        if (!hash) return;
        let id = hash.slice(1);
        try { id = decodeURIComponent(id); } catch {}
        const target = doc!.getElementById(id) || Array.from(doc!.querySelectorAll<HTMLElement>('[data-block-id]')).find(el => el.dataset.blockId === id);
        target?.scrollIntoView();
      };
      scrollToHash(pendingHash.current);
      if (!pendingHash.current && current) {
        const saved = scrollPositions.current.get(current.id);
        if (saved) doc.defaultView?.scrollTo(saved.x, saved.y);
      }
      pendingHash.current = '';
      doc.defaultView?.addEventListener('scroll', () => {
        if (current && doc?.defaultView) scrollPositions.current.set(current.id, { x: doc.defaultView.scrollX, y: doc.defaultView.scrollY });
      }, { passive: true });
      doc.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !doc!.fullscreenElement && !document.fullscreenElement) {
          event.preventDefault();
          onEscape?.();
        }
      });
      doc.addEventListener('click', event => {
        const link = (event.target as Element).closest?.('a');
        if (!link) return;
        const href = link.getAttribute('href') || '';
        if (link.hasAttribute('download')) return;
        const destination = documents.find(p => p.fileName === href.split('#')[0]);
        if (destination || href.startsWith('#')) {
          event.preventDefault();
          event.stopImmediatePropagation();
          const hash = href.includes('#') ? href.slice(href.indexOf('#')) : '';
          if (!destination || destination.id === current?.id) {
            if (hash) scrollToHash(hash);
            else doc!.defaultView?.scrollTo(0,0);
          } else {
            pendingHash.current = hash;
            onNavigate?.(destination.id);
          }
        } else if (/^https?:\/\//i.test(href)) {
          // Keep the preview on the site when following an external link.
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
        }
      }, true);
      // Google cannot be displayed inside an iframe. Results open outside Preview.
      doc.querySelectorAll<HTMLFormElement>('.sb-search-form').forEach(form => { form.target = '_blank'; });
    }} />;
}
