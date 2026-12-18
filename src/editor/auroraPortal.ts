export function initAuroraPortal(root: ParentNode) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>('[data-aurora]').forEach(host => {
    const canvas = host.querySelector('canvas')!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width = 600, height = 380, raf = 0, last = 0, time = 0, visible = true;
    const pointer = { x: .5, y: .5, active: false };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const count = Math.max(20, Math.min(160, Number(host.dataset.particles) || 70));
    const speed = Math.max(.1, Math.min(3, Number(host.dataset.speed) || 1));
    const stars = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), radius: .5 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2 }));
    let ripples: { x: number; y: number; age: number }[] = [];
    const resize = () => {
      width = host.clientWidth; height = host.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
    intersection.observe(host);
    const move = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = (event.clientY - rect.top) / rect.height;
      pointer.active = true;
    };
    const leave = () => { pointer.active = false; };
    const burst = (event: PointerEvent) => {
      if ((event.target as Element).closest('a,button')) return;
      move(event);
      ripples.push({ x: pointer.x * width, y: pointer.y * height, age: 0 });
      ripples = ripples.slice(-6);
    };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointerdown', burst);
    const draw = (now: number) => {
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (visible) {
        if (!reduced.matches) time += dt * speed;
        ctx.clearRect(0, 0, width, height);
        const x = (pointer.active ? pointer.x : .55 + Math.sin(time * .2) * .2) * width;
        const y = (pointer.active ? pointer.y : .5) * height;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(width, height) * .7);
        gradient.addColorStop(0, host.dataset.accent || '#818cf8'); gradient.addColorStop(1, 'transparent');
        ctx.globalAlpha = .3; ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = 1;
        stars.forEach(star => {
          const sx = (star.x + Math.sin(time * .15 + star.phase) * .015) * width;
          const sy = (star.y + Math.cos(time * .12 + star.phase) * .02) * height;
          const distance = Math.hypot(sx - x, sy - y);
          if (pointer.active && distance < 130) {
            ctx.strokeStyle = `rgba(165,180,252,${(1 - distance / 130) * .45})`;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke();
          }
          ctx.globalAlpha = .4 + (Math.sin(time + star.phase) + 1) * .3;
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, star.radius, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
        if (!reduced.matches) ripples.forEach(ripple => {
          ripple.age += dt;
          ctx.strokeStyle = `rgba(196,181,253,${Math.max(0, 1 - ripple.age)})`;
          ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ripple.x, ripple.y, ripple.age * 240, 0, Math.PI * 2); ctx.stroke();
        });
        ripples = ripples.filter(ripple => ripple.age < 1);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cleanups.push(() => {
      cancelAnimationFrame(raf); observer.disconnect(); intersection.disconnect();
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); host.removeEventListener('pointerdown', burst);
    });
  });
  return () => cleanups.forEach(cleanup => cleanup());
}
