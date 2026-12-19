import type { CSSProperties } from 'react';
import type { WidgetAppearance } from '../types/blocks';

export const LAYOUTS = [
  { id: 'free', label: 'Free layout', icon: '✥', columns: 1, description: 'Place widgets anywhere' },
  { id: 'stack', label: 'Single column', icon: '☰', columns: 1, description: 'Full-width vertical sections' },
  { id: 'grid2', label: 'Two columns', icon: '▥', columns: 2, description: 'Two equal cards per row' },
  { id: 'grid3', label: 'Three columns', icon: '▦', columns: 3, description: 'Three equal cards per row' },
  { id: 'feature', label: 'Hero + cards', icon: '▣', columns: 2, description: 'Wide hero, then paired cards' },
] as const;
export type PageLayout = typeof LAYOUTS[number]['id'];
export function pageLayout(value?: string): PageLayout {
  return LAYOUTS.find(layout => layout.id === value)?.id || 'free';
}
export function layoutColumns(value?: string) {
  return LAYOUTS.find(layout => layout.id === value)?.columns || 1;
}
export const clampDesign = (value: unknown, min: number, max: number, fallback: number) =>
  Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;

export function pageMinimumHeight(blocks: {y?: number}[]) {
  return Math.max(700, blocks.reduce((max, block) => Math.max(max, (block.y || 0) + 260), 520) + 80);
}

export function appearanceStyle(appearance?: WidgetAppearance): CSSProperties {
  if (!appearance) return {};
  const shadows = { none: 'none', soft: '0 6px 24px #0f172a14', lifted: '0 18px 45px #0f172a30', glow: '0 0 32px #6366f155' };
  const color = (value?: string) => value && /^#[\da-f]{3,8}$/i.test(value) ? value : undefined;
  return {
    ...(appearance.padding !== undefined ? { padding: clampDesign(appearance.padding, 0, 100, 0) } : {}),
    ...(appearance.radius !== undefined ? { borderRadius: clampDesign(appearance.radius, 0, 80, 0) } : {}),
    ...(appearance.opacity !== undefined ? { opacity: clampDesign(appearance.opacity, 10, 100, 100) / 100 } : {}),
    ...(appearance.borderWidth !== undefined ? { border: `${clampDesign(appearance.borderWidth, 0, 12, 0)}px solid ${color(appearance.borderColor) || '#cbd5e1'}` } : {}),
    ...(color(appearance.background) ? { background: color(appearance.background), '--skin-background': color(appearance.background) } : {}),
    ...(appearance.shadow && shadows[appearance.shadow] ? { boxShadow: shadows[appearance.shadow] } : {}),
  };
}
export function appearanceCss(appearance?: WidgetAppearance): string {
  return Object.entries(appearanceStyle(appearance)).map(([key, value]) => {
    const name = key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    const unit = typeof value === 'number' && key !== 'opacity' ? 'px' : '';
    return `${name}:${value}${unit};`;
  }).join('');
}
