import * as fs from 'node:fs';
import * as path from 'node:path';
import type { ExportPayload } from './ipc/export';
import { compressImage } from './exportPolish';
const mime = (name: string) => ({
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.webp':'image/webp','.avif':'image/avif','.ico':'image/x-icon',
  '.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.m4a':'audio/mp4','.mp4':'video/mp4','.webm':'video/webm','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.pdf':'application/pdf','.txt':'text/plain',
} as Record<string,string>)[path.extname(name).toLowerCase()] || 'application/octet-stream';

export function singleHtml(payload: ExportPayload, assetsDir: string) {
  if (payload.pages?.length !== 1) throw new Error('Single-file HTML requires exactly one selected page.');
  let html = payload.pages[0].html.replace('<link rel="stylesheet" href="styles.css">', () => `<style>${payload.css.replace(/<\/style/gi,'<\\/style')}</style>`);
  for (const asset of [...payload.assets].sort((a,b)=>b.fileName.length-a.fileName.length)) {
    const name = path.basename(asset.fileName), file = path.join(assetsDir,name);
    if (!fs.existsSync(file)) throw new Error(`Missing asset: ${name}`);
    const raw=fs.readFileSync(file), bytes=payload.options?.compressImages?compressImage(raw,name):raw;
    const data = `data:${mime(name)};base64,${bytes.toString('base64')}`;
    for (const reference of new Set([`assets/${encodeURIComponent(name)}`, `assets/${name}`])) html = html.split(reference).join(data);
  }
  return html;
}

export function withPublishFiles(payload: ExportPayload): ExportPayload {
  const pages = payload.pages || [];
  const files = [...(payload.files || []).filter(file=>file.fileName!=='README.md')];
  const pwa = payload.options?.pwa;
  const guide = `# Published with SiteCraft\n\n## Hosting\nUpload the contents of this folder/ZIP to a static host (GitHub Pages, Netlify, Cloudflare Pages, or your web server). Keep filenames and the assets/ directory intact. No Node.js or SiteCraft runtime is required.\n\nThe first selected page is ${pages[0]?.fileName || 'index.html'}. Include your homepage in the export to get index.html. Configure the public site URL in SiteCraft for a populated sitemap and canonical URLs.\n\n## Editing and backup\nKeep project.json and assets/ to import the editable project into SiteCraft. The exported site works without project.json; remove it from the public host if you do not want to publish editable source metadata. Custom Code stays inside a sandboxed iframe.\n\n## Forms and external services\nConfigure an HTTPS form endpoint with CORS support, or a mailto fallback before publishing. Mailto opens a draft rather than sending automatically. External embeds/media still need internet access.\n\n## Offline/PWA-lite\n${pwa ? 'Serve over HTTPS (or localhost). Open the site once online and wait for the service worker to install; subsequent visits can use cached local pages and assets. External services are not cached. This is offline viewing, not a guarantee of full installability. Re-exporting replaces this site scope’s old cache. Browser file:// previews cannot register a service worker.' : 'PWA-lite was not enabled. You can enable it in the SiteCraft export menu.'}\n`;
  files.push({fileName:'README.md',content:guide});
  if (!pwa) return {...payload,files};
  const design = payload.project?.meta?.design, seo = payload.project?.meta?.seo;
  const theme = design?.[design?.active] || {};
  const manifest = { name: String(seo?.title || 'SiteCraft site'), short_name: String(seo?.title || 'SiteCraft').slice(0,30), start_url:'./'+(pages[0]?.fileName||'index.html'), display:'standalone', background_color:theme.background||'#ffffff', theme_color:theme.primary||'#5263a3' };
  const precache = [...pages.map(p=>p.fileName),'styles.css','manifest.webmanifest','register-sw.js',...payload.assets.map(a=>'assets/'+encodeURIComponent(path.basename(a.fileName)))];
  const revision = Date.now().toString(36);
  const worker = `const P='sitecraft:'+self.registration.scope+':',C=P+${JSON.stringify(revision)},F=${JSON.stringify(precache)};self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new URL(f,self.registration.scope).href))).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'&&new URL(e.request.url).pathname===new URL(self.registration.scope).pathname?caches.match(new URL(F[0],self.registration.scope).href):null)).then(r=>r||new Response('Offline: this resource is not cached.',{status:503}))));});`;
  files.push({fileName:'manifest.webmanifest',content:JSON.stringify(manifest)},{fileName:'sw.js',content:worker},{fileName:'register-sw.js',content:`if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Offline support unavailable',e)));}`});
  return {...payload,files,pages:pages.map(page=>({...page,html:page.html.replace('</head>','<link rel="manifest" href="manifest.webmanifest"><script defer src="register-sw.js"></script></head>')}))};
}
