export type SiteSeo = { title: string; description: string; language: string; publicUrl: string; faviconFileName: string; faviconSrc: string; ogImageFileName: string; ogImageSrc: string };
export const defaultSeo = (): SiteSeo => ({ title: '', description: '', language: 'en', publicUrl: '', faviconFileName: '', faviconSrc: '', ogImageFileName: '', ogImageSrc: '' });
const escape = (v: string) => v.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function siteBase(seo?: SiteSeo) {
  try { const url = new URL(seo?.publicUrl || ''); return /^https?:$/.test(url.protocol) ? url.href.replace(/\/?$/, '/') : ''; } catch { return ''; }
}
export function pageSeo(page: { name: string; page: any; blocks?: {props:any}[] }, filename: string, index: number, seo?: SiteSeo) {
  const title = page.page?.seoTitle || (index === 0 ? seo?.title || page.name : page.name + (seo?.title ? ` | ${seo.title}` : ''));
  const generated = (page.blocks || []).flatMap(block=>[block.props?.title,block.props?.text,block.props?.subtitle]).filter(value=>typeof value==='string'&&value.trim()).join(' ').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').slice(0,160);
  const description = page.page?.seoDescription || seo?.description || generated || page.name;
  const base = siteBase(seo);
  const image = seo?.ogImageFileName ? 'assets/' + encodeURIComponent(seo.ogImageFileName) : /^https?:\/\//.test(seo?.ogImageSrc || '') ? seo!.ogImageSrc : '';
  const imageUrl = image && base ? new URL(image, base).href : image;
  const icon = seo?.faviconFileName ? 'assets/' + encodeURIComponent(seo.faviconFileName) : /^https?:\/\//.test(seo?.faviconSrc || '') ? seo!.faviconSrc : '';
  return {
    title: escape(String(title)),
    language: /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(seo?.language || '') ? seo!.language : 'en',
    tags: `<meta name="description" content="${escape(String(description))}"><meta property="og:title" content="${escape(String(title))}"><meta property="og:description" content="${escape(String(description))}"><meta property="og:type" content="website">${imageUrl ? `<meta property="og:image" content="${escape(imageUrl)}">` : ''}${icon ? `<link rel="icon" href="${escape(icon)}">` : ''}${base ? `<link rel="canonical" href="${escape(new URL(filename,base).href)}">` : ''}`,
  };
}
export function seoFiles(filenames: string[], seo?: SiteSeo) {
  const base = siteBase(seo);
  return [
    { fileName: 'sitemap.xml', content: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${base ? filenames.map(name=>`<url><loc>${escape(new URL(name,base).href)}</loc></url>`).join('') : '<!-- Configure the public site URL in SiteCraft to populate this sitemap. -->'}</urlset>` },
    { fileName: 'robots.txt', content: `User-agent: *\nAllow: /\n${base ? `Sitemap: ${new URL('sitemap.xml',base).href}\n` : '# Set your public site URL in SiteCraft to add a sitemap URL.\n'}` },
  ];
}
