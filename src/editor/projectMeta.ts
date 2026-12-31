import type { AnyBlock } from '../types/blocks';
import { defaultDesign, type DesignSystem } from './designTokens';

export type ComponentMaster = { id: string; name: string; blocks: AnyBlock[] };
export type ProjectMeta = { components: ComponentMaster[]; design: DesignSystem; snapshotId?: string };
export function defaultMeta(): ProjectMeta { return { components: [], design: defaultDesign() }; }
export function normalizeMeta(input: any): ProjectMeta {
  return { ...defaultMeta(), ...input, design: { ...defaultDesign(), ...input?.design }, components: Array.isArray(input?.components) ? input.components : [] };
}
export function projectSignature(pages: unknown, meta: ProjectMeta): string {
  return JSON.stringify({ pages, meta });
}
