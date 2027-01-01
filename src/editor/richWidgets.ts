import type { AnyBlock, CommonWidgetProps } from '../types/blocks';
import { sanitizeUrl } from './linkUrl';
import { youtubeVideo } from './widgetMedia';
import { SURPRISE_WIDGETS, renderSurpriseWidget } from './surpriseWidgets';
import { INTERACTIVE, renderInteractive } from './interactiveWidgets';

export const DOWNLOAD_WIDGETS = ['downloadButton', 'downloadCvButton', 'vcardDownload', 'fileDownloadCard', 'leadMagnetCard'];
export const CHART_WIDGETS = ['barChart', 'columnChart', 'lineChart', 'donutChart'];
export const AUDIO_WIDGETS = ['audioPlayerCover', 'podcastEpisode', 'vinylPlayer', 'audioPlaylist', 'soundboard'];
export const RICH_WIDGETS = [...INTERACTIVE, ...DOWNLOAD_WIDGETS, ...CHART_WIDGETS, ...AUDIO_WIDGETS, ...SURPRISE_WIDGETS, 'youtubeEmbed', 'spotlightCard', 'auroraPortal', 'dinosaurGame'];
const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
const color = (value: unknown, fallback: string) => /^#[0-9a-f]{3,8}$/i.test(String(value)) ? String(value) : fallback;
const number = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;

export function richAssetUrl(src = '', fileName = '', exported = false) {
  if (fileName || src.startsWith('asset://')) {
    let name = fileName || src.replace(/^asset:\/\/\/?/, '');
    if (!fileName) { try { name = decodeURIComponent(name); } catch {} }
    return `${exported ? 'assets/' : 'asset:///'}${encodeURIComponent(name)}`;
  }
  return /^https?:\/\//i.test(src) ? src : '';
}

export function renderRichWidget(block: AnyBlock, exported = false): string {
  const p = block.props as CommonWidgetProps;
  const type = block.type;
  const accent = color(p.accentColor, '#6366f1');
  const style = `--rich-accent:${accent};background:${color(p.bgColor, '#fff')};color:${color(p.textColor, '#1f2937')};text-align:${['left','center','right'].includes(p.align || '') ? p.align : 'left'}`;
  const heading = `${p.subtitle ? `<div class="rich-eyebrow">${esc(p.subtitle)}</div>` : ''}${p.title ? `<h3>${esc(p.title)}</h3>` : ''}${p.text ? `<p class="rich-description">${esc(p.text)}</p>` : ''}`;
  const image = richAssetUrl(p.imageSrc, p.imageFileName, exported);
  const items = Array.isArray(p.items) ? p.items : [];
  if(INTERACTIVE.includes(type))return renderInteractive(block,style,heading,(src,name)=>richAssetUrl(src,name,exported));
  const audio = (url: string, fileName = '') => richAssetUrl(url, fileName, exported);
  if (SURPRISE_WIDGETS.includes(type)) return renderSurpriseWidget(block,style,heading,(src,name) => richAssetUrl(src,name,exported));

  if (type === 'auroraPortal') {
    return `<section class="rich-widget rich-aurora" style="${style}" data-aurora data-accent="${accent}" data-particles="${Math.max(20, Math.min(160, number(p.particles || 70)))}" data-speed="${Math.max(.1, Math.min(3, number(p.speed || 1)))}"><canvas aria-hidden="true"></canvas><div class="rich-aurora-content">${heading}${p.buttonLabel ? `<a class="rich-button" href="${esc(sanitizeUrl(p.buttonUrl || '#'))}">${esc(p.buttonLabel)}</a>` : ''}</div><span class="rich-aurora-hint">✧ Move / tap to explore</span></section>`;
  }
  if (type === 'dinosaurGame') {
    const difficulty = ['easy','normal','hard'].includes(p.difficulty) ? p.difficulty : 'normal';
    const scenery = ['day','sunset','night'].includes(p.scenery) ? p.scenery : 'sunset';
    return `<section class="rich-widget rich-run" style="${style}" data-habitation data-difficulty="${difficulty}" data-scenery="${scenery}" data-double-jump="${p.doubleJump !== false}" data-sound="${!!p.sound}" data-runner-color="${color(p.runnerColor, '#6366f1')}">${heading}<div class="rich-run-hud"><div><small>SAVINGS</small><strong data-run-score>€0</strong></div><div><small>PERSONAL BEST</small><strong data-run-best>€0</strong></div><span class="rich-run-goal">YOUR HOME · €300,000</span></div><progress max="300000" value="0" aria-label="Savings towards your home"></progress><canvas width="800" height="360" tabindex="0" aria-label="Habitation Run. Space, up arrow, click or tap to jump. P to pause."></canvas><div class="rich-run-controls"><button type="button" class="rich-button" data-run-jump>▶ Start run</button><button type="button" data-run-pause>Ⅱ Pause</button><button type="button" data-run-restart>↻ Restart</button><button type="button" data-run-mute>Sound off</button></div><p data-run-status role="status"></p><small>Space / ↑ / tap to jump · ${p.doubleJump !== false ? 'Double jump enabled · ' : ''}P to pause · €10,000 per house</small></section>`;
  }

  if (DOWNLOAD_WIDGETS.includes(type)) {
    const url = type === 'downloadButton' ? p.url : p.buttonUrl;
    const href = p.fileName || String(url).startsWith('asset://') ? richAssetUrl(url, p.fileName, exported) : sanitizeUrl(url || '');
    const label = p.label || p.buttonLabel || 'Download';
    const button = `<a class="rich-button"${type === 'downloadButton' ? ` style="background:${color(p.bgColor, '#111827')};color:${color(p.textColor, '#fff')}"` : ''} href="${esc(href)}" download="${esc(p.fileName || '')}"${!p.fileName && /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>↓ ${esc(label)}</a>`;
    return `<section class="rich-widget rich-download${type === 'downloadButton' || type === 'downloadCvButton' ? ' is-compact' : ''}" style="${style}">${image ? `<img class="rich-cover" src="${esc(image)}" alt="${esc(p.imageAlt)}">` : ''}${heading}${p.fileName ? `<div class="rich-file">▤ <span>${esc(p.fileName)}</span></div>` : ''}${button}</section>`;
  }
  if (type === 'youtubeEmbed') {
    const video = youtubeVideo(p.url);
    if (!video) return `<section class="rich-widget" style="${style}">${heading}<div class="rich-empty">▶ Paste a YouTube video, Shorts, or live video URL in Properties.</div></section>`;
    const params = new URLSearchParams({
      start: String(p.startSeconds === undefined ? video.start : Math.max(0, Math.min(86400, number(p.startSeconds)))),
      controls: p.controls === false ? '0' : '1', mute: p.muted ? '1' : '0',
      loop: p.loop ? '1' : '0', playsinline: '1', rel: '0',
    });
    if (p.loop) params.set('playlist', video.id);
    const embed = `https://www.youtube-nocookie.com/embed/${video.id}?${params}`;
    const poster = image || `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
    return `<section class="rich-widget rich-youtube" style="${style}">${heading}<div class="rich-video ${p.aspect === 'portrait' ? 'is-portrait' : ''}" data-youtube-src="${esc(embed)}" data-auto="${!!p.autoplay}" data-title="${esc(p.title || 'YouTube video')}"><button type="button" class="rich-video-poster" aria-label="Play ${esc(p.title || 'YouTube video')}"><img src="${esc(poster)}" alt="" loading="lazy"><span class="rich-play">▶</span></button></div><a class="rich-external" href="https://www.youtube.com/watch?v=${video.id}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></section>`;
  }
  if (AUDIO_WIDGETS.includes(type)) {
    const multiple = type === 'soundboard' || type === 'audioPlaylist';
    const tracks = multiple ? items : [{ title: p.title || 'Audio', url: p.url, fileName: p.fileName }];
    const trackMarkup = tracks.map((track, i) => {
      const src = audio(String(track.url || ''), String(track.fileName || ''));
      return `<div class="rich-track" data-track><button class="rich-track-play" type="button" data-audio-play${src ? '' : ' disabled'} aria-label="Play ${esc(track.title || `Track ${i + 1}`)}" aria-pressed="false">▶</button><span class="rich-track-name">${esc(track.title || `Track ${i + 1}`)}</span><audio${src ? ` src="${esc(src)}"` : ''} controls preload="metadata"${p.loop ? ' loop' : ''}></audio></div>`;
    }).join('');
    const vinyl = type === 'vinylPlayer' ? `<div class="rich-vinyl" aria-hidden="true"><div class="rich-vinyl-label"${image ? ` style="background-image:url('${esc(image)}')"` : ''}>♫</div></div>` : image ? `<img class="rich-cover" src="${esc(image)}" alt="${esc(p.imageAlt)}">` : '';
    return `<section class="rich-widget rich-audio ${type === 'soundboard' ? 'rich-soundboard' : ''}" style="${style}" data-rich-audio data-volume="${Math.max(0, Math.min(100, number(p.volume ?? 80)))}" data-sequential="${type === 'audioPlaylist'}">${vinyl}${heading}<div class="rich-tracks">${trackMarkup || '<div class="rich-empty">Add tracks in Properties.</div>'}</div>${!multiple ? `<div class="rich-audio-tools"><button type="button" data-skip="-10">↶ 10s</button><button type="button" data-skip="10">10s ↷</button><label>Speed <select data-audio-speed aria-label="Playback speed"><option value=".75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div>` : ''}<p class="rich-audio-status" role="status">${tracks.some(t => t.url || t.fileName) ? '' : 'Choose an audio file or enter an audio URL in Properties.'}</p></section>`;
  }
  if (CHART_WIDGETS.includes(type)) {
    const palette = [accent, '#06b6d4', '#f59e0b', '#ec4899', '#10b981', '#8b5cf6'];
    const data = items.map((item, i) => ({ label: String(item.title || `Item ${i + 1}`), value: type === 'donutChart' ? Math.max(0, number(item.value)) : number(item.value), color: color(item.color, palette[i % palette.length]) }));
    const unit = String(p.unit ?? (type === 'barChart' ? '%' : ''));
    const format = (n: number) => `${Number(n.toFixed(2)).toLocaleString()}${unit ? ` ${unit}` : ''}`;
    const max = Math.max(0, ...data.map(d => d.value));
    const min = Math.min(0, ...data.map(d => d.value));
    const span = max - min || 1;
    const y = (v: number) => 210 - (v - min) / span * 180;
    const total = data.reduce((sum, d) => sum + d.value, 0);
    let chart = '';
    if (type === 'donutChart') {
      let offset = 0;
      chart = `<svg viewBox="0 0 240 240" role="img" aria-label="${esc(p.title || 'Donut chart')}"><circle cx="120" cy="120" r="80" fill="none" stroke="currentColor" opacity=".1" stroke-width="30"/>${data.map(d => {
        const pct = total ? d.value / total * 100 : 0;
        const circle = `<circle cx="120" cy="120" r="80" pathLength="100" fill="none" stroke="${d.color}" stroke-width="30" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${-offset}" transform="rotate(-90 120 120)"><title>${esc(d.label)}: ${esc(format(d.value))} (${pct.toFixed(1)}%)</title></circle>`;
        offset += pct;
        return circle;
      }).join('')}<text x="120" y="115" text-anchor="middle" fill="currentColor" font-size="12">TOTAL</text><text x="120" y="142" text-anchor="middle" fill="currentColor" font-size="22" font-weight="700">${esc(format(total))}</text></svg>`;
    } else if (type === 'barChart') {
      const zero = (0 - min) / span * 100;
      chart = `<div class="rich-bars">${data.map(d => `<div class="rich-bar-row"><span>${esc(d.label)}</span><div class="rich-bar-track"><i style="left:${Math.min(zero, (d.value - min) / span * 100)}%;width:${Math.abs(d.value) / span * 100}%;background:${d.color}"></i></div><strong>${esc(format(d.value))}</strong></div>`).join('')}</div>`;
    } else {
      const step = 480 / Math.max(1, data.length);
      const x = (i: number) => 65 + step * (i + .5);
      const grid = Array.from({ length: 5 }, (_, i) => {
        const v = min + span * i / 4;
        return `<line x1="65" x2="545" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".1"/><text x="58" y="${y(v) + 4}" fill="currentColor" text-anchor="end" font-size="10">${esc(format(v))}</text>`;
      }).join('');
      chart = `<svg viewBox="0 0 570 255" role="img" aria-label="${esc(p.title || 'Chart')}">${grid}${type === 'lineChart' && data.length ? `<polyline points="${data.map((d, i) => `${x(i)},${y(d.value)}`).join(' ')}" fill="none" stroke="${accent}" stroke-width="3" stroke-linejoin="round"/>` : ''}${data.map((d, i) => `${type === 'lineChart' ? `<circle cx="${x(i)}" cy="${y(d.value)}" r="5" fill="${d.color}">` : `<rect x="${x(i) - step * .3}" y="${Math.min(y(d.value), y(0))}" width="${step * .6}" height="${Math.max(1, Math.abs(y(d.value) - y(0)))}" rx="3" fill="${d.color}">`}<title>${esc(d.label)}: ${esc(format(d.value))}</title>${type === 'lineChart' ? '</circle>' : '</rect>'}<text x="${x(i)}" y="235" text-anchor="middle" fill="currentColor" font-size="11">${esc(d.label.slice(0, 12))}</text>`).join('')}</svg>`;
    }
    return `<section class="rich-widget rich-chart ${type === 'donutChart' ? 'is-donut' : ''}" style="${style}">${heading}${data.length ? chart : '<div class="rich-empty">Add data in Properties.</div>'}<ul class="rich-chart-legend">${data.map(d => `<li><i style="background:${d.color}"></i><span>${esc(d.label)}</span><strong>${esc(format(d.value))}${type === 'donutChart' ? ` · ${total ? (d.value / total * 100).toFixed(1) : 0}%` : ''}</strong></li>`).join('')}</ul></section>`;
  }
  if (type === 'spotlightCard') {
    return `<section class="rich-widget rich-spotlight" style="${style}" data-spotlight data-tilt="${Math.max(0, Math.min(20, number(p.tilt ?? 10)))}"><div class="rich-spotlight-orbit" aria-hidden="true">✦</div>${image ? `<img class="rich-spotlight-image" src="${esc(image)}" alt="${esc(p.imageAlt)}">` : ''}<div class="rich-spotlight-copy">${heading}${p.buttonLabel ? `<a class="rich-button" href="${esc(sanitizeUrl(p.buttonUrl || '#'))}">${esc(p.buttonLabel)}</a>` : ''}</div></section>`;
  }
  return '';
}
