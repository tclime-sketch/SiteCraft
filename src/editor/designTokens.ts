import type { AnyBlock } from '../types/blocks';
export type Tokens = {
  primary: string; secondary: string; background: string; surface: string; text: string;
  font: string; headingFont: string; radius: number; spacing: number; shadow: string; maxWidth: number;
};
export type DesignSystem = { enabled: boolean; active: 'light' | 'dark'; both: boolean; light: Tokens; dark: Tokens };
export const lightTokens: Tokens = { primary: '#5263a3', secondary: '#0f766e', background: '#ffffff', surface: '#f1f5f9', text: '#1f2937', font: 'system-ui, sans-serif', headingFont: 'system-ui, sans-serif', radius: 12, spacing: 20, shadow: '0 8px 24px #0f172a18', maxWidth: 1200 };
export const darkTokens: Tokens = { ...lightTokens, primary: '#a5b4fc', secondary: '#5eead4', background: '#111827', surface: '#1f2937', text: '#f8fafc', shadow: '0 8px 24px #00000055' };
export function defaultDesign(): DesignSystem { return { enabled: false, active: 'light', both: true, light: { ...lightTokens }, dark: { ...darkTokens } }; }
export function safeTokens(input: Partial<Tokens> = {}): Tokens {
  const result = { ...lightTokens, ...input };
  for (const key of ['primary', 'secondary', 'background', 'surface', 'text'] as const) if (!/^#[a-f\d]{3,8}$/i.test(result[key])) result[key] = lightTokens[key];
  for (const key of ['font', 'headingFont', 'shadow'] as const) if (typeof result[key] !== 'string' || /[;{}<>\\]/.test(result[key]) || result[key].length > 160) result[key] = lightTokens[key];
  result.radius = Math.max(0, Math.min(100, Number(result.radius) || 0));
  result.spacing = Math.max(0, Math.min(100, Number(result.spacing) || 0));
  result.maxWidth = Math.max(320, Math.min(2400, Number(result.maxWidth) || 1200));
  return result;
}
export function tokenVariables(tokens: Tokens): Record<string, string> {
  const t = safeTokens(tokens);
  return Object.fromEntries(Object.entries(t).map(([key, value]) => [`--sc-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}`, typeof value === 'number' ? value + 'px' : value]));
}
export function tokenCss(design?: DesignSystem) {
  if (!design?.enabled) return '';
  const declaration = (tokens: Tokens) => Object.entries(tokenVariables(tokens)).map(([k, v]) => `${k}:${v}`).join(';');
  return (design.both ? ['light', 'dark'] as const : [design.active]).map(mode => `html[data-theme="${mode}"]{${declaration(design[mode])}}`).join('') + tokenRules;
}
export const tokenRules = `
.sc-token-theme.sb-page,.sc-token-theme .sb-canvas{background-color:var(--sc-background)!important;color:var(--sc-text)}
.sc-token-theme .sb-canvas{max-width:var(--sc-max-width);margin-inline:auto}
.sc-token-theme .sc-widget-root{--sw-font:var(--sc-font);--sw-ink:var(--sc-text)!important;--sw-paper:var(--sc-surface)!important;--sw-accent:var(--sc-primary)!important;font-family:var(--sc-font)}
.sc-token-theme h1,.sc-token-theme h2,.sc-token-theme h3{font-family:var(--sc-heading-font)}
.sc-token-theme .widget-skin{box-shadow:var(--sc-shadow);padding:var(--sc-spacing);border-radius:var(--sc-radius)}
`;
export function overrideVariables(block: AnyBlock): Record<string, string> {
  const all = tokenVariables(safeTokens(block.tokenOverrides));
  return Object.fromEntries(Object.keys(block.tokenOverrides || {}).filter(key => key in lightTokens).map(key => {
    const name = `--sc-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}`;
    return [name, all[name]];
  }));
}
export function themedBlock(block: AnyBlock, design?: DesignSystem): AnyBlock {
  if (!design?.enabled) return block;
  const props: any = { ...block.props };
  props.bgColor = 'var(--sc-surface)'; props.textColor = 'var(--sc-text)'; props.accentColor = 'var(--sc-primary)';
  if ('color' in props) props.color = 'var(--sc-text)';
  return { ...block, props, appearance: { ...block.appearance } };
}
