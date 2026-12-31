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
  const luminance = (hex: string) => {
    let value=hex.slice(1);if(value.length===3||value.length===4)value=value.split('').map(c=>c+c).join('');
    const rgb=[0,2,4].map(i=>parseInt(value.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
  };
  const l=luminance(t.primary), dark=luminance('#111827');
  const onPrimary=(l+.05)/(dark+.05)>=1.05/(l+.05)?'#111827':'#ffffff';
  return { ...Object.fromEntries(Object.entries(t).map(([key, value]) => [`--sc-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}`, typeof value === 'number' ? value + 'px' : value])), '--sc-on-primary':onPrimary };
}
export function tokenCss(design?: DesignSystem) {
  if (!design?.enabled) return '';
  const declaration = (tokens: Tokens) => Object.entries(tokenVariables(tokens)).map(([k, v]) => `${k}:${v}`).join(';');
  return (design.both ? ['light', 'dark'] as const : [design.active]).map(mode => `html[data-theme="${mode}"]{${declaration(design[mode])}}`).join('') + tokenRules;
}
export const tokenRules = `
.sc-token-theme.sb-page,.sc-token-theme .sb-canvas{background-color:var(--sc-background)!important;color:var(--sc-text)}
.sc-token-theme .sb-canvas{max-width:var(--sc-max-width);margin-inline:auto}
.sc-token-theme .sc-widget-root{--sw-font:var(--sc-font);--sw-ink:var(--sc-text)!important;--sw-paper:var(--sc-surface)!important;--sw-accent:var(--sc-primary)!important;--sw-on-accent:var(--sc-on-primary)!important;font-family:var(--sc-font)}
.sc-token-theme :is(.sw-button:not(.secondary),.sb-button,.sb-contact-btn,.sb-gen-btn,.rich-button,.sb-hero-btn,.sb-card-button,.sb-cta-btn,.sb-pricing-btn){background:var(--sc-primary)!important;color:var(--sc-on-primary)!important}
.sc-token-theme :is(.sb-split-title,.sb-split-p,.sb-card-title,.sb-card-text,.sb-callout-title,.sb-callout-text,.sb-timeline-title,.sb-timeline-text,.sb-faq-q,.sb-faq-a){color:var(--sc-text)!important}
.sc-token-theme :is(.sb-faq-item,.sb-timeline-body){background-color:var(--sc-surface)}
.sc-token-theme h1,.sc-token-theme h2,.sc-token-theme h3{font-family:var(--sc-heading-font)}
.sc-token-theme .widget-skin{box-shadow:var(--sc-shadow);padding:var(--sc-spacing);border-radius:var(--sc-radius)}
`;
export function overrideVariables(block: AnyBlock): Record<string, string> {
  const all = tokenVariables(safeTokens(block.tokenOverrides));
  return { ...Object.fromEntries(Object.keys(block.tokenOverrides || {}).filter(key => key in lightTokens).map(key => {
    const name = `--sc-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}`;
    return [name, all[name]];
  })), ...(block.tokenOverrides?.primary ? {'--sc-on-primary':all['--sc-on-primary']} : {}) };
}
export function themedBlock(block: AnyBlock, design?: DesignSystem): AnyBlock {
  if (!design?.enabled) return block;
  const props: any = { ...block.props };
  props.bgColor = 'var(--sc-surface)'; props.textColor = 'var(--sc-text)'; props.accentColor = 'var(--sc-primary)';
  if ('color' in props) props.color = 'var(--sc-text)';
  return { ...block, props, appearance: { ...block.appearance } };
}
