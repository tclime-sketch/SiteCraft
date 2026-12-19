import type { AnyBlock, CommonWidgetProps } from '../types/blocks';
import { WIDGET_DESIGNS, foundationCss, widgetColor, WIDGET_TOKENS } from './widgetFoundation';
import { sanitizeUrl } from './linkUrl';
import { richAssetUrl } from './richWidgets';
import { isDarkColor } from './colorContrast';

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const paths: Record<string,string> = {
  action:'M4 12h16M14 6l6 6-6 6', person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 8 0 0 1 16 0',
  product:'M4 7h16l-1 14H5zM8 7V5a4 4 0 0 1 8 0v2', contact:'M3 5h18v14H3zM3 5l9 8 9-8',
  location:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  guarantee:'M12 2l9 4v6c0 6-9 10-9 10S3 18 3 12V6zM8 12l3 3 5-6',
  media:'M3 3h18v18H3zM10 8l7 4-7 4z', code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
  note:'M12 8v5M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  signup:'M3 6h18v14H3zM3 6l9 8 9-8', schedule:'M3 5h18v16H3zM7 2v6M17 2v6M3 11h18',
  qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4h-7z',
};
export const widgetSymbol = (family: string) => `<svg class="sw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[family] || paths.action}"/></svg>`;

/** One canonical renderer for the formerly generic catalog, used in both paths. */
export function renderDesignedWidget(block: AnyBlock, exported = false): string {
  const type = block.type, family = WIDGET_DESIGNS[type];
  if (!family) return '';
  const p = block.props as CommonWidgetProps;
  const items = Array.isArray(p.items) ? p.items : [];
  const asset = (src = '', name = '') => /^data:image\/(?:svg\+xml|png|jpeg|webp);/i.test(src) ? src : richAssetUrl(src,name,exported);
  const photo = (src = '', alt = '', name = '') => {
    const url = asset(src,name);
    return url ? `<img class="sw-photo" src="${esc(url)}" alt="${esc(alt)}" loading="lazy">` : '';
  };
  const link = (label: unknown, url?: string, button = false) => {
    if (!label) return '';
    const href = sanitizeUrl(url || '#');
    return `<a class="${button ? 'sw-button' : 'sw-link'}" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}${button ? widgetSymbol('action') : ''}</a>`;
  };
  const actions = (primary = p.buttonLabel, url = p.buttonUrl) => primary || p.secondaryLabel
    ? `<div class="sw-actions">${link(primary,url,true)}${link(p.secondaryLabel,p.secondaryUrl)}</div>` : '';
  const image = type === 'backgroundVideoSection' && (p.url || p.fileName)
    ? `<video class="sw-photo" src="${esc(asset(p.url,p.fileName))}" controls preload="metadata"${p.imageSrc ? ` poster="${esc(asset(p.imageSrc,p.imageFileName))}"` : ''}></video>`
    : photo(p.imageSrc,p.imageAlt,p.imageFileName);
  const head = `<header class="sw-heading">${p.subtitle ? `<div class="sw-kicker">${esc(p.subtitle)}</div>` : ''}${p.title ? `<h3>${esc(p.title)}</h3>` : ''}${p.text ? `<p class="sw-description">${esc(p.text)}</p>` : ''}</header>`;
  const itemContent = (item: any) => {
    const text = item.text ?? item.description ?? item.value;
    return `${item.imageSrc ? photo(item.imageSrc,item.imageAlt,item.imageFileName) : ''}${item.subtitle ? `<small>${esc(item.subtitle)}</small>` : ''}${item.title || item.label || item.name ? `<h4>${item.url ? link(item.title ?? item.label ?? item.name,item.url) : esc(item.title ?? item.label ?? item.name)}</h4>` : ''}${text !== undefined && text !== null && String(text) !== '' ? `<p>${esc(text)}</p>` : ''}${item.caption ? `<small>${esc(item.caption)}</small>` : ''}${link(item.buttonLabel,item.buttonUrl,true)}`;
  };
  const list = (classes = '') => `<div class="sw-list ${classes}">${items.map(item => `<article class="sw-item">${itemContent(item)}</article>`).join('')}</div>`;
  const rows = () => `<dl class="sw-list sw-rows">${items.map(item => `<div class="sw-item"><dt>${item.url ? link(item.title ?? item.label,item.url) : esc(item.title ?? item.label)}</dt><dd>${photo(item.imageSrc,item.imageAlt,item.imageFileName)}${esc(item.text ?? item.description ?? item.value ?? '')}</dd></div>`).join('')}</dl>`;
  let content = head + image + list() + actions();
  if (['columns','cards','masonry','metrics','seals','logos','payments','tags','checklist','steps','posts','tickets','services'].includes(family)) content = head + image + list(`sw-${family} sw-grid`) + actions();
  if (family === 'hero') content = `<div class="sw-hero-copy">${head}${actions()}</div><figure class="sw-hero-visual">${image || `<div class="sw-media-empty">Add an image to complete your story.</div>`}</figure>`;
  if (family === 'section') content = image + head + list() + actions();
  if (family === 'sidebar') content = head + `<div class="sw-sidebar-content">${list('sw-sidebar-list')}</div>` + actions();
  if (family === 'bar') content = `<div>${head}</div>${actions()}`;
  if (family === 'nav') content = head + `<nav class="sw-list sw-nav" aria-label="${esc(p.title || 'Navigation')}">${items.map(item => `<div class="sw-item">${link(item.label ?? item.title,item.url)}</div>`).join('')}</nav>` + actions();
  if (family === 'crumbs' || family === 'pagination') content = `<nav aria-label="${family === 'crumbs' ? 'Breadcrumb' : type === 'languageSwitcher' ? 'Languages' : 'Pagination'}" class="sw-list sw-${family}">${items.map((item,i) => `<span class="sw-item"${family === 'crumbs' && i === items.length-1 ? ' aria-current="page"' : ''}>${link(item.label ?? item.title,item.url)}</span>`).join('')}</nav>`;
  if (family === 'toc') content = head + `<nav class="sw-list sw-toc" aria-label="${esc(p.title || 'Contents')}">${items.map((item,i) => `<div class="sw-item"><span>${String(i+1).padStart(2,'0')}</span>${link(item.label ?? item.title,item.url)}${item.text ? `<small>${esc(item.text)}</small>` : ''}</div>`).join('')}</nav>`;
  if (family === 'previous') content = `<nav class="sw-previous" aria-label="Previous and next">${link(p.buttonLabel || p.title,p.buttonUrl,true)}${link(p.secondaryLabel || p.text,p.secondaryUrl,true)}</nav>`;
  if (family === 'footer') content = head + list('sw-footer sw-grid') + actions();
  if (family === 'logo') content = image + `<strong class="sw-wordmark">${esc(p.title)}</strong>${p.text ? `<span class="sw-caption">${esc(p.text)}</span>` : ''}`;
  if (family === 'action') content = `<div class="sw-action">${link(p.buttonLabel || p.title,p.buttonUrl,true)}${p.text ? `<small>${esc(p.text)}</small>` : ''}</div>`;
  if (family === 'person') content = `<figure class="sw-portrait">${image}</figure><div>${head}${actions()}</div>`;
  if (family === 'product') content = `<figure class="sw-product-image">${image}</figure><div class="sw-product-copy">${head}${list('sw-product-points')}${actions()}</div>`;
  if (family === 'price') content = `<div class="sw-kicker">${esc(p.subtitle)}</div><strong class="sw-number">${esc(p.title)}</strong><p class="sw-description">${esc(p.text)}</p>`;
  if (family === 'badge') content = `<span class="sw-badge-mark" aria-hidden="true">${type === 'readingTime' ? '◷' : type === 'productBadge' ? '✳' : '●'}</span><div><strong>${esc(p.title)}</strong>${p.text ? `<p class="sw-description">${esc(p.text)}</p>` : ''}</div>`;
  if (family === 'rating') content = `<div class="sw-stars" aria-label="Rating">★★★★★</div><strong class="sw-number">${esc(p.title)}</strong><p class="sw-description">${esc(p.text)}</p>`;
  if (family === 'rows') content = head + rows() + actions();
  if (family === 'quote') content = `<blockquote><span class="sw-quote-mark" aria-hidden="true">“</span>${head}${list('sw-quotes sw-grid')}${image}<footer>${actions()}</footer></blockquote>`;
  if (family === 'meta') content = `<div class="sw-meta">${image}${head}</div>`;
  if (family === 'case') content = image + `<div class="sw-case-copy">${head}${list()}${actions()}</div>`;
  if (family === 'guarantee') content = `<span class="sw-mark">${widgetSymbol('guarantee')}</span>${head}${actions()}`;
  if (family === 'note') content = `<span class="sw-mark">${widgetSymbol('note')}</span><div>${head}${actions()}</div>`;
  if (family === 'policy') content = `<div class="sw-policy-index" aria-hidden="true">§</div><div>${head}${list()}${actions()}</div>`;
  if (family === 'location') content = `<div class="sw-location-art" aria-hidden="true">${widgetSymbol('location')}</div><div>${head}${image}${actions()}</div>`;
  if (family === 'contact') content = `<span class="sw-mark">${widgetSymbol('contact')}</span>${head}${type === 'phoneCopy' || type === 'emailCopy' ? `<button type="button" class="sw-button" data-sw-copy="${esc(p.title || p.text)}">${esc(p.buttonLabel || 'Copy')}</button><p class="sw-status" role="status"></p>` : actions()}`;
  if (family === 'code') content = `<div class="sw-code-bar">${widgetSymbol('code')}<span>${esc(p.title || 'Code')}</span>${type === 'codeWithCopy' ? `<button type="button" class="sw-button secondary" data-sw-copy="${esc(p.text)}">${esc(p.buttonLabel || 'Copy')}</button>` : ''}</div><pre><code>${esc(p.text)}</code></pre>${p.subtitle ? `<div class="sw-caption">${esc(p.subtitle)}</div>` : ''}<p class="sw-status" role="status"></p>`;
  if (family === 'coupon') content = head + `<div class="sw-coupon-code"><code>${esc(p.text)}</code><button type="button" class="sw-button" data-sw-copy="${esc(p.text)}">${esc(p.buttonLabel || 'Copy code')}</button></div><p class="sw-status" role="status"></p>`;
  if (family === 'faq') content = head + items.map(item => `<details class="sw-details"><summary>${esc(item.title ?? item.label)}</summary><div class="sw-description">${esc(item.text ?? item.description)}</div></details>`).join('') + actions();
  if (family === 'proscons') content = head + list('sw-proscons sw-grid') + actions();
  if (family === 'compare' || family === 'table') {
    const tableRows = items.map(item=>({label:item.title ?? item.label,cells:String(item.text ?? item.description ?? '').split(/\s+[|/]\s+/)}));
    const count = Math.max(1,...tableRows.map(row=>row.cells.length));
    content = head + `<div class="sw-scroll"><table class="sw-table"><caption class="sw-caption">${esc(p.subtitle || 'Comparison details')}</caption><thead><tr><th scope="col">Item</th>${Array.from({length:count},(_,i)=>`<th scope="col">${count===1 ? 'Details' : `Option ${i+1}`}</th>`).join('')}</tr></thead><tbody>${tableRows.map(row=>`<tr><th scope="row">${esc(row.label)}</th>${Array.from({length:count},(_,i)=>`<td>${esc(row.cells[i] ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` + actions();
  }
  if (family === 'schedule' || family === 'awards') content = head + rows() + actions();
  if (type === 'agendaDayTabs') {
    const id = `sw-agenda-${encodeURIComponent(block.id)}`;
    content = head + `<div class="sw-agenda-tabs" role="tablist" aria-label="Agenda days">${items.map((item,i)=>`<button type="button" class="sw-button secondary" role="tab" id="${esc(id)}-tab-${i}" aria-controls="${esc(id)}-panel-${i}" aria-selected="${i===0}" tabindex="${i===0 ? 0 : -1}" data-sw-tab="${i}">${esc(item.title ?? item.label)}</button>`).join('')}</div>${items.map((item,i)=>`<div class="sw-agenda-panel" role="tabpanel" id="${esc(id)}-panel-${i}" aria-labelledby="${esc(id)}-tab-${i}" data-sw-panel="${i}"${i===0 ? '' : ' hidden'}><p class="sw-description">${esc(item.text ?? item.description)}</p>${photo(item.imageSrc,item.imageAlt,item.imageFileName)}${link(item.buttonLabel,item.buttonUrl,true)}</div>`).join('')}` + actions();
  }
  if (family === 'variants') content = head + `<div class="sw-variants" role="group" aria-label="${esc(p.title || 'Choose a variant')}">${items.map((item,i)=>`<button type="button" class="sw-button secondary" data-sw-variant aria-pressed="${i===0}">${esc(item.label ?? item.title)}</button>`).join('')}</div>`;
  if (family === 'quantity') content = `<label class="sw-field">${esc(p.title || 'Quantity')}<span class="sw-quantity"><button type="button" class="sw-button secondary" data-sw-quantity="-1" aria-label="Decrease quantity">−</button><input type="number" min="1" max="999" value="${Math.max(1,Math.min(999,Number(p.text)||1))}" aria-label="Quantity"><button type="button" class="sw-button secondary" data-sw-quantity="1" aria-label="Increase quantity">+</button></span></label>`;
  if (family === 'receipt') content = head + rows() + `<div class="sw-receipt-total">${esc(p.subtitle)}</div>` + actions();
  if (['form','signup','filter'].includes(family)) {
    const field = (label: string, name: string, kind = 'text') => `<label class="sw-field">${esc(label)}<input type="${kind}" name="${name}"${kind === 'email' || name === 'name' ? ' required' : ''} autocomplete="${name === 'name' ? 'name' : kind === 'email' ? 'email' : kind === 'tel' ? 'tel' : 'off'}"></label>`;
    const fields = family === 'signup' ? field('Email address','email','email')
      : family === 'filter' ? field('Search','query','search') + `<label class="sw-field">Category<select name="category"><option>All categories</option>${items.map(item=>`<option>${esc(item.title ?? item.label)}</option>`).join('')}</select></label>`
      : field('Your name','name') + (type === 'callbackRequest' ? field('Phone number','phone','tel') : field('Email address','email','email')) +
        (/reservation|appointment|rsvp/i.test(type) ? field('Preferred date','date','date') : '') +
        (/reservation|callback|appointment/i.test(type) ? field('Preferred time','time','time') : '') +
        (type === 'reservationForm' ? field('Number of guests','guests','number') : `<label class="sw-field">Message<textarea name="message" rows="3"></textarea></label>`);
    content = `<div class="sw-form-intro">${head}</div><form class="sw-form" data-sw-form data-email="${esc(p.emailTo || '')}">${fields}<button type="submit" class="sw-button">${esc(p.buttonLabel || 'Continue')}</button><p class="sw-status" role="status"></p><small class="sw-caption">A form destination must be configured before collecting responses.</small></form>`;
  }
  if (family === 'poll') content = head + `<form class="sw-form" data-sw-poll>${items.map((item,i)=>`<label class="sw-poll-option"><input type="radio" name="choice" value="${esc(item.title ?? item.label ?? i)}" required>${esc(item.title ?? item.label)}</label>`).join('')}<button class="sw-button" type="submit">${esc(p.buttonLabel || 'Select')}</button><p class="sw-status" role="status"></p><small class="sw-caption">Local selection only; no responses are sent.</small></form>`;
  if (family === 'upload') content = head + `<label class="sw-upload">${widgetSymbol('action')}<strong>Choose a file</strong><input type="file" accept=".pdf,.jpg,.jpeg,.png" data-sw-file><span class="sw-caption">Local file selection. No upload destination configured.</span></label><p class="sw-status" role="status"></p>`;
  if (family === 'consent') content = `<label class="sw-consent"><input type="checkbox"><span><strong>${esc(p.title)}</strong><small class="sw-caption">${esc(p.text)}</small></span></label>`;
  if (family === 'countdown') content = `<div class="sw-kicker">${esc(p.subtitle || 'SAVE THE DATE')}</div><h3>${esc(p.title)}</h3><time class="sw-countdown" data-sw-countdown="${esc(p.text)}">${esc(p.text)}</time>${actions()}`;
  if (family === 'media') content = `<figure class="sw-media-visual">${image || `<div class="sw-media-empty">${widgetSymbol('media')}<span>Add your media</span></div>`}${type === 'videoThumbnailLink' || type === 'webinarReplayCard' ? link(p.buttonLabel || 'Watch',p.buttonUrl,true) : ''}</figure>${head}${actions()}`;
  if (family === 'share') content = head + `<button type="button" class="sw-button" data-sw-share>${esc(p.buttonLabel || 'Copy page link')}</button><p class="sw-status" role="status"></p>`;
  if (family === 'anchor') content = `<span class="sw-anchor-rule"></span><div>${head}</div>`;
  if (family === 'spacer') content = type === 'scrollIndicator' ? `<a class="sw-scroll-indicator" href="${esc(sanitizeUrl(p.buttonUrl || '#'))}">${widgetSymbol('action')}<span>${esc(p.title || 'Scroll to explore')}</span></a>` : `<div class="sw-space" aria-label="Section spacing"></div>`;
  if (family === 'qr') content = `<figure class="sw-qr">${image || `<div class="sw-qr-empty">${widgetSymbol('qr')}<span>Add your QR image</span></div>`}<figcaption>${head}${link(p.text,p.text)}</figcaption></figure>`;
  if (family === 'missing') content = `<span class="sw-404" aria-hidden="true">404</span>${head}${actions()}`;
  if (family === 'avatars') content = `<div class="sw-avatar-stack">${items.map((item,i)=>`<span class="sw-avatar" title="${esc(item.title ?? item.label ?? `Member ${i+1}`)}">${item.imageSrc ? photo(item.imageSrc,item.imageAlt,item.imageFileName) : esc(item.title ?? item.label ?? String(i+1))}</span>`).join('')}</div>${head}${actions()}`;
  if (family === 'beforeafter') content = head + `<div class="sw-beforeafter-frame" style="--sw-split:50%"><div class="sw-beforeafter-image">${photo(items[1]?.imageSrc,items[1]?.imageAlt,items[1]?.imageFileName)}</div><div class="sw-beforeafter-image sw-beforeafter-overlay">${photo(items[0]?.imageSrc,items[0]?.imageAlt,items[0]?.imageFileName)}</div><div class="sw-beforeafter-labels"><span>${esc(items[0]?.label || items[0]?.title || 'Before')}</span><span>${esc(items[1]?.label || items[1]?.title || 'After')}</span></div></div><label class="sw-field">Compare before and after<input type="range" min="0" max="100" value="50" data-sw-comparison></label>` + actions();
  // Generic image fields remain meaningful even for primarily textual designs.
  if (image && !content.includes(image)) content = image + content;
  const columns = type === 'twoColumns' ? 2 : type === 'threeColumns' ? 3 : type === 'fourColumns' ? 4 : 3;
  const accent = widgetColor(p.accentColor,WIDGET_TOKENS.accent);
  const style = `${foundationCss(block)};--sw-on-accent:${isDarkColor(accent) ? '#ffffff' : '#18332e'};--sw-columns:${columns};--sw-align:${['left','center','right'].includes(p.align || '') ? p.align : 'left'}`;
  return `<section class="sc-widget sw-${family} sw-type-${type}" data-sw-type="${type}" style="${style}">${content}</section>`;
}
