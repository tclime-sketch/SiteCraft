// Standalone runtime, shared by the canvas and exported sites.
export function initHabitationRun(root: ParentNode) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>('[data-habitation]').forEach(widget => {
    const canvas = widget.querySelector('canvas')!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scoreLabel = widget.querySelector<HTMLElement>('[data-run-score]')!;
    const bestLabel = widget.querySelector<HTMLElement>('[data-run-best]')!;
    const statusLabel = widget.querySelector<HTMLElement>('[data-run-status]')!;
    const progress = widget.querySelector<HTMLProgressElement>('progress')!;
    const jumpButton = widget.querySelector<HTMLButtonElement>('[data-run-jump]')!;
    const pauseButton = widget.querySelector<HTMLButtonElement>('[data-run-pause]')!;
    const muteButton = widget.querySelector<HTMLButtonElement>('[data-run-mute]')!;
    const difficulty = widget.dataset.difficulty || 'normal';
    const baseSpeed = difficulty === 'easy' ? 230 : difficulty === 'hard' ? 340 : 280;
    const goal = 300000;
    const ground = 286;
    let status: 'ready' | 'running' | 'paused' | 'over' | 'won' = 'ready';
    let score = 0, best = 0, height = 0, velocity = 0, distance = 0, jumps = 0, previous = 0, raf = 0, sceneTime = 0;
    let muted = widget.dataset.sound !== 'true';
    let audioContext: AudioContext | null = null;
    let obstacles: { x: number; width: number; height: number; scored: boolean; color: string }[] = [];
    let sparks: { x: number; y: number; age: number }[] = [];
    const key = 'sitecraft:habitation:2:' + difficulty;
    try { best = Math.max(0, Math.min(goal, Number(localStorage.getItem(key)) || 0)); } catch {}
    const listen = (element: EventTarget, name: string, handler: EventListener) => {
      element.addEventListener(name, handler);
      cleanups.push(() => element.removeEventListener(name, handler));
    };
    const money = (value: number) => '€' + value.toLocaleString('en-US');
    const sound = (frequency: number) => {
      if (muted) return;
      try {
        audioContext ??= new AudioContext();
        void audioContext.resume();
        const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.035, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .12);
        oscillator.connect(gain); gain.connect(audioContext.destination);
        oscillator.start(); oscillator.stop(audioContext.currentTime + .13);
      } catch {}
    };
    const updateUi = () => {
      widget.dataset.runState = status;
      scoreLabel.textContent = money(score);
      bestLabel.textContent = money(best);
      progress.value = score;
      statusLabel.textContent = status === 'won' ? 'YOU WIN! Your €300,000 home is yours.' : status === 'over' ? 'A house caught you! Try again.' : status === 'paused' ? 'Paused · press P or Resume' : status === 'ready' ? 'Your first home starts with one jump.' : `${score / 10000} / 30 houses cleared`;
      jumpButton.textContent = status === 'ready' || status === 'over' || status === 'won' ? '▶ Start run' : '↑ Jump';
      jumpButton.disabled = status === 'paused';
      pauseButton.textContent = status === 'paused' ? '▶ Resume' : 'Ⅱ Pause';
      pauseButton.disabled = !['running', 'paused'].includes(status);
      muteButton.textContent = muted ? 'Sound off' : 'Sound on';
      muteButton.setAttribute('aria-pressed', String(!muted));
    };
    const reset = () => {
      score = 0; height = 0; velocity = 0; distance = 0; jumps = 0;
      obstacles = [{ x: 820, width: 42, height: 42, scored: false, color: '#f59e0b' }];
      sparks = [];
      status = 'running'; previous = performance.now(); updateUi();
    };
    const jump = () => {
      if (['ready', 'over', 'won'].includes(status)) { reset(); return; }
      if (status !== 'running') return;
      if (height <= .1 || (widget.dataset.doubleJump !== 'false' && jumps < 2)) {
        velocity = 550; jumps++; sound(440 + jumps * 100);
      }
    };
    const togglePause = () => {
      if (status === 'running') status = 'paused';
      else if (status === 'paused') { status = 'running'; previous = performance.now(); }
      updateUi();
    };
    listen(jumpButton, 'click', jump);
    listen(canvas, 'pointerdown', event => { event.preventDefault(); canvas.focus(); jump(); });
    listen(pauseButton, 'click', togglePause);
    listen(widget.querySelector('[data-run-restart]')!, 'click', reset);
    listen(muteButton, 'click', () => { muted = !muted; updateUi(); });
    listen(widget, 'keydown', event => {
      const e = event as KeyboardEvent;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) jump(); }
      if (e.key.toLowerCase() === 'p') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) togglePause(); }
    });
    listen(document, 'visibilitychange', () => { if (document.hidden && status === 'running') { status = 'paused'; updateUi(); } });
    const house = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color; ctx.fillRect(x, y - h, w, h);
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(x - 5, y - h); ctx.lineTo(x + w / 2, y - h - 17); ctx.lineTo(x + w + 5, y - h); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.fillRect(x + 7, y - h + 8, 9, 10);
      ctx.fillStyle = '#475569'; ctx.fillRect(x + w - 17, y - 22, 10, 22);
    };
    const draw = (now: number) => {
      const dt = Math.min(.035, Math.max(0, (now - (previous || now)) / 1000));
      previous = now;
      if (status === 'running') {
        sceneTime += dt;
        const speed = baseSpeed + Math.min(90, score / 4000);
        distance += speed * dt;
        height += velocity * dt; velocity -= 1450 * dt;
        if (height <= 0) { height = 0; velocity = 0; jumps = 0; }
        for (const obstacle of obstacles) {
          obstacle.x -= speed * dt;
          if (!obstacle.scored && obstacle.x + obstacle.width < 102) {
            obstacle.scored = true; score += 10000;
            best = Math.max(best, score);
            try { localStorage.setItem(key, String(best)); } catch {}
            sparks.push({ x: 120, y: ground - height - 60, age: 0 }); sound(880);
            if (score >= goal) status = 'won';
            updateUi();
          }
          if (obstacle.x < 130 && obstacle.x + obstacle.width > 106 && height < obstacle.height + 12 && status === 'running') {
            status = 'over'; sound(140); updateUi();
          }
        }
        obstacles = obstacles.filter(obstacle => obstacle.x > -100);
        if (!obstacles.length || obstacles[obstacles.length - 1].x < 400) {
          obstacles.push({ x: 820, width: 38 + Math.random() * 12, height: 34 + Math.random() * 16, scored: false, color: ['#f59e0b', '#fb7185', '#38bdf8'][Math.floor(Math.random() * 3)] });
        }
        sparks.forEach(spark => { spark.age += dt; spark.y -= dt * 30; });
        sparks = sparks.filter(spark => spark.age < 1);
      }
      const theme = widget.dataset.scenery || 'sunset';
      const sky = ctx.createLinearGradient(0, 0, 0, ground);
      sky.addColorStop(0, theme === 'night' ? '#111b45' : theme === 'day' ? '#7dd3fc' : '#c4b5fd');
      sky.addColorStop(1, theme === 'night' ? '#334d79' : theme === 'day' ? '#e0f2fe' : '#fed7aa');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 800, 360);
      ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(670, 65, 29, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 10; i++) {
        const x = ((i * 110 - distance * .12) % 1100 + 1100) % 1100 - 120;
        ctx.fillStyle = theme === 'night' ? '#243b60' : '#94a3b855'; ctx.fillRect(x, 160 - (i % 3) * 20, 70, 126 + (i % 3) * 20);
        ctx.fillStyle = '#ffffff55';
        for (let j = 0; j < 4; j++) ctx.fillRect(x + 10 + (j % 2) * 28, 180 + Math.floor(j / 2) * 25, 12, 12);
      }
      ctx.fillStyle = '#475569'; ctx.fillRect(0, ground, 800, 74);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, ground, 800, 5);
      ctx.fillStyle = '#cbd5e1';
      for (let i = 0; i < 12; i++) ctx.fillRect(((i * 85 - distance) % 1020 + 1020) % 1020 - 100, 328, 42, 3);
      obstacles.forEach(obstacle => house(obstacle.x, ground, obstacle.width, obstacle.height, obstacle.color));
      // Young runner: head, hair, shirt, backpack and animated legs.
      const py = ground - height;
      const stride = status === 'running' && height === 0 ? Math.sin(sceneTime * 22) * 10 : 4;
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(115, py - 22); ctx.lineTo(110 - stride, py - 3); ctx.moveTo(119, py - 22); ctx.lineTo(124 + stride, py - 3); ctx.stroke();
      ctx.fillStyle = widget.dataset.runnerColor || '#6366f1'; ctx.fillRect(105, py - 48, 24, 28);
      ctx.fillStyle = '#f97316'; ctx.fillRect(99, py - 45, 8, 20);
      ctx.fillStyle = '#f1bb91'; ctx.beginPath(); ctx.arc(118, py - 59, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.arc(116, py - 64, 11, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.fillRect(123, py - 61, 2, 3);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center';
      sparks.forEach(spark => { ctx.globalAlpha = 1 - spark.age; ctx.fillText('+€10,000', spark.x, spark.y); }); ctx.globalAlpha = 1;
      if (status !== 'running') {
        ctx.fillStyle = '#0f172abf'; ctx.fillRect(0, 0, 800, 360);
        ctx.fillStyle = '#fff'; ctx.font = '800 38px system-ui';
        ctx.fillText(status === 'won' ? 'YOU WIN!' : status === 'over' ? 'One more run?' : status === 'paused' ? 'Paused' : 'HABITATION RUN', 400, 145);
        ctx.font = '16px system-ui';
        ctx.fillText(status === 'won' ? '€300,000 · Welcome home.' : status === 'paused' ? 'Take a breath. Your home can wait.' : 'Clear 30 houses. Earn your €300,000 home.', 400, 182);
        ctx.fillText(status === 'paused' ? 'Press P to resume' : 'Click / tap or press Space', 400, 220);
        if (status === 'won') {
          for (let i = 0; i < 45; i++) { ctx.fillStyle = ['#818cf8','#fbbf24','#34d399'][i % 3]; ctx.fillRect((i * 97) % 800, (i * 43) % 320, 5, 9); }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    updateUi();
    raf = requestAnimationFrame(draw);
    cleanups.push(() => { cancelAnimationFrame(raf); if (audioContext) void audioContext.close(); });
  });
  return () => cleanups.forEach(cleanup => cleanup());
}
