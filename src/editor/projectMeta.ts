import type { AnyBlock } from '../types/blocks';

export type ComponentMaster = { id: string; name: string; blocks: AnyBlock[] };
export type ProjectMeta = { components: ComponentMaster[] };
export function defaultMeta(): ProjectMeta { return { components: [] }; }
export function normalizeMeta(input: any): ProjectMeta {
  return { ...defaultMeta(), ...input, components: Array.isArray(input?.components) ? input.components : [] };
}
export function projectSignature(pages: unknown, meta: ProjectMeta): string {
  return JSON.stringify({ pages, meta });
}
