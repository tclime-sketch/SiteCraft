import type { SitePage } from '../store/editorStore';

export function externalDependencies(pages: SitePage[]): string[] {
  const messages = new Set<string>();
  const inspect = (value: any, key = '') => {
    if (typeof value === 'string' && /(?:https?:)?\/\//i.test(value) && (/src|image|font|embed|video|audio|poster|texture/i.test(key) || /@import|<iframe|fonts\.googleapis\.com|fonts\.gstatic\.com|<link\b/i.test(value))) messages.add('Remote media, embedded frames or fonts require internet access.');
    else if (Array.isArray(value)) value.forEach(item => inspect(item, key));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => inspect(v, k));
  };
  pages.forEach(page => {
    inspect(page.page);
    page.blocks.forEach(block => {
      if (/youtube|tiktok|embed|map|spotify|vimeo|soundcloud/i.test(block.type)) messages.add(`${block.type} uses an external service.`);
      inspect(block.props);
      if (JSON.stringify(block.props).includes('<iframe')) messages.add('An embedded frame may require internet access.');
    });
  });
  return [...messages];
}
