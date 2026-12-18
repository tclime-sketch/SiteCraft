import type { AnyBlock, CommonWidgetProps } from '../types/blocks';
import { sanitizeUrl } from './linkUrl';

export const SURPRISE_WIDGETS: string[] = ['orbitalDeck', 'prismCards', 'neonSketch', 'focusGarden', 'luckyWheel'];
const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const color = (value: unknown, fallback: string) => /^#[0-9a-f]{6}$/i.test(String(value)) ? String(value) : fallback;

export function renderSurpriseWidget(block: AnyBlock, style: string, heading: string, asset: (url?: string, fileName?: string) => string) {
  const p = block.props as CommonWidgetProps;
  const items = (Array.isArray(p.items) ? p.items : []).slice(0,12);
  const empty = '<p class="rich-empty">Add cards or options in Properties.</p>';
  if (block.type === 'orbitalDeck') {
    return `<section class="rich-widget surprise-orbit" style="${style}" data-orbital>${heading}${items.length ? `<div class="orbit-stage" tabindex="0" aria-label="3D card gallery. Use left and right arrows.">${items.map((item,i) => {
      const image = asset(item.imageSrc,item.imageFileName);
      return `<article class="orbit-card" style="--card-color:${color(item.color,'#818cf8')}" data-orbit-card>${image ? `<img src="${esc(image)}" alt="${esc(item.imageAlt)}" draggable="false">` : '<div class="orbit-planet" aria-hidden="true"></div>'}<div class="orbit-copy"><small>${esc(item.subtitle || `CHAPTER ${i+1}`)}</small><h4>${esc(item.title)}</h4><p>${esc(item.text)}</p>${item.buttonLabel ? `<a class="rich-button" href="${esc(sanitizeUrl(item.buttonUrl || '#'))}">${esc(item.buttonLabel)}</a>` : ''}</div></article>`;
    }).join('')}</div><div class="surprise-controls"><button type="button" data-orbit-prev aria-label="Previous card">←</button><span data-orbit-position role="status"></span><button type="button" data-orbit-next aria-label="Next card">→</button></div><small>Swipe, or use ← / → to explore.</small>` : empty}</section>`;
  }
  if (block.type === 'prismCards') {
    return `<section class="rich-widget surprise-prism" style="${style}" data-prism>${heading}<div class="prism-grid">${items.map((item,i) => `<button type="button" class="prism-card" aria-pressed="false" aria-label="Reveal ${esc(item.title || `card ${i+1}`)}" style="--card-color:${color(item.color,'#a78bfa')}"><span class="prism-inner"><span class="prism-face prism-front"><span class="prism-gem" aria-hidden="true">✦</span><strong>${esc(item.title)}</strong><small>${esc(item.subtitle || 'Tap to reveal')}</small></span><span class="prism-face prism-back" aria-hidden="true"><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span><small>↶ Tap to return</small></span></span></button>`).join('') || empty}</div></section>`;
  }
  if (block.type === 'neonSketch') {
    return `<section class="rich-widget surprise-sketch" style="${style}" data-neon-sketch data-glow="${p.glow !== false}">${heading}<div class="sketch-toolbar"><label>Ink <input type="color" value="${color(p.inkColor,'#22d3ee')}" data-sketch-color aria-label="Drawing color"></label><label>Brush <input type="range" min="1" max="24" value="${Math.max(1,Math.min(24,Number(p.brushSize)||4))}" data-sketch-size aria-label="Brush size"></label><label><input type="checkbox" data-sketch-mirror${p.mirror !== false ? ' checked' : ''}> Mirror</label></div><canvas width="900" height="420" tabindex="0" aria-label="Neon drawing canvas. Use mouse, pen or touch to draw."></canvas><div class="surprise-controls"><button type="button" data-sketch-undo>↶ Undo</button><button type="button" data-sketch-clear>Clear</button><button type="button" class="rich-button" data-sketch-save>↓ Save PNG</button></div><p data-sketch-status role="status">Draw something only you could imagine.</p></section>`;
  }
  if (block.type === 'focusGarden') {
    const minutes = Math.max(1,Math.min(120,Number(p.focusMinutes)||5));
    return `<section class="rich-widget surprise-garden" style="${style}" data-focus-garden data-minutes="${minutes}">${heading}<div class="garden-scene"><div class="garden-halo" aria-hidden="true"></div><svg class="garden-tree" viewBox="0 0 320 260" aria-hidden="true"><ellipse cx="160" cy="237" rx="100" ry="13" fill="#16392f"/><path d="M160 235V100M160 170L120 133M160 149L200 107M160 205L211 166" stroke="#b89971" stroke-width="9" stroke-linecap="round" fill="none"/>${[[119,119],[201,94],[210,152],[159,87],[145,131],[177,128],[113,160],[184,178]].map(([x,y],i) => `<ellipse class="garden-leaf" style="--leaf:${i}" cx="${x}" cy="${y}" rx="28" ry="38" fill="${['#34d399','#6ee7b7','#10b981'][i%3]}" transform="rotate(${i%2 ? 35 : -35} ${x} ${y})"/>`).join('')}</svg><div class="garden-clock"><strong data-garden-clock>${minutes}:00</strong><span data-garden-breath>One quiet moment.</span></div></div><progress max="100" value="0" aria-label="Focus session progress"></progress><div class="surprise-controls"><button type="button" class="rich-button" data-garden-start>▶ Begin focus</button><button type="button" data-garden-reset>↻ Reset</button></div><p data-garden-status role="status">Your garden grows as you focus. No account. No distractions.</p></section>`;
  }
  if (block.type === 'luckyWheel') {
    const options = items.length >= 2 ? items : [];
    const palette = ['#6366f1','#0891b2','#db2777','#7c3aed','#059669','#d97706'];
    const step = 360 / Math.max(1,options.length);
    const point = (angle: number, radius: number) => [160+Math.cos(angle*Math.PI/180)*radius,160+Math.sin(angle*Math.PI/180)*radius];
    return `<section class="rich-widget surprise-wheel" style="${style}" data-lucky-wheel>${heading}${options.length ? `<div class="wheel-stage"><span class="wheel-pointer" aria-hidden="true">▼</span><svg viewBox="0 0 320 320" role="img" aria-label="Wheel of ${options.length} choices"><g class="wheel-disc">${options.map((item,i) => {
      const start = point(i*step-90,148), end = point((i+1)*step-90,148), mid = point((i+.5)*step-90,104);
      return `<path d="M160 160 L${start.join(' ')} A148 148 0 ${step>180 ? 1 : 0} 1 ${end.join(' ')} Z" fill="${color(item.color,palette[i%palette.length])}" stroke="#ffffff30" stroke-width="2"/><text x="${mid[0]}" y="${mid[1]}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="21" font-weight="800">${i+1}</text>`;
    }).join('')}</g><circle cx="160" cy="160" r="31" fill="#0f172a" stroke="#ffffff80" stroke-width="2"/><text x="160" y="168" text-anchor="middle" fill="#fff" font-size="24">✧</text></svg></div><ol class="wheel-legend">${options.map(item => `<li data-wheel-option>${esc(item.title || item.label)}</li>`).join('')}</ol><div class="surprise-controls"><button type="button" class="rich-button" data-wheel-spin>${esc(p.buttonLabel || 'Spin the wheel')}</button><button type="button" data-wheel-reset>Reset</button></div><p data-wheel-result role="status">A little chance. A new possibility.</p><small>For fun and inspiration — no real prizes are awarded.</small>` : '<p class="rich-empty">Add at least two options in Properties.</p>'}</section>`;
  }
  return '';
}

// Self-contained so the exact runtime also works in exported, minified sites.
export function initSurpriseWidgets(root: ParentNode) {
  const cleanups: (() => void)[] = [];
  const listen = (element: EventTarget, name: string, handler: EventListener) => {
    element.addEventListener(name,handler);
    cleanups.push(() => element.removeEventListener(name,handler));
  };
  root.querySelectorAll<HTMLElement>('[data-orbital]').forEach(host => {
    const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-orbit-card]'));
    if (!cards.length) return;
    const stage = host.querySelector<HTMLElement>('.orbit-stage')!;
    let active = 0, startX: number | null = null;
    const show = (next: number) => {
      active = (next+cards.length)%cards.length;
      cards.forEach((card,i) => {
        let offset = i-active;
        if (offset > cards.length/2) offset -= cards.length;
        if (offset < -cards.length/2) offset += cards.length;
        card.style.setProperty('--offset',String(offset));
        card.style.zIndex = String(cards.length-Math.abs(offset));
        card.style.opacity = Math.abs(offset)>1 ? '0' : i===active ? '1' : '.45';
        card.inert = i!==active;
        card.setAttribute('aria-hidden',String(i!==active));
      });
      host.querySelector('[data-orbit-position]')!.textContent = `${active+1} / ${cards.length} · ${cards[active].querySelector('h4')?.textContent || ''}`;
    };
    listen(host.querySelector('[data-orbit-prev]')!,'click',() => show(active-1));
    listen(host.querySelector('[data-orbit-next]')!,'click',() => show(active+1));
    listen(stage,'keydown',event => {
      const e = event as KeyboardEvent;
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') { e.preventDefault(); e.stopPropagation(); show(active+(e.key==='ArrowLeft' ? -1 : 1)); }
    });
    listen(stage,'pointerdown',event => { if (!(event.target as Element).closest('a,button')) startX=(event as PointerEvent).clientX; });
    listen(stage,'pointerup',event => {
      if (startX!==null && Math.abs((event as PointerEvent).clientX-startX)>35) show(active+((event as PointerEvent).clientX<startX ? 1 : -1));
      startX=null;
    });
    listen(stage,'pointercancel',() => { startX=null; });
    show(0);
  });
  root.querySelectorAll<HTMLButtonElement>('.prism-card').forEach(button => {
    listen(button,'click',() => {
      const flipped = button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(flipped));
      button.querySelector('.prism-front')!.setAttribute('aria-hidden',String(flipped));
      button.querySelector('.prism-back')!.setAttribute('aria-hidden',String(!flipped));
      button.setAttribute('aria-label',`${flipped ? 'Return from' : 'Reveal'} ${button.querySelector('strong')?.textContent}`);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-neon-sketch]').forEach(host => {
    const canvas = host.querySelector('canvas')!, ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ink = host.querySelector<HTMLInputElement>('[data-sketch-color]')!;
    const size = host.querySelector<HTMLInputElement>('[data-sketch-size]')!;
    const mirror = host.querySelector<HTMLInputElement>('[data-sketch-mirror]')!;
    const status = host.querySelector<HTMLElement>('[data-sketch-status]')!;
    const history: ImageData[] = [];
    let previous: {x:number;y:number} | null = null, pointer: number | null = null;
    const clear = () => { ctx.fillStyle='#080d20'; ctx.fillRect(0,0,canvas.width,canvas.height); };
    const snapshot = () => { history.push(ctx.getImageData(0,0,canvas.width,canvas.height)); if(history.length>8) history.shift(); };
    const point = (event: PointerEvent) => {
      const rect=canvas.getBoundingClientRect();
      return {x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};
    };
    const stroke = (from: {x:number;y:number},to: {x:number;y:number}) => {
      ctx.save(); ctx.strokeStyle=ink.value; ctx.fillStyle=ink.value; ctx.lineWidth=Number(size.value); ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.shadowColor=ink.value; ctx.shadowBlur=host.dataset.glow==='true' ? Number(size.value)*3 : 0;
      const line = (a: typeof from,b: typeof from) => {
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        if(a.x===b.x && a.y===b.y) { ctx.beginPath(); ctx.arc(a.x,a.y,ctx.lineWidth/2,0,Math.PI*2); ctx.fill(); }
      };
      line(from,to);
      if(mirror.checked) line({x:canvas.width-from.x,y:from.y},{x:canvas.width-to.x,y:to.y});
      ctx.restore();
    };
    const undo = () => { const image=history.pop(); if(image) ctx.putImageData(image,0,0); status.textContent='Last stroke undone.'; };
    clear();
    listen(canvas,'pointerdown',event => {
      const e=event as PointerEvent;
      if(e.button!==0 || pointer!==null) return;
      e.preventDefault(); canvas.focus(); snapshot(); pointer=e.pointerId; previous=point(e); canvas.setPointerCapture(e.pointerId); stroke(previous,previous);
      status.textContent='Creating a little magic…';
    });
    listen(canvas,'pointermove',event => {
      const e=event as PointerEvent;
      if(pointer!==e.pointerId || !previous) return;
      const next=point(e); stroke(previous,next); previous=next;
    });
    const stop = () => { previous=null; pointer=null; };
    listen(canvas,'pointerup',stop); listen(canvas,'pointercancel',stop); listen(canvas,'lostpointercapture',stop);
    listen(canvas,'keydown',event => {
      const e=event as KeyboardEvent;
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='z') { e.preventDefault(); e.stopPropagation(); undo(); }
    });
    listen(host.querySelector('[data-sketch-undo]')!,'click',undo);
    listen(host.querySelector('[data-sketch-clear]')!,'click',() => { snapshot(); clear(); status.textContent='A fresh canvas.'; });
    listen(host.querySelector('[data-sketch-save]')!,'click',() => {
      canvas.toBlob(blob => {
        if(!blob) { status.textContent='Could not save this drawing.'; return; }
        const url=URL.createObjectURL(blob), link=document.createElement('a');
        link.href=url; link.download='neon-sketch.png'; link.click();
        setTimeout(() => URL.revokeObjectURL(url),1000);
        status.textContent='PNG ready to download.';
      },'image/png');
    });
  });
  root.querySelectorAll<HTMLElement>('[data-focus-garden]').forEach(host => {
    const total = Math.max(1,Number(host.dataset.minutes)||5)*60000;
    let remaining=total, deadline=0, running=false, started=false;
    const button=host.querySelector<HTMLButtonElement>('[data-garden-start]')!;
    const status=host.querySelector<HTMLElement>('[data-garden-status]')!;
    const update = () => {
      if(running) remaining=Math.max(0,deadline-Date.now());
      const elapsed=total-remaining, seconds=Math.ceil(remaining/1000);
      host.querySelector('[data-garden-clock]')!.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
      (host.querySelector('progress') as HTMLProgressElement).value=elapsed/total*100;
      host.style.setProperty('--garden-growth',String(.25+.75*elapsed/total));
      host.dataset.focusState=running ? 'running' : remaining===0 ? 'complete' : started ? 'paused' : 'ready';
      host.querySelector('[data-garden-breath]')!.textContent=running ? (elapsed%10000<4000 ? 'Breathe in…' : 'Breathe out…') : remaining===0 ? 'You made space to grow.' : 'One quiet moment.';
      if(running && remaining===0) { running=false; host.dataset.focusState='complete'; status.textContent='Session complete. Your garden is in bloom.'; }
      button.textContent=running ? 'Ⅱ Pause' : remaining===0 ? '↻ Grow again' : started ? '▶ Resume focus' : '▶ Begin focus';
    };
    listen(button,'click',() => {
      if(running) { remaining=Math.max(0,deadline-Date.now()); running=false; status.textContent='Paused. Come back when you are ready.'; }
      else { if(remaining===0) remaining=total; deadline=Date.now()+remaining; running=true; started=true; status.textContent='Let everything else wait for a moment.'; }
      update();
    });
    listen(host.querySelector('[data-garden-reset]')!,'click',() => { running=false; started=false; remaining=total; status.textContent='A fresh start.'; update(); });
    update();
    const timer=setInterval(update,200);
    cleanups.push(() => clearInterval(timer));
  });
  root.querySelectorAll<HTMLElement>('[data-lucky-wheel]').forEach(host => {
    const options=Array.from(host.querySelectorAll<HTMLElement>('[data-wheel-option]'));
    if(options.length<2) return;
    const disc=host.querySelector<SVGElement>('.wheel-disc')!;
    const button=host.querySelector<HTMLButtonElement>('[data-wheel-spin]')!;
    const result=host.querySelector<HTMLElement>('[data-wheel-result]')!;
    let rotation=0, spinning=false, timer: ReturnType<typeof setTimeout>;
    const finish = (index: number) => {
      if(!spinning) return;
      clearTimeout(timer); spinning=false; button.disabled=false; host.dataset.wheelState='ready';
      host.dataset.resultIndex=String(index); result.textContent=`✧ ${options[index].textContent}`;
    };
    listen(button,'click',() => {
      if(spinning) return;
      const random=new Uint32Array(1); crypto.getRandomValues(random);
      const index=Math.floor(random[0]/4294967296*options.length);
      const target=360-(index+.5)*360/options.length;
      rotation+=1800+((target-rotation%360+360)%360);
      spinning=true; button.disabled=true; host.dataset.wheelState='spinning'; result.textContent='Finding your next possibility…';
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      disc.style.transition=reduced ? 'none' : 'transform 2.8s cubic-bezier(.15,.7,.15,1)';
      disc.style.transform=`rotate(${rotation}deg)`;
      if(reduced) finish(index);
      else timer=setTimeout(() => finish(index),2900);
    });
    listen(host.querySelector('[data-wheel-reset]')!,'click',() => {
      clearTimeout(timer); spinning=false; rotation=0; disc.style.transition='none'; disc.style.transform='rotate(0deg)';
      button.disabled=false; host.dataset.wheelState='ready'; delete host.dataset.resultIndex; result.textContent='Ready for a new possibility.';
    });
    host.dataset.wheelState='ready';
    cleanups.push(() => clearTimeout(timer));
  });
  return () => cleanups.forEach(cleanup => cleanup());
}
