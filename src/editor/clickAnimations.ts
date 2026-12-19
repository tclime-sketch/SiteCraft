export type ClickAnimationName =
  | 'none'
  | 'explosion'
  | 'confetti'
  | 'sparkles'
  | 'ripple'
  | 'bounce'
  | 'shake'
  | 'pulse'
  | 'fireworks'
  | 'hearts'
  | 'stars'
  | 'shockwave'
  | 'glow';

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function makeParticle(container: HTMLElement, text: string, x: number, y: number, dx: number, dy: number, size: number, duration: number) {
  const el = document.createElement('span');
  el.className = 'sb-anim-particle';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.fontSize = `${size}px`;
  el.style.setProperty('--dx', `${dx}px`);
  el.style.setProperty('--dy', `${dy}px`);
  el.style.setProperty('--dur', `${duration}ms`);
  container.appendChild(el);
  setTimeout(() => el.remove(), duration + 50);
}

function burst(container: HTMLElement, chars: string[], count: number, spread: number, sizeMin: number, sizeMax: number, durMin: number, durMax: number) {
  const rect = container.getBoundingClientRect();
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(spread * 0.2, spread);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - rand(0, spread * 0.2);
    const ch = chars[Math.floor(rand(0, chars.length))];
    makeParticle(container, ch, cx, cy, dx, dy, rand(sizeMin, sizeMax), rand(durMin, durMax));
  }
}

export function playClickAnimation(target: HTMLElement, name: ClickAnimationName | string | undefined) {
  if (!name || name === 'none') return;

  // button pop effects
  if (name === 'bounce' || name === 'shake' || name === 'pulse' || name === 'glow') {
    target.classList.remove('sb-anim-bounce', 'sb-anim-shake', 'sb-anim-pulse', 'sb-anim-glow');
    // force reflow
    void target.offsetWidth;
    target.classList.add(`sb-anim-${name}`);
    setTimeout(() => target.classList.remove(`sb-anim-${name}`), 700);
    if (name !== 'glow') return; // glow also gets sparkles below? no, just glow
    // glow can also have a small sparkle
  }

  // particle-based effects need a host container
  let host = target.querySelector(':scope > .sb-anim-host') as HTMLElement | null;
  if (!host) {
    host = document.createElement('span');
    host.className = 'sb-anim-host';
    target.appendChild(host);
  }

  switch (name) {
    case 'explosion':
      burst(host, ['●', '✦', '✸', '◆', '⬤'], 18, 90, 10, 22, 500, 900);
      break;
    case 'confetti':
      burst(host, ['■', '●', '▲', '♦', '★', '⬟'], 26, 110, 10, 18, 700, 1200);
      break;
    case 'sparkles':
      burst(host, ['✦', '✧', '✨', '⋆', '✺'], 16, 70, 12, 24, 500, 900);
      break;
    case 'ripple': {
      const ring = document.createElement('span');
      ring.className = 'sb-anim-ring';
      host.appendChild(ring);
      setTimeout(() => ring.remove(), 700);
      break;
    }
    case 'fireworks':
      burst(host, ['✦', '★', '●', '✸'], 14, 80, 10, 20, 500, 900);
      setTimeout(() => burst(host, ['✧', '●', '✺'], 10, 60, 8, 16, 400, 800), 120);
      break;
    case 'hearts':
      burst(host, ['❤', '💖', '💕', '♥'], 16, 90, 14, 26, 700, 1200);
      break;
    case 'stars':
      burst(host, ['★', '⭐', '✦', '✧', '✩'], 18, 90, 12, 24, 600, 1000);
      break;
    case 'shockwave': {
      const ring = document.createElement('span');
      ring.className = 'sb-anim-ring sb-anim-ring-strong';
      host.appendChild(ring);
      burst(host, ['✦', '·', '•'], 10, 70, 8, 16, 400, 700);
      setTimeout(() => ring.remove(), 700);
      break;
    }
    case 'glow':
      burst(host, ['✨', '✦'], 8, 50, 10, 18, 500, 800);
      break;
    default:
      break;
  }
}
