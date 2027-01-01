import type { AnyBlock } from '../types/blocks';
import { defaultDesign, safeTokens, type DesignSystem } from './designTokens';
import { defaultSeo, type SiteSeo } from './seo';
import { normalizeDirection, type ArtDirection } from './siteArtDirection';

export type ComponentMaster = { id: string; name: string; blocks: AnyBlock[] };
export type ProjectMeta = { components: ComponentMaster[]; design: DesignSystem; snapshotId?: string; seo: SiteSeo; artDirection?: ArtDirection };
export function defaultMeta(): ProjectMeta { return { components: [], design: defaultDesign(), seo: defaultSeo() }; }
export function normalizeMeta(input: any): ProjectMeta {
  const design = { ...defaultDesign(), ...input?.design };
  design.active = design.active === 'dark' ? 'dark' : 'light';
  design.enabled = design.enabled === true;
  design.light = safeTokens(design.light); design.dark = safeTokens(design.dark);
  return { ...defaultMeta(), ...input, artDirection:normalizeDirection(input?.artDirection), seo: { ...defaultSeo(), ...input?.seo }, design, components: Array.isArray(input?.components) ? input.components : [] };
}
export function projectSignature(pages: unknown, meta: ProjectMeta): string {
  return JSON.stringify({ pages, meta });
}
