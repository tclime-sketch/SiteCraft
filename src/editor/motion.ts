export type MotionPoint = { dx: number; dy: number; t: number };
export type MotionPath = { durationMs: number; points: MotionPoint[] };

export const MOTION_PRESETS: Record<string, MotionPath> = {
  shake: { durationMs: 650, points: [{dx:0,dy:0,t:0},{dx:-8,dy:0,t:100},{dx:8,dy:0,t:200},{dx:-6,dy:0,t:300},{dx:6,dy:0,t:400},{dx:0,dy:0,t:650}] },
  bounce: { durationMs: 800, points: [{dx:0,dy:0,t:0},{dx:0,dy:-22,t:220},{dx:0,dy:0,t:430},{dx:0,dy:-8,t:570},{dx:0,dy:0,t:800}] },
  circle: { durationMs: 1400, points: [{dx:0,dy:-18,t:0},{dx:18,dy:0,t:350},{dx:0,dy:18,t:700},{dx:-18,dy:0,t:1050},{dx:0,dy:-18,t:1400}] },
  slide: { durationMs: 700, points: [{dx:-45,dy:0,t:0},{dx:0,dy:0,t:700}] },
  wiggle: { durationMs: 700, points: [{dx:0,dy:0,t:0},{dx:3,dy:-3,t:120},{dx:-3,dy:3,t:240},{dx:3,dy:3,t:360},{dx:-3,dy:-3,t:480},{dx:0,dy:0,t:700}] },
};

export function playMotion(target: HTMLElement, motion?: MotionPath) {
  if (!motion?.points || motion.points.length < 2) return;
  const duration = Math.max(100, Number(motion.durationMs) || 1000);
  const start = performance.now();
  const tick = (now: number) => {
    const elapsed = Math.min(duration, now - start);
    const pts = motion.points;
    let p1 = pts[0], p2 = pts[pts.length - 1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (elapsed >= pts[i].t && elapsed <= pts[i + 1].t) { p1 = pts[i]; p2 = pts[i + 1]; break; }
    }
    const ratio = Math.min(1, Math.max(0, (elapsed - p1.t) / Math.max(1, p2.t - p1.t)));
    target.style.transform = `translate(${p1.dx + (p2.dx - p1.dx) * ratio}px, ${p1.dy + (p2.dy - p1.dy) * ratio}px)`;
    if (elapsed < duration) requestAnimationFrame(tick);
    else target.style.transform = '';
  };
  requestAnimationFrame(tick);
}
