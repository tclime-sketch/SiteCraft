import { previewDocuments } from './previewDocument';
import type { SitePage } from '../store/editorStore';

export function printSite(pages: SitePage[], pageId: string) {
  const documents = previewDocuments(pages, false);
  const current = documents.find(p => p.id === pageId) || documents[0];
  if (!current) return;
  const frame = document.createElement('iframe');
  frame.title = 'Print site';
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1200px;height:900px;border:0;';
  // Printing needs the site's layout but must not run games or autoplay audio.
  frame.srcdoc = current.html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  frame.onload = () => {
    const win = frame.contentWindow;
    if (!win) { frame.remove(); return; }
    win.addEventListener('afterprint', () => frame.remove(), { once: true });
    win.print();
  };
  document.body.appendChild(frame);
}
