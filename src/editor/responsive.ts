import type { AnyBlock } from '../types/blocks';
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export type ResponsiveOverride = { x?: number; y?: number; width?: number; visible?: boolean; fontScale?: number; columns?: number };
export function responsiveBlock(block: AnyBlock, breakpoint: Breakpoint): AnyBlock {
  const o = breakpoint === 'desktop' ? undefined : block.responsive?.[breakpoint];
  return o ? { ...block, x: o.x ?? block.x, y: o.y ?? block.y, width: o.width ?? block.width } : block;
}
export function geometryPatch(block: AnyBlock, patch: { x?: number; y?: number; width?: number }, breakpoint: Breakpoint): AnyBlock {
  return breakpoint === 'desktop' ? { ...block, ...patch } : { ...block, responsive: { ...block.responsive, [breakpoint]: { ...block.responsive?.[breakpoint], ...patch } } };
}
export function responsiveCss(pages: { blocks: AnyBlock[]; page?: { layout?: string } }[], editing?: Breakpoint, showHidden = false) {
  const rules = (mode: 'mobile' | 'tablet') => pages.flatMap(p => p.blocks.map(block=>({block,free:!p.page?.layout||p.page.layout==='free'}))).map(({block,free}) => {
    const o = block.responsive?.[mode] || {};
    const visible = o.visible ?? block.visibility?.[mode];
    if (!Object.keys(o).length && visible === undefined) return '';
    const id = block.id.replace(/[^a-zA-Z0-9_-]/g, c => '\\' + c.codePointAt(0)!.toString(16) + ' ');
    const selector = `${editing ? '#canvas-surface' : '.sb-layout'}[data-layout] > ${editing ? '.block-wrapper' : '.sb-placed'}[data-block-id="${id}"]`;
    const number = (v: any, low: number, high: number) => Math.max(low, Math.min(high, Number(v) || 0));
    const styles = [
      free && o.x !== undefined ? `left:${number(o.x,0,10000)}px!important` : '',
      free && o.y !== undefined ? `top:${number(o.y,0,10000)}px!important` : '',
      o.width !== undefined ? `width:${number(o.width,120,10000)}px!important;max-width:100%` : '',
      visible !== undefined ? visible ? 'display:block!important' : showHidden ? 'opacity:.35!important' : 'display:none!important' : '',
      o.fontScale !== undefined ? `--sc-font-scale:${number(o.fontScale,.5,3)};font-size:calc(16px * var(--sc-font-scale))` : '',
    ].filter(Boolean).join(';');
    return `${selector}{${styles}}${o.columns !== undefined ? `${selector} :is([class*="grid"],.sb-gallery,.sb-feature-grid,.sw-items){grid-template-columns:repeat(${Math.round(number(o.columns,1,6))},minmax(0,1fr))!important}` : ''}`;
  }).join('\n');
  if (editing) return editing === 'desktop' ? '' : rules(editing);
  return `@media(max-width:560px){${rules('mobile')}}@media(min-width:561px) and (max-width:1024px){${rules('tablet')}}`;
}
export function scalableFonts(css: string) {
  return css.replace(/font-size:\s*([^;}]+)/g, (whole, value) => {
    if (value.includes('--sc-font-scale')) return whole;
    return 'font-size:' + value.replace(/(-?(?:\d+(?:\.\d+)?|\.\d+))px\b/g, 'calc($1px * var(--sc-font-scale,1))');
  });
}
