export type TimelineKey = { offset: number; x: number; y: number; scale: number; rotation: number; opacity: number };
export type Timeline = { duration: number; delay: number; easing: string; trigger: 'load' | 'scroll' | 'hover' | 'click'; keys: TimelineKey[] };
export const EASINGS = ['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'cubic-bezier(0.34,1.56,0.64,1)'];
export function normalizedTimeline(input: Timeline): Timeline {
  const clamp = (v: any, low: number, high: number, fallback: number) => Number.isFinite(Number(v)) ? Math.max(low, Math.min(high, Number(v))) : fallback;
  return {
    duration: clamp(input.duration, 50, 60000, 1000), delay: clamp(input.delay, 0, 60000, 0),
    easing: EASINGS.includes(input.easing) ? input.easing : 'ease',
    trigger: ['load','scroll','hover','click'].includes(input.trigger) ? input.trigger : 'load',
    keys: (input.keys || []).slice(0,100).map(k => ({ offset: clamp(k.offset,0,1,0), x:clamp(k.x,-10000,10000,0), y:clamp(k.y,-10000,10000,0), scale:clamp(k.scale,0,10,1), rotation:clamp(k.rotation,-3600,3600,0), opacity:clamp(k.opacity,0,1,1) })).sort((a,b)=>a.offset-b.offset),
  };
}
/** Standalone native Web Animations runtime, embedded directly in exports. */
export function initTimelines(root: ParentNode) {
  const cleanup: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>('[data-sc-timeline]').forEach(element => {
    let data: any;
    try { data = JSON.parse(element.dataset.scTimeline || '{}'); } catch { return; }
    if (!Array.isArray(data.keys) || data.keys.length < 2) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let animation: Animation | undefined;
    const play = () => {
      animation?.cancel();
      if (reduced.matches) return;
      animation = element.animate(data.keys.map((k: any) => ({ offset:k.offset, transform:`translate(${k.x}px,${k.y}px) scale(${k.scale}) rotate(${k.rotation}deg)`, opacity:k.opacity })), { duration:data.duration, delay:data.delay, easing:data.easing, fill:'both' });
    };
    const stop = () => animation?.cancel();
    const event = data.trigger === 'hover' ? 'pointerenter' : 'click';
    let observer: IntersectionObserver | undefined;
    if (data.trigger === 'load') play();
    else if (data.trigger === 'scroll') {
      observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { play(); observer?.disconnect(); } }, { threshold: .15 });
      observer.observe(element);
    } else element.addEventListener(event, play);
    if (data.trigger === 'hover') element.addEventListener('pointerleave', stop);
    element.addEventListener('sc-preview', play);
    cleanup.push(() => { observer?.disconnect(); animation?.cancel(); element.removeEventListener(event, play); element.removeEventListener('pointerleave', stop); element.removeEventListener('sc-preview', play); });
  });
  return () => cleanup.forEach(fn => fn());
}
