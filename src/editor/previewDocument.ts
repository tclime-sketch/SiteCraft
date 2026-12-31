import { serializeSite } from './serialize';
import type { SitePage } from '../store/editorStore';
import type { ProjectMeta } from './projectMeta';

export function previewDocuments(pages: SitePage[], recordVisits = true, meta?: ProjectMeta) {
  const site = serializeSite(pages, meta);
  return site.pages.map((page, index) => ({
    id: pages[index].id,
    fileName: page.fileName,
    html: (recordVisits ? page.html : page.html
      .replace(/<html\b([^>]*)>/, '<html$1 data-live-preview="true">')
      .replace(/<(?:video|audio)\b[^>]*>/gi, tag => tag.replace(/\sautoplay(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?(?=[\s>])/gi,'')))
      .replace('<link rel="stylesheet" href="styles.css">', () => `<style>${site.css.replace(/<\/style/gi, '<\\/style')}</style>`)
      .replace(/(["'])assets\//g, '$1asset:///')
      .replace(/(<script type="application\/json" id="sb-site-config">)([\s\S]*?)(<\/script>)/, (_, start, json, end) => {
        const config = JSON.parse(json);
        config.site = 'preview:' + config.site;
        config.recordVisits = recordVisits;
        return start + JSON.stringify(config).replace(/</g, '\\u003c') + end;
      }),
  }));
}
