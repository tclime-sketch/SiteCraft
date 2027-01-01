import type { AnyBlock, ButtonProps, CommonWidgetProps, HeadingProps, ImageProps, TextProps, VideoProps, DividerProps, SpacerProps, RevealContent } from '../types/blocks';
import { sanitizeUrl } from './linkUrl';
import { getCatalogWidget } from './widgetCatalog';
import { widgetEmbedUrl, widgetMediaUrl } from './widgetMedia';
import { isDarkColor } from './colorContrast';
import genericWidgetCss from '../styles/genericWidgets.css?raw';
import widgetEffectsCss from '../styles/widgetEffects.css?raw';
import siteWidgetsScript from './siteWidgets.js?raw';
import { RICH_WIDGETS, renderRichWidget } from './richWidgets';
import { initRichWidgets } from './richWidgetRuntime';
import richWidgetCss from '../styles/richWidgets.css?raw';
import widgetDesignCss from '../styles/widgetDesign.css?raw';
import { appearanceCss, pageLayout, clampDesign, layoutColumns, pageMinimumHeight } from './widgetDesign';
import { initHabitationRun } from './habitationRun';
import { initAuroraPortal } from './auroraPortal';
import { initSurpriseWidgets, SURPRISE_WIDGETS } from './surpriseWidgets';
import surpriseWidgetCss from '../styles/surpriseWidgets.css?raw';
import interactiveCss from '../styles/interactiveWidgets.css?raw';
import {INTERACTIVE, initInteractive} from './interactiveWidgets';
import widgetFoundationCss from '../styles/widgetFoundation.css?raw';
import widgetIdentityCss from '../styles/widgetIdentities.css?raw';
import { hasWidgetDesign, foundationCss } from './widgetFoundation';
import { renderDesignedWidget } from './designedWidgets';
import { initWidgetFoundation } from './widgetFoundationRuntime';
import { initPageExtent } from './pageExtent';
import { navigationBlock } from './pageLinks';
import { tokenCss, overrideVariables, themedBlock } from './designTokens';
import type { ProjectMeta } from './projectMeta';
import { customCodeDocument } from './customCode';
import { renderBuiltForm, initBuiltForms } from './forms';
import { normalizedTimeline, initTimelines } from './timeline';
import { responsiveCss, scalableFonts } from './responsive';
import { pageSeo, seoFiles } from './seo';
import { siteArtCss, artAttributes } from './siteArtDirection';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

// Convert [label](url) to clickable links, escaping everything else.
function renderTextWithLinks(text: string): string {
  const source = text || '';
  let out = '';
  let i = 0;
  while (i < source.length) {
    if (source[i] === '[') {
      const closeBracket = source.indexOf(']', i + 1);
      const openParen = closeBracket >= 0 ? source[closeBracket + 1] === '(' : false;
      const closeParen = openParen ? source.indexOf(')', closeBracket + 2) : -1;
      if (closeBracket >= 0 && openParen && closeParen >= 0) {
        const label = source.slice(i + 1, closeBracket);
        const url = source.slice(closeBracket + 2, closeParen);
        out += `<a class="sb-link" href="${escapeAttr(sanitizeUrl(url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
        i = closeParen + 1;
        continue;
      }
    }
    // normal char
    const ch = source[i];
    if (ch === '\n') {
      out += '<br>';
    } else {
      out += escapeHtml(ch);
    }
    i += 1;
  }
  return out;
}

function assetSrc(src: string, fileName: string): string {
  const name = fileName || src.replace(/^asset:\/\//, '').replace(/^\/+/, '');
  if (!name) return '';
  return `assets/${name}`;
}

function isAssetSrc(src?: string | null): boolean {
  return typeof src === 'string' && src.startsWith('asset://');
}

function normalizeEmbedUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    if ((u.hostname.includes('youtube.com') || u.hostname.includes('youtube-nocookie.com')) && u.pathname === '/watch') {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
    }
    if (u.hostname.includes('vimeo.com')) {
      const parts = u.pathname.split('/').filter(Boolean);
      const id = parts[parts.length - 1];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

function renderHeading(props: HeadingProps): string {
  const tag = `h${props.level || 1}`;
  const style = `text-align:${props.align};color:${escapeAttr(props.color || '#1f2937')};`;
  return `<${tag} class="sb-heading sb-${tag}" style="${style}">${renderTextWithLinks(props.text || '')}</${tag}>`;
}

function renderText(props: TextProps): string {
  const style = `text-align:${props.align};color:${escapeAttr(props.color || '#374151')};font-size:${Number(props.fontSize) || 16}px;`;
  return `<p class="sb-text" style="${style}">${renderTextWithLinks(props.text || '')}</p>`;
}

function renderImage(props: ImageProps): string {
  const src = props.fileName || isAssetSrc(props.src) ? assetSrc(props.src, props.fileName) : props.src;
  const width = Math.min(100, Math.max(10, Number(props.width) || 80));
  const align = props.align || 'center';
  const alignMap: Record<string, string> = { left: 'flex-start', center: 'center', right: 'flex-end' };
  const justify = alignMap[align] || 'center';
  if (!src) {
    return `<div class="sb-image-placeholder">Image (no file selected)</div>`;
  }
  return `<div class="sb-image-wrap" style="justify-content:${justify};"><img class="sb-image" src="${escapeAttr(src)}" alt="${escapeAttr(props.alt || '')}" style="width:${width}%;"></div>`;
}

function renderVideo(props: VideoProps): string {
  if (props.kind === 'embed') {
    const url = normalizeEmbedUrl(props.src || '');
    if (!url) return `<div class="sb-video-placeholder">Video (no URL)</div>`;
    return `<div class="sb-video-embed"><iframe src="${escapeAttr(url)}" title="${escapeAttr(props.title || 'Video')}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  }
  const src = props.fileName || isAssetSrc(props.src) ? assetSrc(props.src, props.fileName) : props.src;
  if (!src) return `<div class="sb-video-placeholder">Video (no file selected)</div>`;
  return `<div class="sb-video-wrap"><video class="sb-video" controls src="${escapeAttr(src)}"></video></div>`;
}

function renderDivider(props: DividerProps): string {
  const color = escapeAttr(props.color || '#d1d5db');
  const thickness = Math.max(1, Number(props.thickness) || 2);
  return `<hr class="sb-divider" style="border:none;border-top:${thickness}px solid ${color};">`;
}

function renderSpacer(props: SpacerProps): string {
  const height = Math.max(8, Number(props.height) || 40);
  return `<div class="sb-spacer" style="height:${height}px;"></div>`;
}

function renderRevealContent(reveal: RevealContent, revealId: string): string {
  let inner = '';
  switch (reveal.type) {
    case 'heading':
      inner = renderHeading(reveal.props as unknown as HeadingProps);
      break;
    case 'text':
      inner = renderText(reveal.props as unknown as TextProps);
      break;
    case 'image':
      inner = renderImage(reveal.props as unknown as ImageProps);
      break;
    case 'video':
      inner = renderVideo(reveal.props as unknown as VideoProps);
      break;
    case 'spacer':
      inner = renderSpacer(reveal.props as unknown as SpacerProps);
      break;
    default:
      inner = '';
  }
  return `<div id="${escapeAttr(revealId)}" class="sb-reveal" hidden>${inner}</div>`;
}

function renderButton(props: ButtonProps, blockId: string): string {
  const align = props.align || 'left';
  const alignMap: Record<string, string> = { left: 'flex-start', center: 'center', right: 'flex-end' };
  const justify = alignMap[align] || 'flex-start';
  const bg = escapeAttr(props.bgColor || '#2563eb');
  const color = escapeAttr(props.textColor || '#ffffff');
  const label = escapeHtml(props.label || 'Button');
  const style = `background:${bg};color:${color};`;
  const anim = props.clickAnimation && props.clickAnimation !== 'none' ? ` data-sb-anim="${escapeAttr(props.clickAnimation)}"` : '';

  if (props.action === 'reveal' && props.reveal) {
    const revealId = `reveal-${blockId}`;
    return `<div class="sb-button-block"><div class="sb-button-row" style="justify-content:${justify};"><button class="sb-button" type="button" style="${style}" data-sb-toggle="${escapeAttr(revealId)}"${anim}>${label}</button></div>${renderRevealContent(props.reveal, revealId)}</div>`;
  }

  const url = escapeAttr(sanitizeUrl(props.url || '#'));
  return `<div class="sb-button-block"><div class="sb-button-row" style="justify-content:${justify};"><a class="sb-button" style="${style}" href="${url}" target="_blank" rel="noopener noreferrer"${anim}>${label}</a></div></div>`;
}

function renderAnimatedText(props: any): string {
  const anim = escapeAttr(props.animation || 'fade');
  const style = `text-align:${escapeAttr(props.align||'left')};color:${escapeAttr(props.color||'#2563eb')};font-size:${Number(props.fontSize)||32}px;`;
  return `<div class="sb-animtext sb-animtext-${anim}" style="${style}">${renderTextWithLinks(props.text||'')}</div>`;
}
function renderList(props: any): string {
  const tag = props.ordered ? 'ol' : 'ul';
  const items = String(props.items||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  const lis = items.map((it:string)=>`<li>${escapeHtml(it)}</li>`).join('');
  return `<${tag} class="sb-list" style="color:${escapeAttr(props.color||'#374151')};font-size:${Number(props.fontSize)||16}px;">${lis || '<li></li>'}</${tag}>`;
}
function renderQuote(props: any): string {
  const author = props.author ? `<footer class="sb-quote-author">— ${escapeHtml(String(props.author))}</footer>` : '';
  return `<blockquote class="sb-quote" style="color:${escapeAttr(props.color||'#374151')};"><p class="sb-quote-text">“${renderTextWithLinks(String(props.text||''))}”</p>${author}</blockquote>`;
}
function renderLink(props: any): string {
  const alignMap: Record<string,string> = {left:'flex-start',center:'center',right:'flex-end'};
  const justify = alignMap[props.align] || 'flex-start';
  return `<div class="sb-link-row" style="justify-content:${justify};"><a class="sb-link-block" href="${escapeAttr(sanitizeUrl(props.url||'#'))}" target="_blank" rel="noopener noreferrer" style="color:${escapeAttr(props.color||'#2563eb')};font-size:${Number(props.fontSize)||18}px;">${escapeHtml(String(props.label||'Link'))}</a></div>`;
}
function renderBox(props: any): string {
  const title = props.title ? `<div class="sb-box-title">${renderTextWithLinks(String(props.title))}</div>` : '';
  return `<div class="sb-box" style="background:${escapeAttr(props.bgColor||'#eff6ff')};color:${escapeAttr(props.textColor||'#1e3a5f')};border:1px solid ${escapeAttr(props.borderColor||'#bfdbfe')};">${title}<div class="sb-box-text">${renderTextWithLinks(String(props.text||''))}</div></div>`;
}
function renderEmoji(props: any): string {
  const alignMap: Record<string,string> = {left:'flex-start',center:'center',right:'flex-end'};
  const justify = alignMap[props.align] || 'center';
  return `<div class="sb-emoji" style="justify-content:${justify};font-size:${Number(props.size)||64}px;">${escapeHtml(String(props.emoji||'😊'))}</div>`;
}
function renderAudio(props: any): string {
  const src = props.fileName || isAssetSrc(props.src) ? assetSrc(props.src, props.fileName) : props.src;
  if (!src) return `<div class="sb-video-placeholder">Audio (no file selected)</div>`;
  const title = props.title ? `<div class="sb-audio-title">${escapeHtml(String(props.title))}</div>` : '';
  return `<div class="sb-audio">${title}<audio controls src="${escapeAttr(src)}" style="width:100%;"></audio></div>`;
}
function renderEmbed(props: any): string {
  const code = String(props.code || '');
  const h = Math.max(40, Number(props.height)||160);
  return `<div class="sb-embed" style="min-height:${h}px;">${code}</div>`;
}
function renderMarquee(props: any): string {
  const duration = Math.max(3, 22 - Number(props.speed||10));
  return `<div class="sb-marquee"><div class="sb-marquee-inner" style="animation-duration:${duration}s;color:${escapeAttr(props.color||'#2563eb')};font-size:${Number(props.fontSize)||20}px;">${escapeHtml(String(props.text||''))}</div></div>`;
}
function renderCard(props: any): string {
  const imgSrc = props.imageFileName || isAssetSrc(props.imageSrc) ? assetSrc(props.imageSrc, props.imageFileName) : props.imageSrc;
  const img = imgSrc ? `<img class="sb-card-image" src="${escapeAttr(imgSrc)}" alt="">` : `<div class="sb-card-image-placeholder">Card image</div>`;
  const btn = props.buttonLabel ? `<a class="sb-card-button" href="${escapeAttr(sanitizeUrl(props.buttonUrl||'#'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(props.buttonLabel))}</a>` : '';
  return `<div class="sb-card" style="background:${escapeAttr(props.bgColor||'#ffffff')};">${img}<div class="sb-card-body"><div class="sb-card-title">${renderTextWithLinks(String(props.title||''))}</div><div class="sb-card-text">${renderTextWithLinks(String(props.text||''))}</div>${btn}</div></div>`;
}

function renderIconText(p:any): string {
  return `<div class="sb-icontext" style="text-align:${escapeAttr(p.align||'left')};color:${escapeAttr(p.color||'#1f2937')};"><div class="sb-icontext-icon">${escapeHtml(String(p.icon||'⭐'))}</div><div class="sb-icontext-title">${renderTextWithLinks(String(p.title||''))}</div><div class="sb-icontext-text">${renderTextWithLinks(String(p.text||''))}</div></div>`;
}
function renderImageCaption(p:any): string {
  const src = p.fileName || isAssetSrc(p.src) ? assetSrc(p.src, p.fileName) : p.src;
  const justify = ({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align] || 'center';
  const img = src ? `<img class="sb-image" src="${escapeAttr(src)}" alt="" style="width:${Math.min(100,Math.max(10,Number(p.width)||100))}%;">` : `<div class="sb-image-placeholder">Image (no file selected)</div>`;
  const cap = p.caption ? `<div class="sb-image-caption" style="text-align:${escapeAttr(p.align||'center')};">${escapeHtml(String(p.caption))}</div>` : '';
  return `<div class="sb-imagecaption" style="align-items:${justify};">${img}${cap}</div>`;
}
function renderGallery(p:any): string {
  const images = Array.isArray(p.images)?p.images:[];
  const cols = Math.max(1, Math.min(4, Number(p.columns)||3));
  const items = images.map((img:any)=>{
    const src = img.fileName || isAssetSrc(img.src) ? assetSrc(img.src, img.fileName) : img.src;
    return src ? `<div class="sb-gallery-item"><img src="${escapeAttr(src)}" alt="${escapeAttr(String(img.alt||''))}"></div>` : `<div class="sb-gallery-item sb-gallery-empty">Image</div>`;
  }).join('');
  return `<div class="sb-gallery" style="grid-template-columns:repeat(${cols},1fr);">${items}</div>`;
}
function renderFaq(p:any): string {
  const items = Array.isArray(p.items)?p.items:[];
  return `<div class="sb-faq">${items.map((it:any)=>`<details class="sb-faq-item"><summary class="sb-faq-q" style="color:${escapeAttr(p.color||'#1f2937')};">${escapeHtml(String(it.q||''))}</summary><div class="sb-faq-a">${escapeHtml(String(it.a||''))}</div></details>`).join('')}</div>`;
}
function renderSocialLinks(p:any): string {
  const items = Array.isArray(p.items)?p.items:[]; const justify = ({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align] || 'center';
  return `<div class="sb-social" style="justify-content:${justify};">${items.map((it:any)=>`<a class="sb-social-link" href="${escapeAttr(sanitizeUrl(it.url||'#'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(it.label||'Link'))}</a>`).join('')}</div>`;
}
function renderProgressBar(p:any): string {
  const v = Math.max(0, Math.min(100, Number(p.value)||0));
  return `<div class="sb-progress"><div class="sb-progress-label"><span>${escapeHtml(String(p.label||'Progress'))}</span><span>${v}%</span></div><div class="sb-progress-track" style="background:${escapeAttr(p.bgColor||'#e5e7eb')};"><div class="sb-progress-fill" style="width:${v}%;background:${escapeAttr(p.color||'#2563eb')};"></div></div></div>`;
}
function renderCodeBlock(p:any): string {
  return `<div class="sb-code"><div class="sb-code-lang">${escapeHtml(String(p.language||'Code'))}</div><pre class="sb-code-pre"><code>${escapeHtml(String(p.code||''))}</code></pre></div>`;
}
function renderNavLinks(p:any): string {
  const items = Array.isArray(p.items)?p.items:[]; const justify = ({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align] || 'center';
  const brand=p.brandLabel?`<a class="sb-brand" href="${escapeAttr(sanitizeUrl(p.brandUrl||'page:'))}">${escapeHtml(String(p.brandLabel))}${p.brandCaption?`<small>${escapeHtml(String(p.brandCaption))}</small>`:''}</a>`:'';
  return `<nav class="sb-nav" style="justify-content:${justify};background:${escapeAttr(p.bgColor||'#fff')};">${brand}${items.map((it:any)=>`<a class="sb-nav-link" href="${escapeAttr(sanitizeUrl(it.url||'#'))}" target="_blank" rel="noopener noreferrer" style="color:${escapeAttr(p.textColor||'#1f2937')};">${escapeHtml(String(it.label||'Link'))}</a>`).join('')}</nav>`;
}
function renderFooter(p:any): string {
  const links = Array.isArray(p.links)?p.links:[];
  return `<footer class="sb-footer" style="background:${escapeAttr(p.bgColor||'#111827')};color:${escapeAttr(p.textColor||'#f9fafb')};"><div class="sb-footer-text">${escapeHtml(String(p.text||''))}</div><div class="sb-footer-links">${links.map((l:any)=>`<a href="${escapeAttr(sanitizeUrl(l.url||'#'))}" target="_blank" rel="noopener noreferrer" style="color:${escapeAttr(p.textColor||'#f9fafb')};">${escapeHtml(String(l.label||'Link'))}</a>`).join('')}</div></footer>`;
}
function renderFeatureList(p:any): string {
  const items = String(p.items||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return `<div class="sb-feature-list" style="color:${escapeAttr(p.color||'#1f2937')};">${items.map((it:string)=>`<div class="sb-feature-item"><span class="sb-feature-check">✓</span><span>${escapeHtml(it)}</span></div>`).join('')}</div>`;
}

function renderHero(p:any): string {
  const btn = p.buttonLabel ? `<a class="sb-hero-btn" href="${escapeAttr(sanitizeUrl(p.buttonUrl||'#'))}" target="_blank" rel="noopener noreferrer" style="background:#fff;color:${escapeAttr(p.bgColor||'#1e40af')};">${escapeHtml(String(p.buttonLabel))}</a>` : '';
  return `<section class="sb-hero" style="background:${escapeAttr(p.bgColor||'#1e40af')};color:${escapeAttr(p.textColor||'#fff')};text-align:${escapeAttr(p.align||'center')};"><h1 class="sb-hero-title">${renderTextWithLinks(String(p.title||''))}</h1><p class="sb-hero-sub">${renderTextWithLinks(String(p.subtitle||''))}</p>${btn}</section>`;
}
function renderTestimonial(p:any): string {
  return `<div class="sb-testimonial"><div class="sb-testimonial-stars">★★★★★</div><p class="sb-testimonial-quote">"${renderTextWithLinks(String(p.quote||''))}"</p><div class="sb-testimonial-name">${escapeHtml(String(p.name||''))}</div><div class="sb-testimonial-role">${escapeHtml(String(p.role||''))}</div></div>`;
}
function renderPricing(p:any): string {
  const features = String(p.features||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  const feats = features.map((f:string)=>`<div class="sb-pricing-feature">✓ ${escapeHtml(f)}</div>`).join('');
  const badge = p.highlight ? `<div class="sb-pricing-badge">Popular</div>` : '';
  return `<div class="sb-pricing ${p.highlight?'is-highlight':''}">${badge}<div class="sb-pricing-plan">${escapeHtml(String(p.plan||''))}</div><div class="sb-pricing-price"><span class="sb-pricing-amount">${escapeHtml(String(p.price||''))}</span><span class="sb-pricing-period">${escapeHtml(String(p.period||''))}</span></div><div class="sb-pricing-features">${feats}</div><a class="sb-pricing-btn ${p.highlight?'is-highlight':''}" href="${escapeAttr(sanitizeUrl(p.buttonUrl||'#'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.buttonLabel||'Choose'))}</a></div>`;
}
function renderStats(p:any): string {
  const items = Array.isArray(p.items)?p.items:[]; const cols=Math.max(1,items.length);
  return `<div class="sb-stats" style="grid-template-columns:repeat(${cols},1fr);">${items.map((it:any)=>`<div class="sb-stat"><div class="sb-stat-value" style="color:${escapeAttr(p.color||'#2563eb')};">${escapeHtml(String(it.value||''))}</div><div class="sb-stat-label">${escapeHtml(String(it.label||''))}</div></div>`).join('')}</div>`;
}
function renderContactForm(p:any): string {
  const action = `mailto:${escapeAttr(String(p.emailTo||''))}`;
  return `<div class="sb-contact" style="background:${escapeAttr(p.bgColor||'#f8fafc')};">
    <h2 class="sb-contact-title">${escapeHtml(String(p.title||'Contact us'))}</h2>
    <form class="sb-contact-form" action="${action}" method="post" enctype="text/plain">
      <input class="sb-input" name="name" placeholder="${escapeAttr(p.namePlaceholder ?? 'Name')}">
      <input class="sb-input" name="email" placeholder="${escapeAttr(p.emailPlaceholder ?? 'Email')}" type="email">
      <textarea class="sb-input sb-textarea" name="message" placeholder="${escapeAttr(p.messagePlaceholder ?? 'Message')}"></textarea>
      <button class="sb-contact-btn" type="submit">${escapeHtml(String(p.buttonLabel||'Send'))}</button>
    </form>
  </div>`;
}
function renderCtaBanner(p:any): string {
  const btn = p.buttonLabel ? `<a class="sb-cta-btn" href="${escapeAttr(sanitizeUrl(p.buttonUrl||'#'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.buttonLabel))}</a>` : '';
  return `<div class="sb-cta" style="background:${escapeAttr(p.bgColor||'#2563eb')};color:${escapeAttr(p.textColor||'#fff')};"><div><div class="sb-cta-title">${renderTextWithLinks(String(p.title||''))}</div><div class="sb-cta-text">${renderTextWithLinks(String(p.text||''))}</div></div>${btn}</div>`;
}
function renderTextDivider(p:any): string {
  return `<div class="sb-text-divider" style="color:${escapeAttr(p.color||'#6b7280')};"><div class="sb-text-divider-line"></div><span class="sb-text-divider-text">${escapeHtml(String(p.text||''))}</span><div class="sb-text-divider-line"></div></div>`;
}
function renderTable(p:any): string {
  const headers = String(p.headers||'').split(',').map((s:string)=>s.trim()).filter(Boolean);
  const rows = String(p.rows||'').split('\n').map((r:string)=>r.split(',').map((c:string)=>c.trim())).filter((r:string[])=>r.some(Boolean));
  const th = headers.map((h:string)=>`<th>${escapeHtml(h)}</th>`).join('');
  const trs = rows.map((row:string[])=>`<tr>${headers.map((_:string,j:number)=>`<td>${escapeHtml(String(row[j]||''))}</td>`).join('')}</tr>`).join('');
  return `<div class="sb-table-wrap"><table class="sb-table"><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></div>`;
}
function renderAnnouncementBar(p:any): string {
  const link = p.linkLabel ? ` <a href="${escapeAttr(sanitizeUrl(p.linkUrl||'#'))}" target="_blank" rel="noopener noreferrer" style="color:${escapeAttr(p.textColor||'#fff')};text-decoration:underline;">${escapeHtml(String(p.linkLabel))}</a>` : '';
  return `<div class="sb-announcement" style="background:${escapeAttr(p.bgColor||'#2563eb')};color:${escapeAttr(p.textColor||'#fff')};"><span>${renderTextWithLinks(String(p.text||''))}</span>${link}</div>`;
}
function renderTeamMember(p:any): string {
  const src = p.imageFileName || isAssetSrc(p.imageSrc) ? assetSrc(p.imageSrc, p.imageFileName) : p.imageSrc;
  const img = src ? `<img class="sb-team-photo" src="${escapeAttr(src)}" alt="">` : `<div class="sb-team-photo-placeholder">Photo</div>`;
  return `<div class="sb-team">${img}<div class="sb-team-body"><div class="sb-team-name">${escapeHtml(String(p.name||''))}</div><div class="sb-team-role">${escapeHtml(String(p.role||''))}</div><div class="sb-team-bio">${renderTextWithLinks(String(p.bio||''))}</div></div></div>`;
}

function renderAlert(p:any): string {
  const map:any={info:['#eff6ff','#bfdbfe','#1e40af'],success:['#ecfdf5','#a7f3d0','#065f46'],warning:['#fffbeb','#fde68a','#92400e'],error:['#fef2f2','#fecaca','#991b1b']};
  const c=map[p.type]||map.info;
  return `<div class="sb-alert" style="background:${c[0]};border:1px solid ${c[1]};color:${c[2]};"><div class="sb-alert-title">${escapeHtml(String(p.title||''))}</div><div class="sb-alert-text">${renderTextWithLinks(String(p.text||''))}</div></div>`;
}
function renderLogoCloud(p:any): string {
  const logos=String(p.logos||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return `<div class="sb-logo-cloud"><div class="sb-logo-cloud-title">${escapeHtml(String(p.title||''))}</div><div class="sb-logo-cloud-items">${logos.map((l:string)=>`<div class="sb-logo-cloud-item">${escapeHtml(l)}</div>`).join('')}</div></div>`;
}
function renderTimeline(p:any): string {
  const items=Array.isArray(p.items)?p.items:[]; const color=escapeAttr(p.color||'#2563eb');
  return `<div class="sb-timeline">${items.map((it:any,i:number)=>`<div class="sb-timeline-item"><div class="sb-timeline-rail"><div class="sb-timeline-dot" style="background:${color};"></div>${i<items.length-1?'<div class="sb-timeline-line"></div>':''}</div><div class="sb-timeline-body"><div class="sb-timeline-title">${escapeHtml(String(it.title||''))}</div><div class="sb-timeline-text">${renderTextWithLinks(String(it.text||''))}</div></div></div>`).join('')}</div>`;
}
function renderRating(p:any): string {
  const r=Math.max(0,Math.min(5,Number(p.rating)||0)); const stars='★'.repeat(r)+'☆'.repeat(5-r);
  return `<div class="sb-rating"><div class="sb-rating-stars">${stars}</div><div class="sb-rating-title">${escapeHtml(String(p.title||''))}</div><div class="sb-rating-text">${renderTextWithLinks(String(p.text||''))}</div></div>`;
}
function renderBusinessHours(p:any): string {
  const items=String(p.items||'').split('\n').map((s:string)=>s.trim()).filter(Boolean);
  return `<div class="sb-hours"><div class="sb-hours-title">${escapeHtml(String(p.title||'Business hours'))}</div>${items.map((it:string)=>{const parts=it.split(':'); const day=parts.shift()||''; const time=parts.join(':').trim(); return `<div class="sb-hours-row"><span class="sb-hours-day">${escapeHtml(day)}</span><span class="sb-hours-time">${escapeHtml(time)}</span></div>`;}).join('')}</div>`;
}
function renderContactDetails(p:any): string {
  const row=(label:string,val:string)=> val?`<div class="sb-contact-row"><span class="sb-contact-label">${escapeHtml(label)}</span><span>${escapeHtml(val)}</span></div>`:'';
  return `<div class="sb-contact-details"><div class="sb-contact-details-title">${escapeHtml(String(p.title||'Contact'))}</div>${row('Email',String(p.email||''))}${row('Phone',String(p.phone||''))}${row('Address',String(p.address||''))}</div>`;
}
function renderImageLink(p:any): string {
  const src = p.fileName || isAssetSrc(p.src) ? assetSrc(p.src, p.fileName) : p.src;
  const align = ({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align] || 'center';
  const img = src ? `<img class="sb-image" src="${escapeAttr(src)}" alt="${escapeAttr(String(p.alt||''))}" style="width:${Math.min(100,Math.max(10,Number(p.width)||100))}%;">` : `<div class="sb-image-placeholder">Image (no file selected)</div>`;
  return `<div class="sb-imagelink" style="justify-content:${align};"><a href="${escapeAttr(sanitizeUrl(String(p.url||'#')))}" target="_blank" rel="noopener noreferrer" class="sb-imagelink-a">${img}</a></div>`;
}
function renderNewsletter(p:any): string {
  const action=`mailto:${escapeAttr(String(p.emailTo||''))}`;
  return `<div class="sb-newsletter" style="background:${escapeAttr(String(p.bgColor||'#f8fafc'))};"><div class="sb-newsletter-title">${escapeHtml(String(p.title||''))}</div><div class="sb-newsletter-text">${escapeHtml(String(p.text||''))}</div><form class="sb-newsletter-form" action="${action}" method="post" enctype="text/plain"><input class="sb-input" name="email" type="email" placeholder="${escapeAttr(p.emailPlaceholder ?? 'Your email')}"><button class="sb-contact-btn" type="submit">${escapeHtml(String(p.buttonLabel||'Subscribe'))}</button></form></div>`;
}

function renderMap(p:any): string { return `<div class="sb-map" style="height:${Math.max(120,Number(p.height)||320)}px;">${p.embedUrl?`<iframe src="${escapeAttr(String(p.embedUrl))}" title="Map" loading="lazy" style="width:100%;height:100%;border:0;display:block;"></iframe>`:`<div class="sb-video-placeholder">Map embed URL</div>`}</div>`; }
function renderWhatsappButton(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; const phone=String(p.phone||'').replace(/[^0-9]/g,''); const url=`https://wa.me/${phone}?text=${encodeURIComponent(String(p.message||''))}`; return `<div class="sb-button-row" style="justify-content:${justify};"><a class="sb-whatsapp" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.label||'WhatsApp'))}</a></div>`; }
function renderDownloadButton(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; return `<div class="sb-button-row" style="justify-content:${justify};"><a class="sb-button" href="${escapeAttr(sanitizeUrl(String(p.url||'#')))}" target="_blank" rel="noopener noreferrer" style="background:${escapeAttr(String(p.bgColor||'#111827'))};color:${escapeAttr(String(p.textColor||'#fff'))};">${escapeHtml(String(p.label||'Download'))}</a></div>`; }
function renderBadge(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; return `<div class="sb-button-row" style="justify-content:${justify};"><span class="sb-badge" style="background:${escapeAttr(String(p.bgColor||'#dbeafe'))};color:${escapeAttr(String(p.textColor||'#1d4ed8'))};">${escapeHtml(String(p.text||'BADGE'))}</span></div>`; }
function renderSectionTitle(p:any): string { return `<div class="sb-section-title" style="text-align:${escapeAttr(p.align||'center')};color:${escapeAttr(p.color||'#111827')};"><h2 class="sb-section-title-h">${renderTextWithLinks(String(p.title||''))}</h2>${p.subtitle?`<p class="sb-section-title-sub">${renderTextWithLinks(String(p.subtitle||''))}</p>`:''}</div>`; }
function renderProfileCard(p:any): string { const src = p.imageFileName || isAssetSrc(p.imageSrc) ? assetSrc(p.imageSrc, p.imageFileName) : p.imageSrc; const img = src ? `<img class="sb-team-photo" src="${escapeAttr(src)}" alt="">` : `<div class="sb-team-photo-placeholder">Photo</div>`; const btn = p.buttonLabel ? `<a class="sb-card-button" href="${escapeAttr(sanitizeUrl(String(p.buttonUrl||'#')))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.buttonLabel))}</a>` : ''; return `<div class="sb-team">${img}<div class="sb-team-body"><div class="sb-team-name">${escapeHtml(String(p.name||''))}</div><div class="sb-team-bio" style="margin-top:8px;">${renderTextWithLinks(String(p.bio||''))}</div>${btn?`<div style="margin-top:14px;">${btn}</div>`:''}</div></div>`; }
function renderServicesList(p:any): string { const items=Array.isArray(p.items)?p.items:[]; return `<div class="sb-services">${items.map((it:any)=>`<div class="sb-service"><div class="sb-service-title">${escapeHtml(String(it.title||''))}</div><div class="sb-service-text">${renderTextWithLinks(String(it.text||''))}</div></div>`).join('')}</div>`; }

function renderImageSlider(p:any): string {
  const images=Array.isArray(p.images)?p.images:[]; const id=`slider-${Math.random().toString(36).slice(2,8)}`;
  const slides=images.map((img:any,i:number)=>{ const src=img.fileName||isAssetSrc(img.src)?assetSrc(img.src,img.fileName):img.src; const cap=img.caption?`<div class="sb-slider-caption">${escapeHtml(String(img.caption))}</div>`:''; return `<div class="sb-slide" data-slide="${i}" style="${i===0?'':'display:none;'}">${src?`<img src="${escapeAttr(src)}" alt="">`:`<div class="sb-slide-empty">Slide ${i+1}</div>`}${cap}</div>`; }).join('');
  return `<div class="sb-slider" id="${id}">${slides}${images.length>1?`<button class="sb-slider-btn prev" type="button" onclick="(function(b){var s=b.parentNode.querySelectorAll('.sb-slide');var a=[].findIndex.call(s,function(x){return x.style.display!=='none';});if(a<0)a=0;s[a].style.display='none';a=(a-1+s.length)%s.length;s[a].style.display='block';})(this)">‹</button><button class="sb-slider-btn next" type="button" onclick="(function(b){var s=b.parentNode.querySelectorAll('.sb-slide');var a=[].findIndex.call(s,function(x){return x.style.display!=='none';});if(a<0)a=0;s[a].style.display='none';a=(a+1)%s.length;s[a].style.display='block';})(this)">›</button>`:''}</div>`;
}
function renderComparisonTable(p:any): string { return renderTable(p); }
function renderCounter(p:any): string { return `<div class="sb-counter"><div class="sb-counter-value" style="color:${escapeAttr(String(p.color||'#2563eb'))};">${escapeHtml(String(p.value||'0'))}</div><div class="sb-counter-label">${escapeHtml(String(p.label||''))}</div></div>`; }
function renderCallout(p:any): string { const btn=p.buttonLabel?`<a class="sb-card-button" href="${escapeAttr(sanitizeUrl(String(p.buttonUrl||'#')))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.buttonLabel))}</a>`:''; return `<div class="sb-callout" style="background:${escapeAttr(String(p.bgColor||'#f0f9ff'))};"><div class="sb-callout-icon">${escapeHtml(String(p.icon||'💡'))}</div><div><div class="sb-callout-title">${escapeHtml(String(p.title||''))}</div><div class="sb-callout-text">${renderTextWithLinks(String(p.text||''))}</div>${btn?`<div style="margin-top:14px;">${btn}</div>`:''}</div></div>`; }
function renderPdfEmbed(p:any): string { return `<div class="sb-map" style="height:${Math.max(120,Number(p.height)||500)}px;">${p.url?`<iframe src="${escapeAttr(String(p.url))}" title="PDF" style="width:100%;height:100%;border:0;display:block;"></iframe>`:`<div class="sb-video-placeholder">PDF URL</div>`}</div>`; }
function renderCookieNotice(p:any): string { return `<div class="sb-cookie" style="background:${escapeAttr(String(p.bgColor||'#111827'))};color:${escapeAttr(String(p.textColor||'#fff'))};"><span>${renderTextWithLinks(String(p.text||''))}</span><button class="sb-cookie-btn" type="button" onclick="this.parentNode.style.display='none'">${escapeHtml(String(p.buttonLabel||'OK'))}</button></div>`; }

function renderBanner(p:any): string {
  const src = p.imageFileName || isAssetSrc(p.imageSrc) ? assetSrc(p.imageSrc, p.imageFileName) : p.imageSrc;
  const bg = src ? `background-image:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),url('${escapeAttr(src)}');background-size:cover;background-position:center;` : `background:linear-gradient(135deg,#1e40af,#0f172a);`;
  const btn = p.buttonLabel ? `<a class="sb-hero-btn" href="${escapeAttr(sanitizeUrl(String(p.buttonUrl||'#')))}" target="_blank" rel="noopener noreferrer" style="background:#fff;color:#111827;">${escapeHtml(String(p.buttonLabel))}</a>` : '';
  return `<section class="sb-banner" style="${bg}min-height:${Math.max(180,Number(p.height)||360)}px;color:${escapeAttr(String(p.textColor||'#fff'))};"><div class="sb-banner-inner"><h1 class="sb-hero-title">${renderTextWithLinks(String(p.title||''))}</h1><p class="sb-hero-sub">${renderTextWithLinks(String(p.subtitle||''))}</p>${btn}</div></section>`;
}
function renderSplitSection(p:any): string {
  const src = p.imageFileName || isAssetSrc(p.imageSrc) ? assetSrc(p.imageSrc, p.imageFileName) : p.imageSrc;
  const img = src ? `<img class="sb-split-img" src="${escapeAttr(src)}" alt="">` : `<div class="sb-split-placeholder">Image</div>`;
  const text = `<div class="sb-split-text"><h2 class="sb-split-title">${renderTextWithLinks(String(p.title||''))}</h2><p class="sb-split-p">${renderTextWithLinks(String(p.text||''))}</p>${p.buttonLabel?`<a class="sb-card-button" href="${escapeAttr(sanitizeUrl(String(p.buttonUrl||'#')))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.buttonLabel))}</a>`:''}</div>`;
  const media = `<div class="sb-split-media">${img}</div>`;
  return `<div class="sb-split" style="background:${escapeAttr(String(p.bgColor||'#fff'))};">${p.imageSide==='right'?text+media:media+text}</div>`;
}
function renderFeatureGrid(p:any): string {
  const items = Array.isArray(p.items)?p.items:[]; const cols=Math.max(1,Math.min(4,Number(p.columns)||3));
  return `<div class="sb-feature-grid" style="grid-template-columns:repeat(${cols},1fr);">${items.map((it:any)=>`<div class="sb-feature-card"><div class="sb-feature-icon">${escapeHtml(String(it.icon||'★'))}</div><div class="sb-feature-title">${escapeHtml(String(it.title||''))}</div><div class="sb-feature-text">${renderTextWithLinks(String(it.text||''))}</div></div>`).join('')}</div>`;
}
function renderCallNowButton(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; const phone=escapeAttr(String(p.phone||'').replace(/\s+/g,'')); return `<div class="sb-button-row" style="justify-content:${justify};"><a class="sb-button" href="tel:${phone}" style="background:${escapeAttr(String(p.bgColor||'#16a34a'))};color:${escapeAttr(String(p.textColor||'#fff'))};">${escapeHtml(String(p.label||'Call now'))}</a></div>`; }
function renderEmailButton(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; const href=`mailto:${String(p.email||'')}?subject=${encodeURIComponent(String(p.subject||''))}`; return `<div class="sb-button-row" style="justify-content:${justify};"><a class="sb-button" href="${escapeAttr(href)}" style="background:${escapeAttr(String(p.bgColor||'#2563eb'))};color:${escapeAttr(String(p.textColor||'#fff'))};">${escapeHtml(String(p.label||'Send email'))}</a></div>`; }
function renderEventCard(p:any): string { const btn=p.buttonLabel?`<a class="sb-card-button" href="${escapeAttr(sanitizeUrl(String(p.buttonUrl||'#')))}" target="_blank" rel="noopener noreferrer">${escapeHtml(String(p.buttonLabel))}</a>`:''; return `<div class="sb-event"><div class="sb-event-badge">Event</div><div class="sb-event-title">${escapeHtml(String(p.title||''))}</div><div class="sb-event-meta">${p.date?`<div><b>Date:</b> ${escapeHtml(String(p.date))}</div>`:''}${p.time?`<div><b>Time:</b> ${escapeHtml(String(p.time))}</div>`:''}${p.location?`<div><b>Location:</b> ${escapeHtml(String(p.location))}</div>`:''}</div><div class="sb-event-desc">${renderTextWithLinks(String(p.description||''))}</div>${btn?`<div style="margin-top:14px;">${btn}</div>`:''}</div>`; }
function renderSkillBars(p:any): string { const items=Array.isArray(p.items)?p.items:[]; return `<div class="sb-skillbars">${items.map((it:any)=>{ const v=Math.max(0,Math.min(100,Number(it.value)||0)); return `<div class="sb-skill"><div class="sb-skill-label"><span>${escapeHtml(String(it.label||''))}</span><span>${v}%</span></div><div class="sb-progress-track" style="background:#e5e7eb;"><div class="sb-progress-fill" style="width:${v}%;background:${escapeAttr(String(p.color||'#2563eb'))};"></div></div></div>`; }).join('')}</div>`; }
function renderPortfolioCard(p:any): string { const src=p.imageFileName||isAssetSrc(p.imageSrc)?assetSrc(p.imageSrc,p.imageFileName):p.imageSrc; const img=src?`<img class="sb-card-image" src="${escapeAttr(src)}" alt="" style="height:200px;">`:`<div class="sb-card-image-placeholder">Project image</div>`; return `<div class="sb-card" style="padding:0;overflow:hidden;">${img}<div style="padding:16px;"><div class="sb-portfolio-cat">${escapeHtml(String(p.category||''))}</div><h3 class="sb-card-title">${escapeHtml(String(p.title||''))}</h3><p class="sb-card-text">${renderTextWithLinks(String(p.description||''))}</p>${p.url && p.linkLabel !== '' ? `<a class="sb-link" href="${escapeAttr(sanitizeUrl(String(p.url)))}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.linkLabel ?? 'View project →')}</a>` : ''}</div></div>`; }
function renderBlogPostCard(p:any): string { const src=p.imageFileName||isAssetSrc(p.imageSrc)?assetSrc(p.imageSrc,p.imageFileName):p.imageSrc; const img=src?`<img class="sb-card-image" src="${escapeAttr(src)}" alt="" style="height:190px;">`:`<div class="sb-card-image-placeholder">Cover image</div>`; return `<div class="sb-card" style="padding:0;overflow:hidden;">${img}<div style="padding:16px;">${p.date?`<div class="sb-blog-date">${escapeHtml(String(p.date))}</div>`:''}<h3 class="sb-card-title">${escapeHtml(String(p.title||''))}</h3><p class="sb-card-text">${renderTextWithLinks(String(p.excerpt||''))}</p>${p.url && p.linkLabel !== '' ? `<a class="sb-link" href="${escapeAttr(sanitizeUrl(String(p.url)))}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.linkLabel ?? 'Read more →')}</a>` : ''}</div></div>`; }
function renderAuthorBox(p:any): string { const src=p.imageFileName||isAssetSrc(p.imageSrc)?assetSrc(p.imageSrc,p.imageFileName):p.imageSrc; const avatar=src?`<img class="sb-author-avatar" src="${escapeAttr(src)}" alt="">`:`<div class="sb-author-avatar sb-author-avatar-fallback">A</div>`; return `<div class="sb-author">${avatar}<div><div class="sb-author-name">${escapeHtml(String(p.name||''))}</div><div class="sb-author-bio">${renderTextWithLinks(String(p.bio||''))}</div></div></div>`; }
function renderQuoteWithPhoto(p:any): string { const src=p.imageFileName||isAssetSrc(p.imageSrc)?assetSrc(p.imageSrc,p.imageFileName):p.imageSrc; const avatar=src?`<img class="sb-quote-avatar" src="${escapeAttr(src)}" alt="">`:`<div class="sb-quote-avatar sb-quote-avatar-fallback"></div>`; return `<div class="sb-quote-photo"><p class="sb-quote-photo-text">"${renderTextWithLinks(String(p.quote||''))}"</p><div class="sb-quote-photo-meta">${avatar}<div><div class="sb-testimonial-name">${escapeHtml(String(p.name||''))}</div><div class="sb-testimonial-role">${escapeHtml(String(p.role||''))}</div></div></div></div>`; }
function renderCouponBanner(p:any): string { return `<div class="sb-coupon" style="background:${escapeAttr(String(p.bgColor||'#fef3c7'))};color:${escapeAttr(String(p.textColor||'#92400e'))};"><span>${escapeHtml(String(p.text||''))}</span><span class="sb-coupon-code">${escapeHtml(String(p.code||''))}</span></div>`; }
function renderBackToTop(p:any): string { return `<button class="sb-backtotop" type="button" onclick="window.scrollTo({top:0,behavior:'smooth'})" style="background:${escapeAttr(String(p.bgColor||'#111827'))};color:${escapeAttr(String(p.textColor||'#fff'))};">${escapeHtml(String(p.label||'↑ Back to top'))}</button>`; }
function renderWhatsappFloat(p:any): string { const phone=String(p.phone||'').replace(/[^0-9]/g,''); const url=`https://wa.me/${phone}?text=${encodeURIComponent(String(p.message||''))}`; return `<a class="sb-whatsapp-float" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">💬 ${escapeHtml(String(p.label||'WhatsApp'))}</a>`; }
function renderDirectionsButton(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; const url=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(String(p.address||''))}`; return `<div class="sb-button-row" style="justify-content:${justify};"><a class="sb-button" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" style="background:${escapeAttr(String(p.bgColor||'#2563eb'))};color:${escapeAttr(String(p.textColor||'#fff'))};">📍 ${escapeHtml(String(p.label||'Get directions'))}</a></div>`; }
function renderShareButtons(p:any): string { const justify=({left:'flex-start',center:'center',right:'flex-end'} as any)[p.align]||'flex-start'; const u=encodeURIComponent(String(p.url||'https://example.com')); const t=encodeURIComponent(String(p.title||'Check this out')); const items=[{label:'WhatsApp',href:`https://wa.me/?text=${t}%20${u}`},{label:'X',href:`https://twitter.com/intent/tweet?text=${t}&url=${u}`},{label:'Facebook',href:`https://www.facebook.com/sharer/sharer.php?u=${u}`},{label:'Email',href:`mailto:?subject=${t}&body=${u}`}]; return `<div class="sb-share"><div class="sb-share-title">${escapeHtml(String(p.title||'Share'))}</div><div class="sb-share-row" style="justify-content:${justify};">${items.map(it=>`<a class="sb-share-btn" href="${escapeAttr(it.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.label)}</a>`).join('')}</div></div>`; }
function renderPriceMenu(p:any): string { const items=Array.isArray(p.items)?p.items:[]; return `<div class="sb-pricemenu"><div class="sb-pricemenu-title">${escapeHtml(String(p.title||'Menu'))}</div>${items.map((it:any,i:number)=>`<div class="sb-pricemenu-item" style="${i<items.length-1?'border-bottom:1px dashed #e5e7eb;':''}"><div><div class="sb-pricemenu-name">${escapeHtml(String(it.name||''))}</div>${it.description?`<div class="sb-pricemenu-desc">${escapeHtml(String(it.description))}</div>`:''}</div><div class="sb-pricemenu-price">${escapeHtml(String(it.price||''))}</div></div>`).join('')}</div>`; }
function renderInfoList(p:any): string { const items=Array.isArray(p.items)?p.items:[]; return `<div class="sb-infolist"><div class="sb-infolist-title">${escapeHtml(String(p.title||'Info'))}</div>${items.map((it:any)=>`<div class="sb-infolist-item"><div class="sb-infolist-icon">${escapeHtml(String(it.icon||'•'))}</div><div><div class="sb-infolist-label">${escapeHtml(String(it.label||''))}</div><div class="sb-infolist-value">${escapeHtml(String(it.value||''))}</div></div></div>`).join('')}</div>`; }


function renderWidgetLink(label?: string, url?: string, button = false): string {
  if (!label) return '';
  const href = sanitizeUrl(url ?? '');
  const external = !href.startsWith('page:') && !href.startsWith('#');
  return `<a class="${button ? 'sb-gen-btn' : 'sb-gen-link'}" href="${escapeAttr(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(String(label))}</a>`;
}

function renderWidgetImage(src = '', fileName = '', alt = ''): string {
  const image = fileName || isAssetSrc(src) ? assetSrc(src, fileName) : src;
  return image ? `<img class="sb-gen-image" src="${escapeAttr(image)}" alt="${escapeAttr(alt)}">` : '';
}

function renderWidgetText(className: string, value?: string): string {
  return value ? `<div class="${className}">${escapeHtml(String(value))}</div>` : '';
}

function renderWidgetMedia(url: string, type: 'video' | 'audio'): string {
  return `<${type} class="sb-gen-${type}" src="${escapeAttr(url)}" controls preload="none"></${type}>`;
}

function renderGenericWidget(block: AnyBlock): string {
  const p = block.props as CommonWidgetProps;
  const widget = getCatalogWidget(block.type);
  const title = p.title ?? widget?.label ?? block.type;
  const genericStyle = `background:${escapeAttr(p.bgColor || '#ffffff')};color:${escapeAttr(p.textColor || '#1f2937')};text-align:${escapeAttr(p.align || 'left')};--sb-gen-accent:${escapeAttr(p.accentColor || '#2563eb')};`;
  const items = Array.isArray(p.items) ? p.items : [];
  if (block.type === 'searchBar') {
    return `<section class="sb-gen sb-search" style="${genericStyle}">${title ? `<div class="sb-gen-title">${escapeHtml(String(title))}</div>` : ''}${p.text ? `<div class="sb-gen-text">${escapeHtml(String(p.text))}</div>` : ''}<form class="sb-search-form" action="https://www.google.com/search" method="get"${p.newTab !== false ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="sb-search-icon" aria-hidden="true">⌕</span><input type="search" name="q" required aria-label="Search Google" placeholder="${escapeAttr(String(p.placeholder || 'Search Google…'))}"><button type="submit" class="sb-gen-btn">${escapeHtml(String(p.buttonLabel || 'Search'))} <span aria-hidden="true">→</span></button></form><div class="sb-search-provider">Search results by Google</div></section>`;
  }
  if (block.type === 'printPageButton') {
    return `<div class="sb-gen sb-print" style="${genericStyle}"><button type="button" class="sb-gen-btn" data-print-page>🖨 ${escapeHtml(String(p.buttonLabel || 'Print page'))}</button></div>`;
  }
  if (block.type === 'recentlyViewed') {
    return `<section class="sb-gen sb-recent" style="${genericStyle}" data-recently-viewed data-limit="${Math.max(1, Math.min(20, Number(p.limit) || 5))}"><div class="sb-gen-title">${escapeHtml(String(title))}</div><nav data-recent-list aria-label="Recently viewed pages"></nav><p class="sb-gen-text" data-recent-empty>${escapeHtml(String(p.text || 'Pages you visit will appear here.'))}</p><button class="sb-gen-btn" type="button" data-recent-clear hidden>${escapeHtml(String(p.buttonLabel || 'Clear history'))}</button></section>`;
  }
  if (block.type === 'tabsBlock') {
    return `<div class="sb-gen sb-gen-tabs" style="${genericStyle}" data-sb-tabs><div class="sb-gen-title">${escapeHtml(String(title))}</div><div class="sb-gen-tab-buttons">${items.map((item:any, i:number) => `<button type="button" class="sb-gen-tab${i === 0 ? ' is-active' : ''}" data-tab="${i}">${escapeHtml(String(item.title ?? item.label ?? `Tab ${i + 1}`))}</button>`).join('')}</div>${items.map((item:any, i:number) => `<div class="sb-gen-tab-content" data-tab-content="${i}"${i === 0 ? '' : ' hidden'}>${escapeHtml(String(item.text ?? item.description ?? ''))}</div>`).join('')}</div>`;
  }
  if (block.type === 'accordionBlock') {
    return `<div class="sb-gen sb-gen-accordion" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div>${items.map((item:any) => `<details class="sb-gen-accordion-item"><summary class="sb-gen-accordion-header">${escapeHtml(String(item.title ?? item.label ?? 'Item'))}</summary><div class="sb-gen-accordion-content">${escapeHtml(String(item.text ?? item.description ?? ''))}</div></details>`).join('')}</div>`;
  }
  if (block.type === 'carouselBlock' && items.length) {
    return `<div class="sb-gen sb-gen-carousel" style="${genericStyle}" data-sb-carousel><div class="sb-gen-title">${escapeHtml(String(title))}</div>${items.map((item:any, i:number) => `<div class="sb-gen-carousel-slide" data-carousel-slide="${i}"${i === 0 ? '' : ' hidden'}><strong>${escapeHtml(String(item.title ?? ''))}</strong><div>${escapeHtml(String(item.text ?? item.description ?? ''))}</div></div>`).join('')}<div class="sb-gen-controls"><button type="button" class="sb-gen-btn" data-carousel-prev>‹</button><span data-carousel-count>1 / ${items.length}</span><button type="button" class="sb-gen-btn" data-carousel-next>›</button></div></div>`;
  }
  if (block.type === 'countdownTimer') {
    return `<div class="sb-gen" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div>${p.subtitle ? `<div class="sb-gen-sub">${escapeHtml(String(p.subtitle))}</div>` : ''}<div class="sb-gen-countdown" data-countdown="${escapeAttr(String(p.text || ''))}">${escapeHtml(String(p.text || ''))}</div></div>`;
  }
  if (block.type === 'modalPopup' || block.type === 'drawerBlock') {
    const id = `sb-dialog-${String(block.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    return `<div class="sb-gen" style="${genericStyle}"><button type="button" class="sb-gen-btn" data-dialog-open="${id}">${escapeHtml(String(p.buttonLabel || 'Open'))}</button><div id="${id}" class="sb-gen-overlay${block.type === 'drawerBlock' ? ' is-drawer' : ''}" hidden><div class="sb-gen-dialog"><button type="button" class="sb-gen-dialog-close" data-dialog-close="${id}">×</button><div class="sb-gen-title">${escapeHtml(String(title))}</div><div class="sb-gen-text">${escapeHtml(String(p.text || ''))}</div></div></div></div>`;
  }
  if (block.type === 'copyToClipboard') {
    return `<div class="sb-gen" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div><div class="sb-gen-text">${escapeHtml(String(p.text || ''))}</div><button type="button" class="sb-gen-btn" data-copy-text="${escapeAttr(String(p.text || ''))}">${escapeHtml(String(p.buttonLabel || 'Copy'))}</button></div>`;
  }
  if (block.type === 'toggleSwitch') {
    const size = ['small', 'medium', 'large'].includes(p.switchSize) ? p.switchSize : 'medium';
    return `<div class="sb-gen" style="${genericStyle}" data-toggle-widget="${escapeAttr(block.id)}" data-target="${escapeAttr(String(p.targetBlockId || ''))}" data-remember="${!!p.rememberState}" data-on-label="${escapeAttr(String(p.buttonLabel || 'On'))}" data-off-label="${escapeAttr(String(p.secondaryLabel || 'Off'))}" data-on-text="${escapeAttr(String(p.onText || ''))}" data-off-text="${escapeAttr(String(p.offText || ''))}"><div class="sb-gen-title">${escapeHtml(String(title))}</div>${p.text ? `<div class="sb-gen-text">${escapeHtml(String(p.text))}</div>` : ''}<button type="button" role="switch" aria-checked="${!!p.defaultOn}" class="sb-gen-toggle sb-toggle-${size}${p.defaultOn ? ' is-on' : ''}"${p.disabled ? ' disabled' : ''}><span class="sb-gen-toggle-track"><span class="sb-gen-toggle-thumb"></span></span><span data-toggle-label>${escapeHtml(String(p.defaultOn ? p.buttonLabel || 'On' : p.secondaryLabel || 'Off'))}</span></button><div class="sb-toggle-content" data-toggle-content hidden></div></div>`;
  }
  if (block.type === 'barChart') {
    const chartItems = items.length ? items : [{ title: 'Value', value: 50 }];
    return `<div class="sb-gen" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div><div class="sb-gen-bar-chart">${chartItems.map((item:any) => { const value = Math.max(0, Math.min(100, Number(item.value ?? item.text ?? 0) || 0)); return `<div class="sb-gen-bar-row"><div class="sb-gen-bar-label">${escapeHtml(String(item.title ?? item.label ?? 'Item'))}</div><div class="sb-gen-bar-track"><span style="width:${value}%;background:${escapeAttr(item.color || p.accentColor || '#2563eb')}"></span></div><div class="sb-gen-bar-value">${value}%</div></div>`; }).join('')}</div></div>`;
  }
  if (block.type === 'instagramFeed') {
    const instagramUrl = String(p.url || 'https://instagram.com/');
    const match = instagramUrl.match(/instagram\.com\/(p|reel|tv)\/([^/?#]+)/i);
    const profile = instagramUrl.match(/instagram\.com\/([^/?#]+)/i)?.[1] || 'instagram';
    const embedUrl = match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed` : `https://www.instagram.com/${profile}/embed`;
    return `<div class="sb-gen sb-instagram" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div><iframe class="sb-instagram-frame" src="${escapeAttr(embedUrl)}" title="Instagram ${escapeAttr(profile)}" loading="lazy" allow="encrypted-media"></iframe><a class="sb-gen-btn sb-instagram-link" href="${escapeAttr(sanitizeUrl(instagramUrl))}" target="_blank" rel="noopener noreferrer">Open on Instagram</a></div>`;
  }
  if (block.type === 'calendarWidget') {
    const base = new Date(String(p.date || new Date().toISOString().slice(0, 10)));
    const year = base.getFullYear();
    const month = base.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const first = new Date(year, month, 1).getDay();
    const calendarId = `sb-cal-${String(block.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const eventMap = new Map(items.map((item:any) => [String(item.date || ''), item]));
    const cells = Array.from({ length: first + days }, (_, index) => {
      if (index < first) return '<span></span>';
      const day = index - first + 1;
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const event = eventMap.get(key);
      return `<button type="button" class="sb-gen-calendar-day${event ? ' has-event' : ''}" data-calendar-day="${key}"${event ? ` data-calendar-event="${escapeAttr(String(event.title || 'Event'))}" data-calendar-event-text="${escapeAttr(String(event.text || ''))}"` : ''}>${day}</button>`;
    }).join('');
    return `<div class="sb-gen sb-gen-calendar" style="${genericStyle}" data-calendar="${calendarId}" data-calendar-events="${escapeAttr(JSON.stringify(items))}" data-calendar-year="${year}" data-calendar-month="${month}"><div class="sb-gen-title">${escapeHtml(String(title))}</div><div class="sb-gen-calendar-head"><button type="button" class="sb-gen-calendar-nav" data-calendar-prev>‹</button><strong data-calendar-label>${escapeHtml(base.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }))}</strong><button type="button" class="sb-gen-calendar-nav" data-calendar-next>›</button></div><div class="sb-gen-calendar-week">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day) => `<span>${day}</span>`).join('')}</div><div class="sb-gen-calendar-grid" data-calendar-grid>${cells}</div><div class="sb-gen-calendar-event" data-calendar-event-box hidden></div></div>`;
  }
  if (block.type === 'viewer360') {
    const source = p.imageFileName || isAssetSrc(p.imageSrc) ? assetSrc(p.imageSrc || '', p.imageFileName || '') : (p.imageSrc || p.url || '');
    return `<div class="sb-gen" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div>${source ? `<div class="sb-gen-360"><img src="${escapeAttr(source)}" alt="${escapeAttr(String(p.imageAlt || '360 degree view'))}"><span class="sb-gen-360-hint">Drag to explore 360°</span></div>` : '<div class="sb-gen-text">Choose a 360° image in the editor.</div>'}</div>`;
  }
  if (block.type === 'dinosaurGame') {
    const id = `sb-dino-${String(block.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    return `<div class="sb-gen" style="${genericStyle}"><div class="sb-gen-title">${escapeHtml(String(title))}</div><div class="sb-gen-text">${escapeHtml(String(p.text || 'Press Space or click to jump over the houses!'))}</div><canvas class="sb-gen-dino-canvas" width="640" height="200" data-dino="${id}" tabindex="0" aria-label="Habitation Run. Click or press Space to play."></canvas><div class="sb-gen-dino-score" data-dino-status>Ready to run · HI 0000</div></div>`;
  }
  const embedUrl = widgetEmbedUrl(block.type, p.url);
  const mediaUrl = p.fileName || isAssetSrc(p.url) ? assetSrc(p.url || '', p.fileName || '') : widgetMediaUrl(p.url);
  let media = '';
  if (embedUrl) {
    const sandbox = block.type === 'tiktokEmbed' ? '' : ' sandbox="allow-scripts allow-same-origin allow-presentation"';
    media = `<iframe class="sb-gen-embed" src="${escapeAttr(embedUrl)}" title="${escapeAttr(title || widget?.label || '')}" loading="lazy"${sandbox} allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
  } else if (mediaUrl) {
    if (block.type === 'audioPlayerCover' || block.type === 'podcastEpisode') media = renderWidgetMedia(mediaUrl, 'audio');
    else if (block.type === 'backgroundVideoSection') media = renderWidgetMedia(mediaUrl, 'video');
    else media = renderWidgetLink(mediaUrl, mediaUrl);
  }

  const renderedItems = items.map((item) => {
    const label = item.title ?? item.label ?? item.name;
    const text = item.text ?? item.description ?? item.value;
    const url = item.fileName || isAssetSrc(item.url) ? assetSrc(item.url || '', item.fileName || '') : widgetMediaUrl(item.url);
    const video = block.type === 'videoGallery' && url;
    const audio = block.type === 'audioPlaylist' && url;
    const itemTitle = item.url && !video && !audio
      ? `<div class="sb-gen-item-title">${renderWidgetLink(label, item.url)}</div>`
      : renderWidgetText('sb-gen-item-title', label);
    return `<div class="sb-gen-item">
      ${itemTitle}
      ${renderWidgetText('sb-gen-sub', item.subtitle)}
      ${renderWidgetImage(item.imageSrc, item.imageFileName, item.imageAlt)}
      ${video ? renderWidgetMedia(video, 'video') : ''}
      ${audio ? renderWidgetMedia(audio, 'audio') : ''}
      ${renderWidgetText('sb-gen-caption', item.caption)}
       ${renderWidgetText('sb-gen-text', text === undefined || text === null ? undefined : String(text))}
      ${renderWidgetLink(item.buttonLabel, item.buttonUrl, true)}
    </div>`;
  }).join('');
  const buttons = renderWidgetLink(p.buttonLabel, p.buttonUrl, true) + renderWidgetLink(p.secondaryLabel, p.secondaryUrl, true);
  const justify = p.align === 'right' ? 'end' : p.align === 'center' ? 'center' : 'start';
  const style = `${genericStyle}--sb-gen-justify:${justify};`;
  return `<div class="sb-gen" style="${escapeAttr(style)}">
    ${renderWidgetText('sb-gen-title', title)}
    ${renderWidgetText('sb-gen-sub', p.subtitle)}
    ${renderWidgetImage(p.imageSrc, p.imageFileName, p.imageAlt)}
    ${renderWidgetText('sb-gen-text', p.text)}
    ${media}
     ${renderedItems ? `<div class="sb-gen-items">${renderedItems}</div>` : ''}
    ${buttons ? `<div class="sb-gen-controls">${buttons}</div>` : ''}
  </div>`;
}
function renderBlockInner(block: AnyBlock): string {
  if (block.type === 'contactForm' && Array.isArray((block.props as any).fields)) return renderBuiltForm(block.props, block.id);
  if (RICH_WIDGETS.includes(block.type)) return renderRichWidget(block, true);
  if (hasWidgetDesign(block.type)) return renderDesignedWidget(block, true);
  switch (block.type) {
    case 'heading':
      return renderHeading(block.props as unknown as HeadingProps);
    case 'text':
      return renderText(block.props as unknown as TextProps);
    case 'image':
      return renderImage(block.props as unknown as ImageProps);
    case 'video':
      return renderVideo(block.props as unknown as VideoProps);
    case 'button':
      return renderButton(block.props as unknown as ButtonProps, block.id);
    case 'divider':
      return renderDivider(block.props as unknown as DividerProps);
    case 'spacer':
      return renderSpacer(block.props as unknown as SpacerProps);
    case 'animatedText':
      return renderAnimatedText(block.props as any);
    case 'list':
      return renderList(block.props as any);
    case 'quote':
      return renderQuote(block.props as any);
    case 'link':
      return renderLink(block.props as any);
    case 'box':
      return renderBox(block.props as any);
    case 'emoji':
      return renderEmoji(block.props as any);
    case 'audio':
      return renderAudio(block.props as any);
    case 'embed':
      return renderEmbed(block.props as any);
    case 'marquee':
      return renderMarquee(block.props as any);
    case 'card':
      return renderCard(block.props as any);
    case 'iconText': return renderIconText(block.props as any);
    case 'imageCaption': return renderImageCaption(block.props as any);
    case 'gallery': return renderGallery(block.props as any);
    case 'faq': return renderFaq(block.props as any);
    case 'socialLinks': return renderSocialLinks(block.props as any);
    case 'progressBar': return renderProgressBar(block.props as any);
    case 'codeBlock': return renderCodeBlock(block.props as any);
    case 'customCode': return `<iframe title="Custom code" sandbox="allow-scripts" referrerpolicy="no-referrer" style="display:block;width:100%;height:${Math.max(80, Math.min(3000, Number((block.props as any).height) || 260))}px;border:0" srcdoc="${escapeAttr(customCodeDocument(block.props))}"></iframe>`;
    case 'navLinks': return renderNavLinks(block.props as any);
    case 'footer': return renderFooter(block.props as any);
    case 'featureList': return renderFeatureList(block.props as any);
    case 'hero': return renderHero(block.props as any);
    case 'testimonial': return renderTestimonial(block.props as any);
    case 'pricing': return renderPricing(block.props as any);
    case 'stats': return renderStats(block.props as any);
    case 'contactForm': return renderContactForm(block.props as any);
    case 'ctaBanner': return renderCtaBanner(block.props as any);
    case 'textDivider': return renderTextDivider(block.props as any);
    case 'table': return renderTable(block.props as any);
    case 'announcementBar': return renderAnnouncementBar(block.props as any);
    case 'teamMember': return renderTeamMember(block.props as any);
    case 'alert': return renderAlert(block.props as any);
    case 'logoCloud': return renderLogoCloud(block.props as any);
    case 'timeline': return renderTimeline(block.props as any);
    case 'rating': return renderRating(block.props as any);
    case 'businessHours': return renderBusinessHours(block.props as any);
    case 'contactDetails': return renderContactDetails(block.props as any);
    case 'imageLink': return renderImageLink(block.props as any);
    case 'newsletter': return renderNewsletter(block.props as any);
    case 'map': return renderMap(block.props as any);
    case 'whatsappButton': return renderWhatsappButton(block.props as any);
    case 'downloadButton': return renderDownloadButton(block.props as any);
    case 'badge': return renderBadge(block.props as any);
    case 'sectionTitle': return renderSectionTitle(block.props as any);
    case 'profileCard': return renderProfileCard(block.props as any);
    case 'servicesList': return renderServicesList(block.props as any);
    case 'imageSlider': return renderImageSlider(block.props as any);
    case 'comparisonTable': return renderComparisonTable(block.props as any);
    case 'counter': return renderCounter(block.props as any);
    case 'callout': return renderCallout(block.props as any);
    case 'pdfEmbed': return renderPdfEmbed(block.props as any);
    case 'cookieNotice': return renderCookieNotice(block.props as any);
    case 'banner': return renderBanner(block.props as any);
    case 'splitSection': return renderSplitSection(block.props as any);
    case 'featureGrid': return renderFeatureGrid(block.props as any);
    case 'callNowButton': return renderCallNowButton(block.props as any);
    case 'emailButton': return renderEmailButton(block.props as any);
    case 'eventCard': return renderEventCard(block.props as any);
    case 'skillBars': return renderSkillBars(block.props as any);
    case 'portfolioCard': return renderPortfolioCard(block.props as any);
    case 'blogPostCard': return renderBlogPostCard(block.props as any);
    case 'authorBox': return renderAuthorBox(block.props as any);
    case 'quoteWithPhoto': return renderQuoteWithPhoto(block.props as any);
    case 'couponBanner': return renderCouponBanner(block.props as any);
    case 'backToTop': return renderBackToTop(block.props as any);
    case 'whatsappFloat': return renderWhatsappFloat(block.props as any);
    case 'directionsButton': return renderDirectionsButton(block.props as any);
    case 'shareButtons': return renderShareButtons(block.props as any);
    case 'priceMenu': return renderPriceMenu(block.props as any);
    case 'infoList': return renderInfoList(block.props as any);
    default:
      return renderGenericWidget(block);
  }
}

function renderPlacedBlock(block: AnyBlock): string {
  const x = Math.max(0, Math.round(block.x || 0));
  const y = Math.max(0, Math.round(block.y || 0));
  const width = Math.max(120, Math.round(block.width || 400));
  const style = `left:${x}px;top:${y}px;width:${width}px;${block.layoutSpan === 'full' ? 'grid-column:1 / -1;' : ''}${Object.entries(overrideVariables(block)).map(([k,v])=>`${k}:${v}`).join(';')};`;
  const anim = (block as any).animation && (block as any).animation !== 'none' ? ` sb-anim-${escapeAttr(String((block as any).animation))}` : '';
  const motion = (block as any).motion;
  const motionTrigger = block.type === 'button' && (block.props as any).motionTrigger === 'click' ? ' data-motion-trigger="click"' : '';
  const motionAttr = (motion && Array.isArray(motion.points) && motion.points.length > 1)
    ? ` data-motion="${escapeAttr(JSON.stringify({ durationMs: Number(motion.durationMs)||1000, points: motion.points }))}"${motionTrigger}`
    : '';
  const delay = Math.max(0, Math.min(3600000, Number(block.appearAfterMs) || 0));
  const inner = renderWidgetContent(block);
  const visibility = `${block.visibility?.mobile === false ? ' sb-hide-mobile' : ''}${block.visibility?.tablet === false ? ' sb-hide-tablet' : ''}`;
  return `<div class="sb-placed sc-widget-root${anim}${visibility}${delay ? ' sb-waiting' : ''}" id="${escapeAttr(block.id)}"${block.siteRole?` data-site-role="${escapeAttr(block.siteRole)}"`:''} data-widget="${escapeAttr(block.type)}" data-block-id="${escapeAttr(block.id)}" data-appear-after="${delay}" style="${escapeAttr(style + foundationCss(block))}"${motionAttr}>${inner}</div>`;
}

function renderWidgetContent(block: AnyBlock): string {
  const appearance = block.appearance;
  const content = renderBlockInner(block);
  const styled = (appearance ? `<div class="widget-skin${appearance.radius !== undefined ? ' has-radius' : ''}${appearance.background ? ' has-background' : ''}${appearance.borderWidth !== undefined ? ' has-border' : ''}" style="${escapeAttr(appearanceCss(appearance))}">${content}</div>` : content)
    .replace(/style="([^"]*)"/g, (_, value) => `style="${scalableFonts(value)}"`);
  return block.timeline ? `<div data-sc-timeline="${escapeAttr(JSON.stringify(normalizedTimeline(block.timeline)))}">${styled}</div>` : styled;
}

/** Canvas and exported documents now use the same markup, including skins. */
export function editorWidgetHtml(block: AnyBlock): string {
  return renderWidgetContent(block)
    .replace(/(\b(?:src|href|poster)=["'])assets\//g, '$1asset:///')
    .replace(/url\((["']?)assets\//g, 'url($1asset:///');
}

function hasMotion(blocks: AnyBlock[]): boolean {
  return blocks.some((b) => Array.isArray((b as any).motion?.points) && (b as any).motion.points.length > 1);
}

function hasRevealButton(blocks: AnyBlock[]): boolean {
  return blocks.some((b) => {
    if (b.type !== 'button') return false;
    const p = b.props as unknown as ButtonProps;
    return p.action === 'reveal' && !!p.reveal;
  });
}

function hasAnimatedButton(blocks: AnyBlock[]): boolean {
  return blocks.some((b) => {
    if (b.type !== 'button') return false;
    const p = b.props as unknown as ButtonProps;
    return !!p.clickAnimation && p.clickAnimation !== 'none';
  });
}

type SitePageLike = { id: string; name: string; blocks: AnyBlock[]; page: any };

function slugify(name: string): string {
  return (name || 'page').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page';
}

function pageFileName(page: SitePageLike, index: number, all: SitePageLike[]): string {
  if (index === 0) return 'index.html';
  const used = new Set<string>(['index']);
  let result = 'page.html';
  for (let i = 0; i < all.length; i++) {
    if (i === 0) continue;
    const b = slugify(all[i].name || `page-${i+1}`);
    let candidate = b;
    let k = 2;
    while (used.has(candidate)) { candidate = `${b}-${k++}`; }
    used.add(candidate);
    if (all[i].id === page.id) { result = `${candidate}.html`; break; }
  }
  return result;
}

function resolvePageLinks(html: string, all: SitePageLike[]): string {
  return html.replace(/<a\b[^>]*\bhref="page:([^"]*)"[^>]*>/g, (tag, destination) => {
    const hashIndex=destination.indexOf('#');
    const id=hashIndex<0?destination:destination.slice(0,hashIndex);
    const hash=hashIndex<0?'':destination.slice(hashIndex);
    const idx = id ? all.findIndex((p) => p.id === id) : 0;
    const href = idx < 0 ? '#' : pageFileName(all[idx], idx, all)+hash;
    return tag.replace(/href="page:[^"]*"/, () => `href="${href}"`).replace(/\s+target="[^"]*"/g, '');
  });
}

function buildPageHtml(page: SitePageLike, all: SitePageLike[], cssFile: string, meta?: ProjectMeta): string {
  const blocks = page.blocks || [];
  const pageSettings = page.page || {};
  const layout = pageLayout(pageSettings.layout);
  const body = blocks.map(block => renderPlacedBlock(themedBlock(navigationBlock(block, all), meta?.design))).join('\n      ');
  const minHeight = pageMinimumHeight(blocks);

  const bgColor = pageSettings?.backgroundColor || '#ffffff';
  const bgImageSrc = String(pageSettings?.backgroundImageSrc || '');
  const bgImageName = String(pageSettings?.backgroundImageFileName || '');
  const bgImagePath = bgImageName || isAssetSrc(bgImageSrc) ? assetSrc(bgImageSrc, bgImageName) : bgImageSrc;
  const bgImage = bgImagePath ? `url('${escapeAttr(bgImagePath)}')` : 'none';
  const bgSize = pageSettings?.backgroundSize || 'cover';
  const bgRepeat = bgSize === 'auto' ? 'repeat' : 'no-repeat';
  const canvasClass = isDarkColor(bgColor) ? ' sb-dark-page' : '';
  const globalWidgetClass = pageSettings?.useGlobalWidgetColors ? ' sb-global-widget-theme' : '';
  const canvasStyle = `min-height:${layout === 'free' ? `max(100vh, ${minHeight}px, var(--page-content-min, 0px))` : '100vh'};aspect-ratio:16/9;background-color:${escapeAttr(bgColor)};background-image:${bgImage};background-size:${escapeAttr(bgSize)};background-position:center;background-repeat:${bgRepeat};--layout-columns:${layoutColumns(layout)};--layout-gap:${clampDesign(pageSettings.layoutGap,0,100,24)}px;--layout-padding:${clampDesign(pageSettings.layoutPadding,0,100,32)}px;`;
  const widgetThemeStyle = pageSettings?.useGlobalWidgetColors
    ? `--widget-bg:${escapeAttr(pageSettings.widgetBackgroundColor || '#f1f5f9')};--widget-text:${escapeAttr(pageSettings.widgetTextColor || '#1f2937')};`
    : '';

  const musicSrc = String(pageSettings?.backgroundMusicSrc || '');
  const musicName = String(pageSettings?.backgroundMusicFileName || '');
  const musicPath = musicName || isAssetSrc(musicSrc) ? assetSrc(musicSrc, musicName) : musicSrc;
  const musicAutoplay = pageSettings?.backgroundMusicAutoplay === true;
  const musicLoop = pageSettings?.backgroundMusicLoop !== false;
  const music = musicPath
    ? `\n    <audio id="sb-background-music"${musicAutoplay ? ' autoplay' : ''}${musicLoop ? ' loop' : ''} preload="auto" aria-hidden="true" src="${escapeAttr(musicPath)}" style="display:none;"></audio>`
    : '';
  const musicScript = musicPath && musicAutoplay
    ? `\n  <script>
    (function () {
      var audio = document.getElementById('sb-background-music');
      if (!audio) return;
      if (document.documentElement.dataset.livePreview === 'true') return;
      audio.volume = ${Math.max(0, Math.min(1, Number(pageSettings?.backgroundMusicVolume ?? 50) / 100))};
      function startMusic() { audio.play().catch(function () {}); }
      startMusic();
      document.addEventListener('pointerdown', startMusic, { once: true });
      document.addEventListener('keydown', startMusic, { once: true });
    })();
  </script>`
    : '';

  const needsReveal = hasRevealButton(blocks);
  const needsAnim = hasAnimatedButton(blocks);
  const needsMotion = hasMotion(blocks);
  const needsCatalogInteractions = blocks.some((b) => ['tabsBlock', 'carouselBlock', 'countdownTimer', 'modalPopup', 'drawerBlock', 'copyToClipboard', 'toggleSwitch', 'dinosaurGame', 'calendarWidget', 'viewer360'].includes(b.type));
  const catalogScript = needsCatalogInteractions ? `
  <script>
    (function () {
      document.querySelectorAll('[data-sb-tabs]').forEach(function (tabs) {
        tabs.addEventListener('click', function (event) {
          var button = event.target.closest('[data-tab]');
          if (!button) return;
          var index = button.getAttribute('data-tab');
          tabs.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('is-active', b === button); });
          tabs.querySelectorAll('[data-tab-content]').forEach(function (content) { content.hidden = content.getAttribute('data-tab-content') !== index; });
        });
      });
      document.querySelectorAll('[data-calendar]').forEach(function (calendar) {
        var year = Number(calendar.getAttribute('data-calendar-year')), month = Number(calendar.getAttribute('data-calendar-month'));
        var events = JSON.parse(calendar.getAttribute('data-calendar-events') || '[]');
        var label = calendar.querySelector('[data-calendar-label]'), grid = calendar.querySelector('[data-calendar-grid]'), eventBox = calendar.querySelector('[data-calendar-event-box]');
        function draw() {
          var days = new Date(year, month + 1, 0).getDate(), first = new Date(year, month, 1).getDay(), html = '';
          for (var i = 0; i < first; i++) html += '<span></span>';
          for (var day = 1; day <= days; day++) { var key = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'); html += '<button type="button" class="sb-gen-calendar-day" data-calendar-day="' + key + '">' + day + '</button>'; }
           grid.innerHTML = html;
           grid.querySelectorAll('[data-calendar-day]').forEach(function (button) {
             button.classList.toggle('has-event', events.some(function (item) { return item.date === button.getAttribute('data-calendar-day'); }));
           });
           eventBox.hidden = true;
           label.textContent = new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        }
        calendar.addEventListener('click', function (event) {
          if (event.target.closest('[data-calendar-prev]')) { month--; if (month < 0) { month = 11; year--; } draw(); }
          if (event.target.closest('[data-calendar-next]')) { month++; if (month > 11) { month = 0; year++; } draw(); }
          var day = event.target.closest('[data-calendar-day]');
          if (day) {
            calendar.querySelectorAll('.sb-gen-calendar-day').forEach(function (item) { item.classList.toggle('is-selected', item === day); });
            var selectedEvent = events.find(function (item) { return item.date === day.getAttribute('data-calendar-day'); });
            eventBox.hidden = !selectedEvent;
            eventBox.replaceChildren();
            if (selectedEvent) {
              var title = document.createElement('strong');
              title.textContent = selectedEvent.title || 'Event';
              eventBox.appendChild(title);
              if (selectedEvent.text) {
                var text = document.createElement('span');
                text.textContent = selectedEvent.text;
                eventBox.appendChild(text);
              }
            }
          }
        });
      });
      document.querySelectorAll('.sb-gen-360').forEach(function (viewer) {
        var image = viewer.querySelector('img'), startX = 0, startLeft = 0, dragging = false;
        image.style.left = '0%';
        viewer.addEventListener('pointerdown', function (event) { dragging = true; startX = event.clientX; startLeft = parseFloat(image.style.left) || 0; viewer.setPointerCapture(event.pointerId); });
        viewer.addEventListener('pointermove', function (event) { if (!dragging) return; var delta = (event.clientX - startX) / Math.max(1, viewer.clientWidth) * 100; image.style.left = Math.max(-50, Math.min(50, startLeft + delta)) + '%'; });
        viewer.addEventListener('pointerup', function () { dragging = false; });
        viewer.addEventListener('pointercancel', function () { dragging = false; });
      });
      document.querySelectorAll('[data-sb-carousel]').forEach(function (carousel) {
        var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-carousel-slide]'));
        var current = 0;
        function show(index) {
          current = (index + slides.length) % slides.length;
          slides.forEach(function (slide, i) { slide.hidden = i !== current; });
          var count = carousel.querySelector('[data-carousel-count]');
          if (count) count.textContent = (current + 1) + ' / ' + slides.length;
        }
        carousel.querySelector('[data-carousel-prev]')?.addEventListener('click', function () { show(current - 1); });
        carousel.querySelector('[data-carousel-next]')?.addEventListener('click', function () { show(current + 1); });
      });
      document.querySelectorAll('[data-countdown]').forEach(function (counter) {
        var target = new Date(counter.getAttribute('data-countdown')).getTime();
        if (!isFinite(target)) return;
        function update() {
          var total = Math.max(0, Math.floor((target - Date.now()) / 1000));
          var days = Math.floor(total / 86400), hours = Math.floor((total % 86400) / 3600), minutes = Math.floor((total % 3600) / 60), seconds = total % 60;
          counter.textContent = days + 'd ' + String(hours).padStart(2, '0') + 'h ' + String(minutes).padStart(2, '0') + 'm ' + String(seconds).padStart(2, '0') + 's';
        }
        update(); setInterval(update, 1000);
      });
      document.addEventListener('click', function (event) {
        var open = event.target.closest('[data-dialog-open]');
        if (open) { var dialog = document.getElementById(open.getAttribute('data-dialog-open')); if (dialog) dialog.hidden = false; }
        var close = event.target.closest('[data-dialog-close]');
        if (close) { var target = document.getElementById(close.getAttribute('data-dialog-close')); if (target) target.hidden = true; }
        var copy = event.target.closest('[data-copy-text]');
        if (copy) {
          var value = copy.getAttribute('data-copy-text') || '';
          var done = function () { var old = copy.textContent; copy.textContent = 'Copied!'; setTimeout(function () { copy.textContent = old; }, 1200); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(done).catch(function () {});
          else {
            var area = document.createElement('textarea');
            area.value = value; area.style.position = 'fixed'; area.style.opacity = '0';
            document.body.appendChild(area); area.select();
            try { document.execCommand('copy'); done(); } catch (e) {}
            area.remove();
          }
        }
        var toggle = event.target.closest('[data-toggle]');
        if (toggle) {
          var on = toggle.classList.toggle('is-on');
          toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
          var label = toggle.querySelector('[data-toggle-label]');
          if (label) label.textContent = on ? (toggle.getAttribute('data-on-label') || 'On') : (toggle.getAttribute('data-off-label') || 'Off');
        }
      });
      document.querySelectorAll('[data-dino]').forEach(function (canvas) {
        var ctx = canvas.getContext('2d'), status = canvas.parentElement.querySelector('[data-dino-status]');
        var ground = 166, x = 70, y = 0, velocity = 0, obstacle = 640, score = 0, high = 0, mode = 'ready', last = performance.now();
        function reset(start) { y = 0; velocity = 0; obstacle = 640; score = 0; mode = start ? 'running' : 'ready'; }
        function jump() { if (mode !== 'running') { reset(true); return; } if (y <= .5) velocity = -720; }
        function runner(px,py) { var stride=Math.floor(performance.now()/120)%2; ctx.fillStyle='#172033'; ctx.beginPath();ctx.arc(px+17,py+7,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f2b28f';ctx.beginPath();ctx.arc(px+18,py+8,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3b241d';ctx.fillRect(px+13,py+2,10,4);ctx.fillStyle='#2563eb';ctx.fillRect(px+11,py+14,14,15);ctx.fillStyle='#f2b28f';ctx.fillRect(px+7,py+16,6,4);ctx.fillRect(px+23,py+17,7,4);ctx.fillStyle='#334155';ctx.fillRect(px+12,py+28,6,9+(stride?2:0));ctx.fillRect(px+20,py+28,6,9+(stride?0:2));ctx.fillStyle='#111827';ctx.fillRect(px+9,py+36+(stride?2:0),10,3);ctx.fillRect(px+20,py+36+(stride?0:2),10,3); }
        function house(px) { var base=ground-2;ctx.fillStyle='#f5f0e8';ctx.fillRect(px,base-52,48,52);ctx.fillStyle='#c2413b';ctx.beginPath();ctx.moveTo(px-7,base-52);ctx.lineTo(px+24,base-78);ctx.lineTo(px+55,base-52);ctx.closePath();ctx.fill();ctx.fillStyle='#7c2d2d';ctx.fillRect(px+19,base-25,11,25);ctx.fillStyle='#60a5fa';ctx.fillRect(px+7,base-42,10,10);ctx.fillRect(px+32,base-42,10,10);ctx.fillStyle='#fbbf24';ctx.fillRect(px+22,base-21,3,3); }
        function draw() {
          ctx.clearRect(0,0,640,200);ctx.fillStyle='#dff3ff';ctx.fillRect(0,0,640,200);ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.arc(545,42,18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b7d5e8';ctx.fillRect(95,55,78,40);ctx.fillRect(190,72,58,23);ctx.fillRect(285,48,70,47);ctx.fillStyle='#8bb3c9';ctx.fillRect(105,66,10,10);ctx.fillRect(130,66,10,10);ctx.fillRect(300,59,10,10);ctx.fillRect(325,59,10,10);ctx.fillStyle='#64748b';ctx.fillRect(0,ground,640,2);ctx.fillStyle='#cbd5e1';for(var i=(score*-13)%40;i<640;i+=40)ctx.fillRect(i,ground+8,20,2);
          runner(x,ground-38-y); if(mode!=='ready') house(obstacle);
           ctx.fillStyle='#64748b'; ctx.font='bold 12px monospace'; ctx.textAlign='right'; ctx.fillText('HI €'+high.toLocaleString('pt-PT')+'  €'+score.toLocaleString('pt-PT'),620,22);
           if(mode!=='running'){ctx.fillStyle='rgba(255,255,255,.82)';ctx.fillRect(145,72,350,58);ctx.fillStyle='#334155';ctx.textAlign='center';ctx.font='bold 16px sans-serif';ctx.fillText(mode==='gameover'?'GAME OVER':mode==='won'?'YOU WIN!':'HABITATION RUN',320,96);ctx.font='12px sans-serif';ctx.fillText(mode==='gameover'?'Click or press Space to restart':mode==='won'?'€300.000 reached · click to play again':'Click or press Space to start',320,116);}
        }
        function tick(now) {
          var dt=Math.min(32,now-last); last=now;
           if(mode==='running'){velocity+=2200*(dt/1000);y=Math.max(0,y-velocity*(dt/1000));if(y===0)velocity=0;obstacle-=(260+(score/10000)*14)*(dt/1000);if(obstacle< -55){score+=10000;high=Math.max(high,score);obstacle=730+Math.random()*180;if(score>=300000)mode='won';}if(obstacle<x+25&&obstacle+55>x+5&&y<38){mode='gameover';}if(status)status.textContent=(mode==='gameover'?'Game over':mode==='won'?'You Win!':'Space / ↑ to jump')+' · €'+score.toLocaleString('pt-PT')+' · HI €'+high.toLocaleString('pt-PT');}
          draw(); requestAnimationFrame(tick);
        }
        canvas.addEventListener('click',jump); canvas.addEventListener('keydown',function(e){if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump();}});
        draw(); requestAnimationFrame(tick);
      });
    })();
  </script>` : '';
  const motionScript = needsMotion ? `
  <script>
    (function(){
      function animateMotion(el){
        if (el.getAttribute('data-motion-trigger') === 'click') return;
        var raw = el.getAttribute('data-motion');
        if(!raw) return;
        try {
          var m = JSON.parse(raw);
          var pts = Array.isArray(m.points) ? m.points : [];
          if(pts.length < 2) return;
          var duration = Math.max(300, Number(m.durationMs)||1000);
          var start = performance.now();
          function tick(now){
            var elapsed = ((now - start) % duration);
            var p1 = pts[0], p2 = pts[pts.length-1];
            for (var i=0;i<pts.length-1;i++){ if (elapsed >= pts[i].t && elapsed <= pts[i+1].t){ p1=pts[i]; p2=pts[i+1]; break; } }
            var span = Math.max(1, (p2.t - p1.t));
            var ratio = Math.min(1, Math.max(0, (elapsed - p1.t) / span));
            var dx = p1.dx + (p2.dx - p1.dx) * ratio;
            var dy = p1.dy + (p2.dy - p1.dy) * ratio;
            el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
            requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        } catch(e){}
      }
       function playOnClick(el){
         var raw = el.getAttribute('data-motion');
         if (!raw) return;
         try {
           var m = JSON.parse(raw), pts = Array.isArray(m.points) ? m.points : [];
           if (pts.length < 2) return;
           var duration = Math.max(100, Number(m.durationMs)||1000), start = performance.now();
           function tick(now){
             var elapsed = Math.min(duration, now-start), p1=pts[0], p2=pts[pts.length-1];
             for (var i=0;i<pts.length-1;i++){ if (elapsed>=pts[i].t && elapsed<=pts[i+1].t){p1=pts[i];p2=pts[i+1];break;} }
             var ratio=Math.min(1,Math.max(0,(elapsed-p1.t)/Math.max(1,p2.t-p1.t)));
             var target=el.querySelector('button, a') || el;
             target.style.transform='translate('+(p1.dx+(p2.dx-p1.dx)*ratio)+'px,'+(p1.dy+(p2.dy-p1.dy)*ratio)+'px)';
             if(elapsed<duration) requestAnimationFrame(tick); else target.style.transform='';
           }
           requestAnimationFrame(tick);
         } catch(e){}
       }
       document.querySelectorAll('[data-motion]').forEach(function(el){
         animateMotion(el);
         if (el.getAttribute('data-motion-trigger') === 'click') {
           el.addEventListener('click', function(e){ if (e.target.closest('button, a')) playOnClick(el); });
         }
       });
    })();
  </script>` : '';
  const revealScript = (needsReveal || needsAnim)
    ? `
  <script>
    (function () {
      function rand(min, max) { return Math.random() * (max - min) + min; }
      function makeParticle(container, text, x, y, dx, dy, size, duration) {
        var el = document.createElement('span');
        el.className = 'sb-anim-particle';
        el.textContent = text;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.fontSize = size + 'px';
        el.style.setProperty('--dx', dx + 'px');
        el.style.setProperty('--dy', dy + 'px');
        el.style.setProperty('--dur', duration + 'ms');
        container.appendChild(el);
        setTimeout(function () { el.remove(); }, duration + 50);
      }
      function burst(container, chars, count, spread, sizeMin, sizeMax, durMin, durMax) {
        var rect = container.getBoundingClientRect();
        var cx = rect.width / 2;
        var cy = rect.height / 2;
        for (var i = 0; i < count; i++) {
          var angle = rand(0, Math.PI * 2);
          var dist = rand(spread * 0.2, spread);
          var dx = Math.cos(angle) * dist;
          var dy = Math.sin(angle) * dist - rand(0, spread * 0.2);
          var ch = chars[Math.floor(rand(0, chars.length))];
          makeParticle(container, ch, cx, cy, dx, dy, rand(sizeMin, sizeMax), rand(durMin, durMax));
        }
      }
      function playAnim(target, name) {
        if (!name || name === 'none') return;
        if (name === 'bounce' || name === 'shake' || name === 'pulse' || name === 'glow') {
          target.classList.remove('sb-anim-bounce', 'sb-anim-shake', 'sb-anim-pulse', 'sb-anim-glow');
          void target.offsetWidth;
          target.classList.add('sb-anim-' + name);
          setTimeout(function () { target.classList.remove('sb-anim-' + name); }, 700);
        }
        var host = target.querySelector(':scope > .sb-anim-host');
        if (!host) {
          host = document.createElement('span');
          host.className = 'sb-anim-host';
          target.appendChild(host);
        }
        switch (name) {
          case 'explosion': burst(host, ['●','✦','✸','◆','⬤'], 18, 90, 10, 22, 500, 900); break;
          case 'confetti': burst(host, ['■','●','▲','♦','★','⬟'], 26, 110, 10, 18, 700, 1200); break;
          case 'sparkles': burst(host, ['✦','✧','✨','⋆','✺'], 16, 70, 12, 24, 500, 900); break;
          case 'ripple': {
            var ring = document.createElement('span');
            ring.className = 'sb-anim-ring';
            host.appendChild(ring);
            setTimeout(function () { ring.remove(); }, 700);
            break;
          }
          case 'fireworks':
            burst(host, ['✦','★','●','✸'], 14, 80, 10, 20, 500, 900);
            setTimeout(function(){ burst(host, ['✧','●','✺'], 10, 60, 8, 16, 400, 800); }, 120);
            break;
          case 'hearts': burst(host, ['❤','💖','💕','♥'], 16, 90, 14, 26, 700, 1200); break;
          case 'stars': burst(host, ['★','⭐','✦','✧','✩'], 18, 90, 12, 24, 600, 1000); break;
          case 'shockwave': {
            var ring2 = document.createElement('span');
            ring2.className = 'sb-anim-ring sb-anim-ring-strong';
            host.appendChild(ring2);
            burst(host, ['✦','·','•'], 10, 70, 8, 16, 400, 700);
            setTimeout(function () { ring2.remove(); }, 700);
            break;
          }
          case 'glow': burst(host, ['✨','✦'], 8, 50, 10, 18, 500, 800); break;
        }
      }
      document.addEventListener('click', function (e) {
        var animBtn = e.target.closest('[data-sb-anim]');
        if (animBtn) {
          playAnim(animBtn, animBtn.getAttribute('data-sb-anim'));
          if (animBtn.tagName === 'A' && animBtn.getAttribute('href') && !animBtn.getAttribute('data-sb-toggle')) {
            e.preventDefault();
            var href = animBtn.getAttribute('href');
            var target = animBtn.getAttribute('target');
            setTimeout(function () {
              if (target === '_blank') window.open(href, '_blank', 'noopener');
              else window.location.href = href;
            }, 350);
          }
        }
        var btn = e.target.closest('[data-sb-toggle]');
        if (!btn) return;
        var el = document.getElementById(btn.getAttribute('data-sb-toggle'));
        if (el) el.hidden = !el.hidden;
      });
    })();
  </script>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(page.name || 'My Site')}</title>
  <link rel="stylesheet" href="${escapeAttr(cssFile)}">
</head>
<body>
  <main class="sb-page">
    <div class="sb-canvas sb-layout${canvasClass}${globalWidgetClass}" data-layout="${layout}" style="${canvasStyle}${widgetThemeStyle}">${music}
      ${body || '<p class="sb-empty">This page is empty.</p>'}
    </div>
  </main>${revealScript}${motionScript}${musicScript}${catalogScript}
  <script type="application/json" id="sb-site-config">${JSON.stringify({
    site: all.map(p => p.id).sort().join(':'),
    current: page.id,
    pages: all.map((p, i) => ({ id: p.id, name: p.name, fileName: pageFileName(p, i, all) })),
  }).replace(/</g, '\\u003c')}</script>
  <script>${siteWidgetsScript}</script>
  <script>(${initRichWidgets.toString()})(document);</script>
  <script>(${initWidgetFoundation.toString()})(document);</script>
  <script>(${initPageExtent.toString()})(document.querySelector('.sb-canvas'));</script>
  <script>(${initBuiltForms.toString()})(document);</script>
  <script>(${initTimelines.toString()})(document);</script>
  ${blocks.some(block => block.type === 'dinosaurGame') ? `<script>(${initHabitationRun.toString()})(document);</script>` : ''}
  ${blocks.some(block => block.type === 'auroraPortal') ? `<script>(${initAuroraPortal.toString()})(document);</script>` : ''}
  ${blocks.some(block => SURPRISE_WIDGETS.includes(block.type)) ? `<script>(${initSurpriseWidgets.toString()})(document);</script>` : ''}
  ${blocks.some(block => INTERACTIVE.includes(block.type)) ? `<script>(${initInteractive.toString()})(document);</script>` : ''}
</body>
</html>
`;
  return resolvePageLinks(html, all);
}

function buildCss(): string {
  return `/* SiteCraft exported site */
${widgetEffectsCss}
${richWidgetCss}
${widgetDesignCss}
${surpriseWidgetCss}
${interactiveCss}
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
button, input, select, textarea { font: inherit; color: inherit; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.6;
  color: #1f2937;
  background: #eef2f7;
}
.sb-page {
  width: 100%;
  min-height: 100vh;
  padding: 0;
  overflow: auto;
}
.sb-canvas {
  position: relative;
  width: 100%;
  min-height: 100vh;
  margin: 0;
  background: #ffffff;
  border-radius: 0;
  box-shadow: none;
  overflow: visible;
}
.sb-bg-music { position: absolute; top: 10px; right: 10px; z-index: 50; padding: 6px; background: rgba(255,255,255,0.92); border: 1px solid #dbe3ee; border-radius: 10px; }
.sb-dark-page .sb-placed > div,
.sb-dark-page .sb-placed > section,
.sb-dark-page .sb-placed > article,
.sb-dark-page .sb-placed > form,
.sb-dark-page .sb-placed > nav,
.sb-dark-page .sb-placed > .sb-gen {
  background: #374151 !important;
  border-color: #596579 !important;
}
.sb-dark-page .sb-placed > div,
.sb-dark-page .sb-placed > div *:not(img):not(video):not(audio),
.sb-dark-page .sb-placed > section,
.sb-dark-page .sb-placed > section *:not(img):not(video):not(audio),
.sb-dark-page .sb-placed > article,
.sb-dark-page .sb-placed > article *:not(img):not(video):not(audio),
.sb-dark-page .sb-placed > form,
.sb-dark-page .sb-placed > form *:not(img):not(video):not(audio),
.sb-dark-page .sb-placed > nav,
.sb-dark-page .sb-placed > nav *:not(img):not(video):not(audio) {
  color: #ffffff !important;
}
.sb-dark-page .sb-placed a { color: #bfdbfe !important; }
.sb-gen { border: 1px solid rgba(148,163,184,.35); border-radius: 12px; padding: 18px; overflow-wrap: anywhere; }
.sb-gen-title { font-size: 22px; font-weight: 800; margin-bottom: 8px; line-height: 1.2; }
.sb-gen-text { white-space: pre-wrap; margin-bottom: 10px; }
.sb-gen-btn { display: inline-block; padding: 10px 16px; border: 0; background: var(--sb-gen-accent,#2563eb); color: #fff; border-radius: 8px; font-weight: 700; cursor: pointer; }
.sb-gen-toggle { display: inline-flex; align-items: center; gap: 10px; border: 0; background: transparent; color: inherit; cursor: pointer; font: inherit; font-weight: 700; padding: 4px 0; }
.sb-gen-toggle-track { width: 48px; height: 26px; padding: 3px; border-radius: 999px; background: #94a3b8; }
.sb-gen-toggle.is-on .sb-gen-toggle-track { background: var(--sb-gen-accent,#2563eb); }
.sb-gen-toggle-thumb { display: block; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform .2s ease; }
.sb-gen-toggle.is-on .sb-gen-toggle-thumb { transform: translateX(22px); }
.sb-gen-bar-chart { display: grid; gap: 12px; }
.sb-gen-bar-row { display: grid; grid-template-columns: minmax(70px,120px) 1fr 42px; align-items: center; gap: 10px; }
.sb-gen-bar-track { height: 14px; overflow: hidden; border-radius: 999px; background: rgba(148,163,184,.25); }
.sb-gen-bar-track span { display: block; height: 100%; border-radius: inherit; }
.sb-gen-360 { position: relative; height: 280px; overflow: hidden; border-radius: 10px; background: #0f172a; cursor: grab; touch-action: pan-y; }
.sb-gen-360:active { cursor: grabbing; }
.sb-gen-360 img { position: absolute; top: 0; left: 50%; width: 200%; max-width: none; height: 100%; object-fit: cover; user-select: none; pointer-events: none; }
.sb-gen-360-hint { position: absolute; right: 10px; bottom: 10px; padding: 5px 8px; border-radius: 6px; background: rgba(15,23,42,.7); color: #fff; font-size: 11px; }
.sb-instagram { display: grid; gap: 10px; }
.sb-instagram-frame { width: 100%; min-height: 430px; border: 0; border-radius: 10px; background: #fff; }
.sb-instagram-link { justify-self: start; }
.sb-gen-dino-canvas { display: block; width: 100%; height: auto; min-height: 150px; border: 1px solid #cbd5e1; border-radius: 10px; background: #f5fbff; cursor: pointer; outline: none; image-rendering: pixelated; }
.sb-gen-dino-canvas:focus { box-shadow: 0 0 0 3px rgba(37,99,235,.2); }
.sb-dark-page .sb-placed input,
.sb-dark-page .sb-placed textarea,
.sb-dark-page .sb-placed select {
  background: #1f2937 !important;
  color: #ffffff !important;
  border-color: #6b7280 !important;
}
.sb-placed {
  position: absolute;
  padding: 8px;
}
.sb-heading { margin: 0 0 8px; line-height: 1.2; font-weight: 700; }
.sb-h1 { font-size: 42px; }
.sb-h2 { font-size: 32px; }
.sb-h3 { font-size: 24px; }
.sb-text { margin: 0; white-space: normal; word-wrap: break-word; }
.sb-link { color: #2563eb; text-decoration: underline; }
.sb-image-wrap { display: flex; width: 100%; }
.sb-image {
  display: block;
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}
.sb-image-placeholder,
.sb-video-placeholder {
  padding: 32px;
  border: 2px dashed #d1d5db;
  border-radius: 10px;
  color: #6b7280;
  text-align: center;
  background: #f9fafb;
}
.sb-video-wrap { width: 100%; }
.sb-video {
  display: block;
  width: 100%;
  max-width: 100%;
  border-radius: 10px;
  background: #000;
}
.sb-video-embed {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%;
  height: 0;
  overflow: hidden;
  border-radius: 10px;
  background: #000;
}
.sb-video-embed iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.sb-button-row { display: flex; width: 100%; }
.sb-button {
  display: inline-block;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  line-height: 1.2;
  transition: filter 0.15s ease;
}
.sb-button:hover { filter: brightness(0.95); }
.sb-reveal { margin-top: 16px; }
.sb-reveal[hidden] { display: none !important; }
.sb-divider { width: 100%; margin: 8px 0; }
.sb-spacer { width: 100%; }
.sb-empty { color: #6b7280; text-align: center; padding: 40px 0; margin: 0; }

/* Block animations */
.sb-anim-fade-in { animation: sbFadeIn .7s ease both; }
.sb-anim-slide-up { animation: sbSlideUp .7s ease both; }
.sb-anim-slide-down { animation: sbSlideDown .7s ease both; }
.sb-anim-slide-left { animation: sbSlideLeft .7s ease both; }
.sb-anim-slide-right { animation: sbSlideRight .7s ease both; }
.sb-anim-zoom-in { animation: sbZoomIn .6s ease both; }
.sb-anim-bounce { animation: sbBounceIn .8s ease both; }
.sb-anim-pop { animation: sbPopIn .5s ease both; }
.sb-anim-blur-in { animation: sbBlurIn .8s ease both; }
.sb-anim-flip-in { animation: sbFlipIn .8s ease both; transform-origin: center; }
.sb-anim-float { animation: sbFloatY 3s ease-in-out infinite; }
@keyframes sbFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes sbSlideUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }
@keyframes sbSlideDown { from { opacity: 0; transform: translateY(-28px); } to { opacity: 1; transform: translateY(0); } }
@keyframes sbSlideLeft { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: translateX(0); } }
@keyframes sbSlideRight { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: translateX(0); } }
@keyframes sbZoomIn { from { opacity: 0; transform: scale(.85); } to { opacity: 1; transform: scale(1); } }
@keyframes sbBounceIn { 0%{opacity:0; transform:scale(.8)} 60%{opacity:1; transform:scale(1.05)} 100%{transform:scale(1)} }
@keyframes sbPopIn { 0%{opacity:0; transform:scale(.6)} 80%{transform:scale(1.04)} 100%{opacity:1; transform:scale(1)} }
@keyframes sbBlurIn { from { opacity:0; filter: blur(8px); } to { opacity:1; filter: blur(0); } }
@keyframes sbFlipIn { from { opacity:0; transform: perspective(600px) rotateX(30deg); } to { opacity:1; transform: perspective(600px) rotateX(0); } }
@keyframes sbFloatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
/* More widgets batch */
.sb-banner{position:relative;border-radius:16px;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:32px}.sb-banner-inner{position:relative;text-align:center;max-width:700px}
.sb-split{display:flex;gap:24px;align-items:center;padding:16px;border-radius:14px;flex-wrap:wrap}.sb-split-media,.sb-split-text{flex:1;min-width:240px}.sb-split-media{min-height:260px;background:#f3f6fa;border-radius:12px;overflow:hidden}.sb-split-img{width:100%;height:100%;min-height:260px;object-fit:cover;display:block}.sb-split-placeholder{min-height:260px;display:flex;align-items:center;justify-content:center;color:#94a3b8}.sb-split-title{margin:0 0 12px;font-size:32px;line-height:1.2;color:#111827}.sb-split-p{margin:0 0 18px;font-size:16px;color:#4b5563;line-height:1.8;white-space:pre-wrap}
.sb-feature-grid{display:grid;gap:16px}.sb-feature-card{padding:20px;border:1px solid #e5eaf1;border-radius:14px;background:#fff}.sb-feature-icon{font-size:28px;margin-bottom:10px}.sb-feature-title{font-size:18px;font-weight:700;color:#111827;margin-bottom:6px}.sb-feature-text{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-event{border:1px solid #e5eaf1;border-radius:14px;background:#fff;padding:20px}.sb-event-badge{display:inline-block;padding:4px 10px;background:#eef4ff;color:#2563eb;border-radius:999px;font-size:12px;font-weight:700;margin-bottom:10px}.sb-event-title{font-size:22px;font-weight:800;color:#111827;margin-bottom:10px}.sb-event-meta{font-size:14px;color:#374151;display:grid;gap:4px;margin-bottom:10px}.sb-event-desc{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-skillbars{display:grid;gap:14px}.sb-skill-label{display:flex;justify-content:space-between;font-size:14px;font-weight:600;color:#374151;margin-bottom:6px}
.sb-portfolio-cat{font-size:12px;color:#2563eb;font-weight:700;text-transform:uppercase;margin-bottom:6px}.sb-blog-date{font-size:12px;color:#6b7280;margin-bottom:6px}
.sb-author{display:flex;gap:16px;align-items:center;padding:20px;border:1px solid #e5eaf1;border-radius:14px;background:#fff}.sb-author-avatar{width:72px;height:72px;border-radius:999px;object-fit:cover;flex-shrink:0}.sb-author-avatar-fallback{background:#e5e7eb;display:flex;align-items:center;justify-content:center;color:#6b7280;font-weight:700}.sb-author-name{font-size:18px;font-weight:800;color:#111827;margin-bottom:4px}.sb-author-bio{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-quote-photo{padding:24px;border:1px solid #e5eaf1;border-radius:14px;background:#fff}.sb-quote-photo-text{margin:0 0 16px;font-size:18px;line-height:1.8;color:#1f2937;white-space:pre-wrap}.sb-quote-photo-meta{display:flex;gap:12px;align-items:center}.sb-quote-avatar{width:48px;height:48px;border-radius:999px;object-fit:cover;flex-shrink:0}.sb-quote-avatar-fallback{background:#e5e7eb}
.sb-coupon{padding:16px 20px;border-radius:12px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;font-weight:700}.sb-coupon-code{padding:6px 12px;background:rgba(255,255,255,.7);border:1px dashed currentColor;border-radius:8px;font-family:ui-monospace,monospace}
/* Extra blocks */
.sb-slider{position:relative;border:1px solid #e5eaf1;border-radius:12px;overflow:hidden;background:#000}.sb-slide img{width:100%;height:320px;object-fit:cover;display:block}.sb-slide-empty{height:260px;display:flex;align-items:center;justify-content:center;color:#94a3b8;background:#f3f6fa}.sb-slider-caption{padding:10px 12px;background:#fff;font-size:14px;color:#374151;text-align:center}.sb-slider-btn{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:999px;border:none;background:rgba(255,255,255,.9);cursor:pointer;font-size:22px;line-height:1}.sb-slider-btn.prev{left:10px}.sb-slider-btn.next{right:10px}
.sb-counter{text-align:center;padding:16px}.sb-counter-value{font-size:48px;font-weight:800;line-height:1}.sb-counter-label{margin-top:10px;font-size:15px;color:#6b7280;font-weight:600}
.sb-callout{border:1px solid #dbeafe;border-radius:14px;padding:24px;display:flex;gap:16px;align-items:flex-start}.sb-callout-icon{font-size:30px}.sb-callout-title{font-size:20px;font-weight:800;color:#111827;margin-bottom:6px}.sb-callout-text{font-size:15px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-cookie{padding:14px 18px;border-radius:12px;display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap}.sb-cookie-btn{padding:9px 14px;background:#fff;color:#111827;border:none;border-radius:8px;font-weight:700;cursor:pointer}
/* More pro widgets */
.sb-map{border-radius:10px;overflow:hidden;border:1px solid #e5eaf1;background:#f8fafc}.sb-whatsapp{display:inline-block;padding:12px 20px;background:#16a34a;color:#fff;border-radius:10px;text-decoration:none;font-weight:700}.sb-badge{display:inline-block;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.04em}.sb-section-title-h{margin:0 0 8px;font-size:34px;line-height:1.2;font-weight:800}.sb-section-title-sub{margin:0;font-size:16px;color:#6b7280;line-height:1.7}.sb-services{display:grid;gap:12px}.sb-service{padding:16px;border:1px solid #e5eaf1;border-radius:12px;background:#fff}.sb-service-title{font-weight:700;font-size:17px;color:#111827;margin-bottom:6px}.sb-service-text{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
/* Extra widgets */
.sb-alert{padding:16px;border-radius:12px}.sb-alert-title{font-weight:800;margin-bottom:6px}.sb-alert-text{line-height:1.7;white-space:pre-wrap}
.sb-logo-cloud{text-align:center}.sb-logo-cloud-title{font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.06em;margin-bottom:14px}.sb-logo-cloud-items{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}.sb-logo-cloud-item{padding:12px 20px;background:#f8fafc;border:1px solid #e5eaf1;border-radius:10px;color:#475569;font-weight:700}
.sb-timeline{display:flex;flex-direction:column}.sb-timeline-item{display:flex;gap:14px}.sb-timeline-rail{display:flex;flex-direction:column;align-items:center}.sb-timeline-dot{width:14px;height:14px;border-radius:999px;margin-top:4px}.sb-timeline-line{width:2px;flex:1;background:#dbe3ee;min-height:28px}.sb-timeline-body{padding-bottom:18px}.sb-timeline-title{font-weight:700;color:#111827;margin-bottom:4px}.sb-timeline-text{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-rating{padding:20px;border:1px solid #e5eaf1;border-radius:14px;background:#fff}.sb-rating-stars{font-size:24px;color:#f59e0b;margin-bottom:8px}.sb-rating-title{font-weight:700;font-size:18px;color:#111827;margin-bottom:6px}.sb-rating-text{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-hours,.sb-contact-details{padding:20px;border:1px solid #e5eaf1;border-radius:14px;background:#fff}.sb-hours-title,.sb-contact-details-title{font-weight:800;font-size:18px;margin-bottom:12px;color:#111827}.sb-hours-row,.sb-contact-row{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:4px 0}.sb-hours-day,.sb-contact-label{font-weight:600;color:#374151}
.sb-imagelink{display:flex}.sb-imagelink-a{display:block}
.sb-newsletter{border:1px solid #e5eaf1;border-radius:14px;padding:24px;text-align:center}.sb-newsletter-title{font-size:24px;font-weight:800;color:#111827;margin-bottom:8px}.sb-newsletter-text{font-size:15px;color:#4b5563;margin-bottom:16px}.sb-newsletter-form{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
/* Pro widgets */
.sb-hero{padding:48px 32px;border-radius:16px}.sb-hero-title{margin:0 0 14px;font-size:42px;line-height:1.15;font-weight:800}.sb-hero-sub{margin:0 0 24px;font-size:18px;line-height:1.7;opacity:.92}.sb-hero-btn{display:inline-block;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:700}
.sb-testimonial{padding:24px;border:1px solid #e5eaf1;border-radius:14px;background:#fff;box-shadow:0 2px 8px rgba(15,23,42,.05)}.sb-testimonial-stars{color:#f59e0b;font-size:20px;margin-bottom:10px}.sb-testimonial-quote{margin:0 0 14px;font-size:17px;line-height:1.8;color:#1f2937}.sb-testimonial-name{font-weight:700;color:#111827}.sb-testimonial-role{font-size:13px;color:#6b7280}
.sb-pricing{border:1px solid #e5eaf1;border-radius:16px;padding:24px;background:#fff}.sb-pricing.is-highlight{border:2px solid #2563eb;box-shadow:0 8px 24px rgba(37,99,235,.12)}.sb-pricing-badge{display:inline-block;background:#e8f0ff;color:#2563eb;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;margin-bottom:10px}.sb-pricing-plan{font-size:18px;font-weight:700;color:#111827}.sb-pricing-price{margin:10px 0 16px}.sb-pricing-amount{font-size:36px;font-weight:800;color:#111827}.sb-pricing-period{color:#6b7280}.sb-pricing-features{display:flex;flex-direction:column;gap:8px;margin-bottom:18px}.sb-pricing-feature{font-size:14px;color:#374151}.sb-pricing-btn{display:block;text-align:center;padding:11px 14px;border-radius:10px;background:#f3f4f6;color:#111827;text-decoration:none;font-weight:700}.sb-pricing-btn.is-highlight{background:#2563eb;color:#fff}
.sb-stats{display:grid;gap:16px;padding:10px 0}.sb-stat{text-align:center;padding:10px}.sb-stat-value{font-size:34px;font-weight:800}.sb-stat-label{margin-top:6px;font-size:14px;color:#6b7280;font-weight:600}
.sb-contact{border:1px solid #e5eaf1;border-radius:14px;padding:24px}.sb-contact-title{margin:0 0 16px;font-size:24px;color:#111827}.sb-contact-form{display:grid;gap:10px}.sb-input{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:8px;font:inherit}.sb-textarea{min-height:100px;resize:vertical}.sb-contact-btn{padding:11px 16px;background:#2563eb;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer}
.sb-cta{padding:28px 24px;border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.sb-cta-title{font-size:28px;font-weight:800;margin-bottom:6px}.sb-cta-btn{background:#fff;color:#111827;padding:11px 18px;border-radius:10px;text-decoration:none;font-weight:700}
.sb-text-divider{display:flex;align-items:center;gap:14px}.sb-text-divider-line{flex:1;height:1px;background:#d1d5db}.sb-text-divider-text{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.sb-table-wrap{overflow:auto;border:1px solid #e5eaf1;border-radius:10px}.sb-table{width:100%;border-collapse:collapse;font-size:14px}.sb-table th,.sb-table td{text-align:left;padding:10px 12px;border-bottom:1px solid #eef2f7}.sb-table th{background:#f8fafc}
.sb-announcement{padding:12px 16px;border-radius:10px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:14px;font-weight:600}
.sb-team{border:1px solid #e5eaf1;border-radius:14px;overflow:hidden;background:#fff;text-align:center}.sb-team-photo{width:100%;height:220px;object-fit:cover;display:block}.sb-team-photo-placeholder{height:180px;background:#f3f6fa;display:flex;align-items:center;justify-content:center;color:#94a3b8}.sb-team-body{padding:16px}.sb-team-name{font-size:18px;font-weight:700;color:#111827}.sb-team-role{font-size:13px;color:#2563eb;font-weight:600;margin:4px 0 8px}.sb-team-bio{font-size:14px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
/* More widgets */
.sb-icontext-icon{font-size:34px;margin-bottom:8px}.sb-icontext-title{font-size:20px;font-weight:700;margin-bottom:6px}.sb-icontext-text{font-size:15px;line-height:1.7;white-space:pre-wrap;color:#4b5563}
.sb-imagecaption{display:flex;flex-direction:column}.sb-image-caption{margin-top:8px;font-size:13px;color:#6b7280}
.sb-gallery{display:grid;gap:10px}.sb-gallery-item{min-height:90px;background:#f3f6fa;border-radius:8px;overflow:hidden;border:1px solid #e5eaf1}.sb-gallery-item img{width:100%;height:120px;object-fit:cover;display:block}.sb-gallery-empty{display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:12px}
.sb-faq{display:flex;flex-direction:column;gap:10px}.sb-faq-item{border:1px solid #e5eaf1;border-radius:10px;padding:10px 12px;background:#fff}.sb-faq-q{cursor:pointer;font-weight:700}.sb-faq-a{margin-top:8px;color:#4b5563;line-height:1.7;white-space:pre-wrap}
.sb-social{display:flex;gap:10px;flex-wrap:wrap}.sb-social-link{padding:10px 14px;border-radius:999px;background:#eef4ff;color:#2563eb;text-decoration:none;font-weight:600;font-size:14px}
.sb-progress-label{display:flex;justify-content:space-between;margin-bottom:6px;font-size:14px;color:#374151;font-weight:600}.sb-progress-track{width:100%;height:14px;border-radius:999px;overflow:hidden}.sb-progress-fill{height:100%;border-radius:999px}
.sb-code{background:#0f172a;color:#e5eefb;border-radius:10px;overflow:hidden;border:1px solid #1e293b}.sb-code-lang{padding:8px 12px;background:#111c33;color:#93a7c8;font-size:12px;font-weight:700}.sb-code-pre{margin:0;padding:14px;overflow:auto;font-size:13px;line-height:1.7;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap}
.sb-nav{display:flex;gap:18px;flex-wrap:wrap;padding:14px 16px;border:1px solid #e5eaf1;border-radius:10px}.sb-nav-link{text-decoration:none;font-weight:600;font-size:14px}
.sb-footer{padding:20px 18px;border-radius:10px}.sb-footer-text{font-size:14px;margin-bottom:10px}.sb-footer-links{display:flex;gap:14px;flex-wrap:wrap}.sb-footer-links a{opacity:.85;font-size:13px}
.sb-feature-list{display:flex;flex-direction:column;gap:10px}.sb-feature-item{display:flex;gap:10px;align-items:flex-start;line-height:1.6}.sb-feature-check{color:#16a34a;font-weight:800}
${genericWidgetCss}
${widgetFoundationCss}
${widgetIdentityCss}
/* Automatic high contrast for dark page backgrounds */
.sb-dark-page .sb-placed {
  color: #ffffff !important;
}
.sb-dark-page .sb-placed > *,
.sb-dark-page .sb-placed > * *:not(img):not(video):not(audio) {
  color: #ffffff !important;
}
.sb-dark-page .sb-placed > * {
  background: #374151 !important;
  border-color: #596579 !important;
}
.sb-dark-page .sb-placed a { color: #bfdbfe !important; }
.sb-global-widget-theme .sb-placed > *,
.sb-global-widget-theme .sb-placed > * * {
  color: var(--widget-text, #1f2937) !important;
}
.sb-global-widget-theme .sb-placed > * {
  background: var(--widget-bg, #f1f5f9) !important;
  border-color: color-mix(in srgb, var(--widget-text, #1f2937) 22%, transparent) !important;
}
.sb-global-widget-theme .sb-placed > * > * {
  border-color: color-mix(in srgb, var(--widget-text, #1f2937) 22%, transparent) !important;
}
/* QoL widgets */
.sb-backtotop{padding:12px 18px;border:none;border-radius:10px;font-weight:700;cursor:pointer}
.sb-whatsapp-float{display:inline-flex;align-items:center;gap:8px;padding:12px 18px;background:#16a34a;color:#fff;border-radius:999px;text-decoration:none;font-weight:700;box-shadow:0 8px 20px rgba(22,163,74,.25)}
.sb-share-title{font-size:13px;font-weight:700;color:#6b7280;margin-bottom:10px}.sb-share-row{display:flex;gap:8px;flex-wrap:wrap}.sb-share-btn{padding:9px 12px;border-radius:8px;background:#f3f6fa;border:1px solid #dbe3ee;color:#334155;text-decoration:none;font-size:13px;font-weight:600}
.sb-pricemenu,.sb-infolist{padding:20px;border:1px solid #e5eaf1;border-radius:14px;background:#fff}.sb-pricemenu-title{font-size:24px;font-weight:800;color:#111827;margin-bottom:14px}.sb-pricemenu-item{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;padding:10px 0}.sb-pricemenu-name{font-weight:700;color:#1f2937}.sb-pricemenu-desc{font-size:13px;color:#6b7280;margin-top:4px}.sb-pricemenu-price{font-weight:800;color:#2563eb;white-space:nowrap}
.sb-infolist-title{font-size:20px;font-weight:800;color:#111827;margin-bottom:14px}.sb-infolist-item{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}.sb-infolist-icon{font-size:20px;line-height:1}.sb-infolist-label{font-size:12px;color:#6b7280;font-weight:700;text-transform:uppercase}.sb-infolist-value{font-size:14px;color:#1f2937;margin-top:2px;white-space:pre-wrap}
/* New widgets */
.sb-list { margin: 0; padding-left: 24px; line-height: 1.8; }
.sb-quote { margin: 0; padding: 14px 18px; border-left: 4px solid #93b8ff; background: #f8fbff; border-radius: 0 8px 8px 0; }
.sb-quote-text { margin: 0; font-size: 18px; line-height: 1.7; font-style: italic; }
.sb-quote-author { margin-top: 10px; font-size: 14px; color: #6b7280; }
.sb-link-row { display: flex; width: 100%; }
.sb-link-block { text-decoration: underline; font-weight: 600; }
.sb-box { border-radius: 12px; padding: 18px; }
.sb-box-title { font-weight: 700; font-size: 18px; margin-bottom: 8px; }
.sb-box-text { font-size: 15px; line-height: 1.7; white-space: pre-wrap; }
.sb-emoji { display: flex; line-height: 1; }
.sb-audio { padding: 14px; background: #f8fafc; border: 1px solid #e5eaf1; border-radius: 10px; }
.sb-audio-title { font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 8px; }
.sb-embed { width: 100%; overflow: hidden; border-radius: 8px; }
.sb-marquee { overflow: hidden; white-space: nowrap; width: 100%; }
.sb-marquee-inner { display: inline-block; padding-left: 100%; animation: sb-marquee linear infinite; font-weight: 600; }
@keyframes sb-marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }
.sb-card { border: 1px solid #e5eaf1; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 8px rgba(15,23,42,0.06); }
.sb-card-image { width: 100%; height: 180px; object-fit: cover; display: block; }
.sb-card-image-placeholder { height: 140px; background: #f3f6fa; display:flex; align-items:center; justify-content:center; color:#94a3b8; }
.sb-card-body { padding: 16px; }
.sb-card-title { font-size: 20px; font-weight: 700; color: #1f2937; margin-bottom: 8px; }
.sb-card-text { font-size: 14px; color: #4b5563; line-height: 1.7; white-space: pre-wrap; margin-bottom: 14px; }
.sb-card-button { display: inline-block; padding: 9px 16px; background: #2563eb; color: #fff; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; }
.sb-animtext { display: block; font-weight: 700; line-height: 1.25; white-space: pre-wrap; }
.sb-animtext-fade { animation: sb-fade-in 1s ease both; }
.sb-animtext-slide { animation: sb-slide-up 0.8s ease both; }
.sb-animtext-bounce { animation: sb-bounce 1s ease both; }
.sb-animtext-typewriter { overflow: hidden; white-space: nowrap; border-right: 2px solid currentColor; animation: sb-typewriter 2.5s steps(30,end) 1 both, sb-caret .7s step-end infinite; }
.sb-animtext-rainbow { background: linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444); background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent !important; animation: sb-rainbow 4s linear infinite; }
.sb-animtext-pulse { animation: sb-pulse 1.5s ease-in-out infinite; }
.sb-animtext-zoom { animation: sb-zoom-in 0.7s ease both; }
@keyframes sb-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes sb-slide-up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
@keyframes sb-zoom-in { from { opacity: 0; transform: scale(0.85); } to { opacity: 1; transform: scale(1); } }
@keyframes sb-typewriter { from { width: 0; } to { width: 100%; } }
@keyframes sb-caret { 50% { border-color: transparent; } }
@keyframes sb-rainbow { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }

/* Click animations */
.sb-button { position: relative; overflow: visible; }
.sb-anim-host { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.sb-anim-particle { position: absolute; transform: translate(-50%, -50%); animation: sb-particle-fly var(--dur, 800ms) ease-out forwards; pointer-events: none; user-select: none; line-height: 1; }
@keyframes sb-particle-fly {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(0.4); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.1); }
}
.sb-anim-ring { position: absolute; left: 50%; top: 50%; width: 20px; height: 20px; border: 2px solid rgba(37, 99, 235, 0.7); border-radius: 999px; transform: translate(-50%, -50%); animation: sb-ring 700ms ease-out forwards; pointer-events: none; }
.sb-anim-ring-strong { border-width: 3px; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15); }
@keyframes sb-ring { 0% { opacity: 1; width: 10px; height: 10px; } 100% { opacity: 0; width: 180px; height: 180px; } }
.sb-anim-bounce { animation: sb-bounce 600ms ease; }
@keyframes sb-bounce { 0%{transform:scale(1)}25%{transform:scale(0.92)}50%{transform:scale(1.12)}75%{transform:scale(0.98)}100%{transform:scale(1)} }
.sb-anim-shake { animation: sb-shake 500ms ease; }
@keyframes sb-shake { 0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)} }
.sb-anim-pulse { animation: sb-pulse 600ms ease; }
@keyframes sb-pulse { 0%{transform:scale(1);box-shadow:0 0 0 0 rgba(37,99,235,0.5)}50%{transform:scale(1.08);box-shadow:0 0 0 14px rgba(37,99,235,0)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(37,99,235,0)} }
.sb-anim-glow { animation: sb-glow 700ms ease; }
@keyframes sb-glow { 0%{box-shadow:0 0 0 rgba(255,215,0,0)}40%{box-shadow:0 0 24px rgba(255,215,0,0.9),0 0 48px rgba(255,140,0,0.45)}100%{box-shadow:0 0 0 rgba(255,215,0,0)} }

@media (max-width: 700px) {
  .sb-page { padding: 0; }
  .sb-canvas { min-height: 100vh !important; aspect-ratio: auto !important; padding-bottom: 24px; }
  .sb-placed { position: static; width: auto !important; max-width: 100%; margin: 0 0 16px; }
}
`;
}

let cachedSiteCss: string | undefined;
export function siteCss(): string { return cachedSiteCss ??= scalableFonts(buildCss()) + `
@media (max-width: 560px) { .sb-hide-mobile { display: none !important; } }
@media (min-width: 561px) and (max-width: 1024px) { .sb-hide-tablet { display: none !important; } }
`; }

export function serializeSite(pages: SitePageLike[], meta?: ProjectMeta): { css: string; pages: { fileName: string; html: string }[]; files: { fileName: string; content: string }[] } {
  const css = siteCss() + tokenCss(meta?.design) + siteArtCss(meta?.artDirection) + responsiveCss(pages);
  const htmlPages = pages.map((p, i) => {
    const fileName = pageFileName(p,i,pages), seo = pageSeo(p,fileName,i,meta?.seo);
    return {
    fileName,
    html: buildPageHtml(p, pages, 'styles.css', meta)
      .replace('<html lang="en">', `<html lang="en"${meta?.design.enabled ? ` data-theme="${meta.design.active}"` : ''}>`)
      .replace('class="sb-page', `class="${meta?.design.enabled ? 'sc-token-theme ' : ''}sb-page`)
      .replace(/<main class="([^"]*)">/,(_,classes)=>`<main class="${classes}${meta?.artDirection?' sc-site-design':''}"${Object.entries(artAttributes(meta?.artDirection)).map(([k,v])=>` ${k}="${v}"`).join('')}>`)
      .replace('lang="en"', `lang="${seo.language}"`)
      .replace(/<title>[^<]*<\/title>/, () => `<title>${seo.title}</title>${seo.tags}`),
  }});
  return { css, pages: htmlPages, files: seoFiles(htmlPages.map(p=>p.fileName),meta?.seo) };
}

export function collectProjectAssets(pages: any[], meta: any): { fileName: string }[] {
  const found = new Set(collectAssetFileNames([...pages, { blocks: meta?.components?.flatMap((m: any) => m.blocks) || [], page: {} }]).map(a => a.fileName));
  const visit = (value: any, key = '') => {
    if (typeof value === 'string') {
      if (/FileName$|^fileName$/.test(key) && value) found.add(value);
      if (/^asset:\/\//.test(value)) found.add(decodeURIComponent(value.replace(/^asset:\/\/\/?/, '')));
    } else if (Array.isArray(value)) value.forEach(item => visit(item, key));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => visit(v, k));
  };
  visit(meta);
  return [...found].map(fileName => ({ fileName }));
}

export function collectAssetFileNames(input: any, pageMaybe?: any): { fileName: string }[] {
  const names = new Set<string>();

  const addFromProps = (props: any) => {
    if (!props) return;
    if (typeof props.fileName === 'string' && props.fileName) names.add(props.fileName);
    if (typeof props.imageFileName === 'string' && props.imageFileName) names.add(props.imageFileName);
    if (Array.isArray(props.images)) {
      for (const img of props.images) {
        if (img && typeof img.fileName === 'string' && img.fileName) names.add(img.fileName);
      }
    }
  };

  const collectFromBlocks = (blocks: AnyBlock[], page?: any) => {
    for (const block of (blocks || [])) {
      addFromProps((block as any).props);
      if (getCatalogWidget(block.type)) {
        const items = (block.props as CommonWidgetProps).items;
        if (Array.isArray(items)) items.forEach(addFromProps);
      }
      if ((block as any).type === 'button') {
        const p = (block as any).props as unknown as ButtonProps;
        if (p.reveal && p.reveal.props) addFromProps(p.reveal.props);
      }
    }
    if (page?.backgroundImageFileName) names.add(page.backgroundImageFileName);
    if (page?.backgroundMusicFileName) names.add(page.backgroundMusicFileName);
  };

  // multi-page: array of pages
  if (Array.isArray(input) && input.length > 0 && input[0] && Array.isArray((input[0] as any).blocks)) {
    for (const p of input as any[]) collectFromBlocks(p.blocks || [], p.page || {});
  } else {
    collectFromBlocks((input as AnyBlock[]) || [], pageMaybe);
  }

  return Array.from(names).map((fileName) => ({ fileName }));
}
