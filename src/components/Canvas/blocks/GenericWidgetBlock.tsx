import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import type { AnyBlock, CommonWidgetProps } from '../../../types/blocks';
import { getCatalogWidget } from '../../../editor/widgetCatalog';
import { sanitizeUrl } from '../../../editor/linkUrl';
import { widgetEmbedUrl, widgetMediaUrl } from '../../../editor/widgetMedia';
import '../../../styles/genericWidgets.css';
import { useEditorStore } from '../../../store/editorStore';
import { printSite } from '../../../editor/printSite';

function WidgetLink({ url, children, button = false }: { url?: string; children: ReactNode; button?: boolean }) {
  const href = sanitizeUrl(url ?? '');
  const external = !href.startsWith('page:') && !href.startsWith('#');
  return (
    <a className={button ? 'sb-gen-btn' : 'sb-gen-link'} href={href}
      target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      {children}
    </a>
  );
}

export default function GenericWidgetBlock({ block, preview = false }: { block: AnyBlock; preview?: boolean }) {
  const widget = getCatalogWidget(block.type);
  if (!widget) return null;

  const p = block.props as CommonWidgetProps;
  const title = p.title ?? widget.label;
  const embedUrl = widgetEmbedUrl(block.type, p.url);
  const mediaUrl = p.fileName || String(p.url || '').startsWith('asset://') ? (p.url || '') : widgetMediaUrl(p.url);
  const playsAudio = block.type === 'audioPlayerCover' || block.type === 'podcastEpisode';
  const playsVideo = block.type === 'backgroundVideoSection' || Boolean(p.fileName);
  const items = Array.isArray(p.items) ? p.items : [];
  const style = {
    background: p.bgColor || '#ffffff',
    color: p.textColor || '#1f2937',
    textAlign: p.align || 'left',
    '--sb-gen-accent': p.accentColor || '#2563eb',
    '--sb-gen-justify': p.align === 'right' ? 'end' : p.align === 'center' ? 'center' : 'start',
  } as CSSProperties;

  const preventNavigation = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('a')) event.preventDefault();
  };

  const [activeIndex, setActiveIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(block.type === 'accordionBlock' ? 0 : null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [toggleOn, setToggleOn] = useState(Boolean(p.defaultOn));
  useEffect(() => { setToggleOn(Boolean(p.defaultOn)); }, [p.defaultOn]);
  const dinoCanvasRef = useRef<HTMLCanvasElement>(null);
  const dinoStateRef = useRef({ y: 0, velocity: 0, obstacle: 640, score: 0, high: 0, status: 'ready' as 'ready' | 'running' | 'gameover' | 'won' });
  const [dinoUi, setDinoUi] = useState({ score: 0, high: 0, status: 'ready' as 'ready' | 'running' | 'gameover' | 'won' });
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = new Date(String(p.date || new Date().toISOString().slice(0, 10)));
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => String(p.date || new Date().toISOString().slice(0, 10)));
  const [panOffset, setPanOffset] = useState(50);
  const panStartRef = useRef<{ x: number; offset: number } | null>(null);

  useEffect(() => {
    if (block.type !== 'countdownTimer') return;
    const target = new Date(String(p.text || '')).getTime();
    if (!Number.isFinite(target)) return;
    const update = () => setRemaining(Math.max(0, target - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [block.type, p.text]);

  useEffect(() => {
    if (block.type !== 'dinosaurGame') return;
    const canvas = dinoCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const game = dinoStateRef.current;
    const ground = 166;
    const player = { x: 70, width: 30, height: 38 };
    let frame = 0;
    let previous = performance.now();
    const reset = (start = false) => {
      game.y = 0;
      game.velocity = 0;
      game.obstacle = 640;
      game.score = 0;
      game.status = start ? 'running' : 'ready';
      setDinoUi({ score: 0, high: game.high, status: game.status });
    };
    const jump = () => {
      if (game.status !== 'running') {
        reset(true);
        return;
      }
      if (game.y <= 0.5) game.velocity = -720;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' || event.key === 'ArrowUp') {
        event.preventDefault();
        jump();
      }
    };
    const onClick = () => jump();
    const drawRunner = (x: number, y: number) => {
      const stride = Math.floor(performance.now() / 120) % 2;
      context.fillStyle = '#172033';
      context.beginPath();
      context.arc(x + 17, y + 7, 7, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#f2b28f';
      context.beginPath();
      context.arc(x + 18, y + 8, 5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#3b241d';
      context.fillRect(x + 13, y + 2, 10, 4);
      context.fillStyle = '#2563eb';
      context.fillRect(x + 11, y + 14, 14, 15);
      context.fillStyle = '#f2b28f';
      context.fillRect(x + 7, y + 16, 6, 4);
      context.fillRect(x + 23, y + 17, 7, 4);
      context.fillStyle = '#334155';
      context.fillRect(x + 12, y + 28, 6, 9 + (stride ? 2 : 0));
      context.fillRect(x + 20, y + 28, 6, 9 + (stride ? 0 : 2));
      context.fillStyle = '#111827';
      context.fillRect(x + 9, y + 36 + (stride ? 2 : 0), 10, 3);
      context.fillRect(x + 20, y + 36 + (stride ? 0 : 2), 10, 3);
    };
    const drawHouse = (x: number) => {
      const base = ground - 2;
      context.fillStyle = '#f5f0e8';
      context.fillRect(x, base - 52, 48, 52);
      context.fillStyle = '#c2413b';
      context.beginPath();
      context.moveTo(x - 7, base - 52);
      context.lineTo(x + 24, base - 78);
      context.lineTo(x + 55, base - 52);
      context.closePath();
      context.fill();
      context.fillStyle = '#7c2d2d';
      context.fillRect(x + 19, base - 25, 11, 25);
      context.fillStyle = '#60a5fa';
      context.fillRect(x + 7, base - 42, 10, 10);
      context.fillRect(x + 32, base - 42, 10, 10);
      context.fillStyle = '#fbbf24';
      context.fillRect(x + 22, base - 21, 3, 3);
    };
    const draw = () => {
      context.clearRect(0, 0, 640, 200);
      context.fillStyle = '#dff3ff';
      context.fillRect(0, 0, 640, 200);
      context.fillStyle = '#fbbf24';
      context.beginPath();
      context.arc(545, 42, 18, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#b7d5e8';
      context.fillRect(95, 55, 78, 40);
      context.fillRect(190, 72, 58, 23);
      context.fillRect(285, 48, 70, 47);
      context.fillStyle = '#8bb3c9';
      context.fillRect(105, 66, 10, 10);
      context.fillRect(130, 66, 10, 10);
      context.fillRect(300, 59, 10, 10);
      context.fillRect(325, 59, 10, 10);
      context.fillStyle = '#64748b';
      context.fillRect(0, ground, 640, 2);
      context.fillStyle = '#cbd5e1';
      for (let x = (game.score * -13) % 40; x < 640; x += 40) context.fillRect(x, ground + 8, 20, 2);
      const playerY = ground - player.height - game.y;
      drawRunner(player.x, playerY);
      if (game.status !== 'ready') drawHouse(game.obstacle);
      context.fillStyle = '#64748b';
      context.font = 'bold 12px monospace';
      context.textAlign = 'right';
       context.fillText(`HI €${game.high.toLocaleString('pt-PT')}  €${game.score.toLocaleString('pt-PT')}`, 620, 22);
      if (game.status !== 'running') {
        context.fillStyle = 'rgba(255,255,255,.82)';
        context.fillRect(155, 72, 330, 58);
        context.fillStyle = '#334155';
        context.textAlign = 'center';
        context.font = 'bold 16px sans-serif';
         context.fillText(game.status === 'gameover' ? 'GAME OVER' : game.status === 'won' ? 'YOU WIN!' : 'HABITATION RUN', 320, 96);
        context.font = '12px sans-serif';
         context.fillText(game.status === 'gameover' ? 'Click or press Space to restart' : game.status === 'won' ? '€300.000 reached · click to play again' : 'Click or press Space to start', 320, 116);
      }
    };
    const tick = (now: number) => {
      const delta = Math.min(32, now - previous);
      previous = now;
      if (game.status === 'running') {
        game.velocity += 2200 * (delta / 1000);
        game.y = Math.max(0, game.y - game.velocity * (delta / 1000));
        if (game.y === 0) game.velocity = 0;
        game.obstacle -= (260 + (game.score / 10000) * 14) * (delta / 1000);
        if (game.obstacle < -55) {
           game.score += 10000;
           game.high = Math.max(game.high, game.score);
           game.obstacle = 640 + 90 + Math.random() * 180;
           if (game.score >= 300000) game.status = 'won';
           setDinoUi({ score: game.score, high: game.high, status: game.status });
        }
        const hit = game.obstacle < player.x + player.width - 5 && game.obstacle + 55 > player.x + 5 && game.y < 38;
        if (hit) {
          game.status = 'gameover';
          game.high = Math.max(game.high, game.score);
          setDinoUi({ score: game.score, high: game.high, status: game.status });
        }
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    canvas.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('click', onClick);
    canvas.tabIndex = 0;
    draw();
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('click', onClick);
    };
  }, [block.type]);

  const interactiveList = block.type === 'tabsBlock' || block.type === 'accordionBlock' || block.type === 'carouselBlock';
  const countdown = remaining === null ? String(p.text || '') : (() => {
    const total = Math.floor(remaining / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  })();
  const copyValue = String(p.text || '');

  if (block.type === 'searchBar') {
    return <section className="sb-gen sb-search" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      {p.text && <div className="sb-gen-text">{String(p.text)}</div>}
      <form className="sb-search-form" action="https://www.google.com/search" method="get" target="_blank" rel="noopener noreferrer"
        onSubmit={event => {
          const input = event.currentTarget.elements.namedItem('q') as HTMLInputElement;
          input.value = input.value.trim();
          if (!input.value) { event.preventDefault(); input.focus(); }
        }}>
        <span className="sb-search-icon" aria-hidden="true">⌕</span>
        <input type="search" name="q" required aria-label="Search Google" placeholder={p.placeholder || 'Search Google…'} />
        <button type="submit" className="sb-gen-btn">{p.buttonLabel || 'Search'} <span aria-hidden="true">→</span></button>
      </form>
      <div className="sb-search-provider">Search results by Google</div>
    </section>;
  }
  if (block.type === 'printPageButton') {
    return <div className="sb-gen sb-print" style={style}><button type="button" className="sb-gen-btn" onClick={() => {
      const state = useEditorStore.getState();
      printSite(state.pages, state.activePageId);
    }}>🖨 {p.buttonLabel || 'Print page'}</button></div>;
  }
  if (block.type === 'recentlyViewed') {
    return <section className="sb-gen sb-recent" style={style}><div className="sb-gen-title">{String(title)}</div>
      <p className="sb-gen-text">{p.text || 'Pages you visit will appear here.'}</p>
      <div className="sb-search-provider">Visit pages in Preview to see the browsing history.</div>
    </section>;
  }

  if (block.type === 'instagramFeed') {
    const instagramUrl = String(p.url || 'https://instagram.com/');
    const postMatch = instagramUrl.match(/instagram\.com\/(p|reel|tv)\/([^/?#]+)/i);
    const profile = instagramUrl.match(/instagram\.com\/([^/?#]+)/i)?.[1] || 'instagram';
    const embedUrl = postMatch ? `https://www.instagram.com/${postMatch[1]}/${postMatch[2]}/embed` : `https://www.instagram.com/${profile}/embed`;
    return <div className="sb-gen sb-instagram" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      {preview ? <iframe className="sb-instagram-frame" src={embedUrl} title={`Instagram ${profile}`} loading="lazy" allow="encrypted-media" /> : <div className="sb-instagram-placeholder"><span className="sb-instagram-mark">◎</span><strong>@{profile}</strong><span>Instagram feed preview</span></div>}
      <a className="sb-gen-btn sb-instagram-link" href={instagramUrl} target="_blank" rel="noopener noreferrer">Open on Instagram</a>
    </div>;
  }

  if (block.type === 'viewer360') {
    const source = p.imageSrc || p.url;
    return <div className="sb-gen" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      {source ? <div className="sb-gen-360" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); panStartRef.current = { x: event.clientX, offset: panOffset }; }} onPointerMove={(event) => { if (!panStartRef.current) return; const delta = event.clientX - panStartRef.current.x; setPanOffset(Math.max(0, Math.min(100, panStartRef.current.offset - delta / Math.max(1, event.currentTarget.clientWidth) * 100))); }} onPointerUp={() => { panStartRef.current = null; }} onPointerCancel={() => { panStartRef.current = null; }}>
        <img src={source} alt={p.imageAlt || '360 degree view'} style={{ left: `${50 - panOffset}%` }} draggable={false} />
        <span className="sb-gen-360-hint">Drag to explore 360°</span>
      </div> : <div className="preview-placeholder">Choose a 360° image in the properties.</div>}
    </div>;
  }

  if (block.type === 'calendarWidget') {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const cells = Array.from({ length: firstDay + daysInMonth }, (_, index) => index < firstDay ? null : index - firstDay + 1);
    const dateKey = (day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const selectedEvent = items.find((item) => item.date === selectedDate);
    return <div className="sb-gen" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      <div className="sb-gen-calendar-head"><button type="button" className="sb-gen-calendar-nav" onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}>‹</button><strong>{calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong><button type="button" className="sb-gen-calendar-nav" onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}>›</button></div>
      <div className="sb-gen-calendar-week">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div>
      <div className="sb-gen-calendar-grid">{cells.map((day, index) => day === null ? <span key={index} /> : <button type="button" key={index} className={`sb-gen-calendar-day ${selectedDate === dateKey(day) ? 'is-selected' : ''} ${items.some((item) => item.date === dateKey(day)) ? 'has-event' : ''}`} onClick={() => setSelectedDate(dateKey(day))}>{day}</button>)}</div>
      {selectedEvent && <div className="sb-gen-calendar-event"><strong>{String(selectedEvent.title || 'Event')}</strong>{selectedEvent.text && <span>{String(selectedEvent.text)}</span>}</div>}
    </div>;
  }

  if (block.type === 'toggleSwitch') {
    return <div className="sb-gen" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      {p.text && <div className="sb-gen-text">{String(p.text)}</div>}
      <button type="button" role="switch" disabled={!!p.disabled} className={`sb-gen-toggle sb-toggle-${p.switchSize || 'medium'} ${toggleOn ? 'is-on' : ''}`} aria-checked={toggleOn} onClick={() => setToggleOn((value) => !value)}>
        <span className="sb-gen-toggle-track"><span className="sb-gen-toggle-thumb" /></span>
        <span>{toggleOn ? String(p.buttonLabel || 'On') : String(p.secondaryLabel || 'Off')}</span>
      </button>
      {(toggleOn ? p.onText : p.offText) && <div className="sb-toggle-content">{String(toggleOn ? p.onText : p.offText)}</div>}
    </div>;
  }

  if (block.type === 'barChart') {
    const chartItems: any[] = items.length ? items : [{ title: 'Value', value: 50 }];
    return <div className="sb-gen" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      <div className="sb-gen-bar-chart">{chartItems.map((item, index) => {
        const value = Math.max(0, Math.min(100, Number(item.value ?? item.text ?? 0) || 0));
        return <div className="sb-gen-bar-row" key={index}><div className="sb-gen-bar-label">{String(item.title ?? item.label ?? `Item ${index + 1}`)}</div><div className="sb-gen-bar-track"><span style={{ width: `${value}%`, background: item.color || p.accentColor || '#2563eb' }} /></div><div className="sb-gen-bar-value">{value}%</div></div>;
      })}</div>
    </div>;
  }

  if (block.type === 'dinosaurGame') {
    return <div className="sb-gen" style={style}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      <div className="sb-gen-text">{String(p.text || 'Press Space or click to jump over the houses!')}</div>
      <canvas ref={dinoCanvasRef} className="sb-gen-dino-canvas" width={640} height={200} aria-label="Habitation Run. Click or press Space to play." />
      <div className="sb-gen-dino-score">{dinoUi.status === 'gameover' ? 'Game over' : dinoUi.status === 'won' ? 'You Win!' : dinoUi.status === 'running' ? 'Space / ↑ to jump' : 'Ready to run'} · €{dinoUi.score.toLocaleString('pt-PT')} · HI €{dinoUi.high.toLocaleString('pt-PT')}</div>
    </div>;
  }

  if (interactiveList) {
    return (
      <div className="sb-gen" style={style}>
        {title && <div className="sb-gen-title">{String(title)}</div>}
        {p.subtitle && <div className="sb-gen-sub">{String(p.subtitle)}</div>}
        {block.type === 'tabsBlock' && <div className="sb-gen-tabs">
          <div className="sb-gen-tab-buttons">{items.map((item, index) => <button key={index} type="button" className={`sb-gen-tab ${activeIndex === index ? 'is-active' : ''}`} onClick={() => setActiveIndex(index)}>{String(item.title ?? item.label ?? `Tab ${index + 1}`)}</button>)}</div>
          {items[activeIndex] && <div className="sb-gen-tab-content">{String(items[activeIndex].text ?? items[activeIndex].description ?? '')}</div>}
        </div>}
        {block.type === 'accordionBlock' && <div className="sb-gen-accordion">{items.map((item, index) => <div className="sb-gen-accordion-item" key={index}>
          <button type="button" className="sb-gen-accordion-header" onClick={() => setOpenIndex(openIndex === index ? null : index)}>{String(item.title ?? item.label ?? `Item ${index + 1}`)}<span>{openIndex === index ? '−' : '+'}</span></button>
          {openIndex === index && <div className="sb-gen-accordion-content">{String(item.text ?? item.description ?? '')}</div>}
        </div>)}</div>}
        {block.type === 'carouselBlock' && items.length > 0 && <div className="sb-gen-carousel">
          <div className="sb-gen-carousel-slide"><strong>{String(items[activeIndex % items.length].title ?? '')}</strong><div>{String(items[activeIndex % items.length].text ?? items[activeIndex % items.length].description ?? '')}</div></div>
          <div className="sb-gen-controls"><button type="button" className="sb-gen-btn" onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}>‹</button><span>{activeIndex + 1} / {items.length}</span><button type="button" className="sb-gen-btn" onClick={() => setActiveIndex((activeIndex + 1) % items.length)}>›</button></div>
        </div>}
      </div>
    );
  }

  if (block.type === 'countdownTimer') {
    return <div className="sb-gen" style={style}><div className="sb-gen-title">{String(title)}</div>{p.subtitle && <div className="sb-gen-sub">{String(p.subtitle)}</div>}<div className="sb-gen-countdown">{countdown}</div></div>;
  }

  if (block.type === 'modalPopup' || block.type === 'drawerBlock') {
    return <div className="sb-gen" style={style}><button type="button" className="sb-gen-btn" onClick={() => setOpen(true)}>{String(p.buttonLabel || 'Open')}</button>{open && <div className={`sb-gen-overlay ${block.type === 'drawerBlock' ? 'is-drawer' : ''}`} onClick={() => setOpen(false)}><div className="sb-gen-dialog" onClick={(event) => event.stopPropagation()}><button type="button" className="sb-gen-dialog-close" onClick={() => setOpen(false)}>×</button><div className="sb-gen-title">{String(title)}</div><div className="sb-gen-text">{String(p.text || '')}</div></div></div>}</div>;
  }

  if (block.type === 'copyToClipboard') {
    return <div className="sb-gen" style={style}><div className="sb-gen-title">{String(title)}</div><div className="sb-gen-text">{copyValue}</div><button type="button" className="sb-gen-btn" onClick={() => { void navigator.clipboard?.writeText(copyValue); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }}>{copied ? 'Copied!' : String(p.buttonLabel || 'Copy')}</button></div>;
  }

  return (
    <div className="sb-gen" style={style} onClick={preview ? undefined : preventNavigation}>
      {title && <div className="sb-gen-title">{String(title)}</div>}
      {p.subtitle && <div className="sb-gen-sub">{String(p.subtitle)}</div>}
      {p.imageSrc && <img className="sb-gen-image" src={p.imageSrc} alt={p.imageAlt ?? ''} draggable={false} />}
      {p.text && <div className="sb-gen-text">{String(p.text)}</div>}
      {preview && embedUrl && (
        <iframe className="sb-gen-embed" src={embedUrl} title={title || widget.label} loading="lazy"
          sandbox={block.type === 'tiktokEmbed' ? undefined : 'allow-scripts allow-same-origin allow-presentation'}
          allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
      )}
      {mediaUrl && playsAudio && <audio className="sb-gen-audio" src={mediaUrl} controls={preview} preload="none" />}
      {mediaUrl && playsVideo && <video className="sb-gen-video" src={mediaUrl} controls={preview} preload="none" />}
      {mediaUrl && !playsAudio && !playsVideo && !(preview && embedUrl) &&
        <WidgetLink url={mediaUrl}>{mediaUrl}</WidgetLink>}
      {items.length > 0 && (
        <div className="sb-gen-items">
          {items.map((item, index) => {
            const label = item.title ?? item.label ?? item.name;
            const text = item.text ?? item.description ?? item.value;
            const itemMedia = item.fileName || String(item.url || '').startsWith('asset://') ? (item.url || '') : widgetMediaUrl(item.url);
            const video = block.type === 'videoGallery' && itemMedia;
            const audio = block.type === 'audioPlaylist' && itemMedia;
            return (
              <div className="sb-gen-item" key={index}>
                {label && <div className="sb-gen-item-title">
                  {item.url && !video && !audio ? <WidgetLink url={item.url}>{String(label)}</WidgetLink> : String(label)}
                </div>}
                {item.subtitle && <div className="sb-gen-sub">{String(item.subtitle)}</div>}
                {item.imageSrc && <img className="sb-gen-image" src={item.imageSrc} alt={item.imageAlt ?? ''} draggable={false} />}
                {video && <video className="sb-gen-video" src={video} controls={preview} preload="none" />}
                {audio && <audio className="sb-gen-audio" src={audio} controls={preview} preload="none" />}
                {item.caption && <div className="sb-gen-caption">{String(item.caption)}</div>}
                {text && <div className="sb-gen-text">{String(text)}</div>}
                {item.buttonLabel && <WidgetLink url={item.buttonUrl} button>{String(item.buttonLabel)}</WidgetLink>}
              </div>
            );
          })}
        </div>
      )}
      {(p.buttonLabel || p.secondaryLabel) && <div className="sb-gen-controls">
        {p.buttonLabel && <WidgetLink url={p.buttonUrl} button>{String(p.buttonLabel)}</WidgetLink>}
        {p.secondaryLabel && <WidgetLink url={p.secondaryUrl} button>{String(p.secondaryLabel)}</WidgetLink>}
      </div>}
    </div>
  );
}
