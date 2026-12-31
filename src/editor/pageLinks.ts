import type { AnyBlock } from '../types/blocks';

type Page = { id: string; name: string };
export function navigationBlock(block: AnyBlock, pages: Page[]): AnyBlock {
  if (block.type !== 'navLinks' || !(block.props as any).autoPages) return block;
  return { ...block, props: { ...block.props, items: pages.map(page => ({ label: page.name, url: `page:${page.id}` })) } } as AnyBlock;
}

export function brokenPageLinks(value: unknown, pages: Page[]): string[] {
  const found = new Set<string>();
  const visit = (item: unknown) => {
    if (typeof item === 'string') {
      for (const match of item.matchAll(/\bpage:([a-zA-Z0-9_-]+)/g)) {
        const id = match[1];
        if (!pages.some(page => page.id === id)) found.add(id);
      }
    } else if (Array.isArray(item)) item.forEach(visit);
    else if (item && typeof item === 'object') {
      if ((item as any).type === 'navLinks' && (item as any).props?.autoPages) return;
      Object.values(item).forEach(visit);
    }
  };
  visit(value);
  return [...found];
}
