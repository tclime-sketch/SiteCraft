// Self-contained: the same initializer runs in the editor and exported documents.
export function initRichWidgets(root: ParentNode, allowAutoplay = true) {
  allowAutoplay = allowAutoplay && document.documentElement.dataset.livePreview !== 'true';
  const cleanups: (() => void)[] = [];
  const listen = (element: EventTarget, name: string, handler: EventListener) => {
    element.addEventListener(name, handler);
    cleanups.push(() => element.removeEventListener(name, handler));
  };
  root.querySelectorAll<HTMLElement>('[data-youtube-src]').forEach(host => {
    let activeFrame: HTMLIFrameElement | null = null;
    let handshake = 0;
    const status = document.createElement('p');
    status.className = 'rich-youtube-status';
    status.setAttribute('role', 'status');
    host.after(status);
    cleanups.push(() => { clearInterval(handshake); status.remove(); });
    listen(window, 'message', event => {
      const message = event as MessageEvent;
      if (!activeFrame || message.source !== activeFrame.contentWindow || !['https://www.youtube.com', 'https://www.youtube-nocookie.com'].includes(message.origin)) return;
      let data;
      try { data = typeof message.data === 'string' ? JSON.parse(message.data) : message.data; } catch { return; }
      if (data?.event === 'onReady') { clearInterval(handshake); status.textContent = ''; }
      if (data?.event === 'onError') {
        clearInterval(handshake);
        status.textContent = `YouTube error ${Number(data.info) || 'unknown'}. This video could not play here. Use “Watch on YouTube” below, or choose another video.`;
      }
    });
    const play = () => {
      if (host.querySelector('iframe')) return;
      const frame = document.createElement('iframe');
      const source = new URL(host.dataset.youtubeSrc!);
      source.searchParams.set('autoplay', '1');
      source.searchParams.set('enablejsapi', '1');
      if (/^https?:$/.test(location.protocol)) source.searchParams.set('origin', location.origin);
      frame.src = source.href;
      frame.title = host.dataset.title || 'YouTube video';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      host.replaceChildren(frame);
      activeFrame = frame;
      let attempts = 0;
      handshake = window.setInterval(() => {
        frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'sitecraft-player' }), source.origin);
        for (const name of ['onReady', 'onError']) {
          frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: [name] }), source.origin);
        }
        if (++attempts >= 20) {
          clearInterval(handshake);
          if (!status.textContent) status.textContent = 'Player not responding? Use “Watch on YouTube” below, or check your connection.';
        }
      }, 500);
    };
    const button = host.querySelector('button');
    if (button) listen(button, 'click', play);
    if (allowAutoplay && host.dataset.auto === 'true') play();
  });
  root.querySelectorAll<HTMLElement>('[data-rich-audio]').forEach(widget => {
    const tracks = Array.from(widget.querySelectorAll<HTMLElement>('[data-track]'));
    const audios = tracks.map(track => track.querySelector('audio')!);
    const status = widget.querySelector<HTMLElement>('.rich-audio-status')!;
    const play = (audio: HTMLAudioElement) => {
      if (!audio.getAttribute('src')) return;
      status.textContent = '';
      void audio.play().catch(() => { status.textContent = 'Unable to play this audio. Check the file or URL and try again.'; });
    };
    audios.forEach((audio, index) => {
      const button = tracks[index].querySelector<HTMLButtonElement>('[data-audio-play]')!;
      audio.volume = Math.max(0, Math.min(1, Number(widget.dataset.volume) / 100));
      const update = () => {
        button.textContent = audio.paused ? '▶' : '❚❚';
        button.setAttribute('aria-pressed', String(!audio.paused));
        button.setAttribute('aria-label', `${audio.paused ? 'Play' : 'Pause'} ${tracks[index].querySelector('.rich-track-name')?.textContent || 'audio'}`);
        widget.classList.toggle('is-playing', audios.some(item => !item.paused));
      };
      listen(button, 'click', () => { if (audio.paused) play(audio); else audio.pause(); });
      listen(audio, 'play', () => {
        if (widget.dataset.sequential === 'true') audios.forEach(other => { if (other !== audio) other.pause(); });
        update();
      });
      listen(audio, 'pause', update);
      listen(audio, 'ended', () => {
        update();
        if (widget.dataset.sequential === 'true') {
          const next = audios.slice(index + 1).find(item => !!item.getAttribute('src'));
          if (next) play(next);
        }
      });
      listen(audio, 'error', () => { status.textContent = 'Audio unavailable. Choose another file or check the URL.'; });
      cleanups.push(() => audio.pause());
    });
    widget.querySelectorAll<HTMLElement>('[data-skip]').forEach(button => listen(button, 'click', () => {
      const audio = audios[0];
      if (audio && Number.isFinite(audio.duration)) audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + Number(button.dataset.skip)));
    }));
    const speed = widget.querySelector<HTMLSelectElement>('[data-audio-speed]');
    if (speed) listen(speed, 'change', () => { audios.forEach(audio => { audio.playbackRate = Number(speed.value); }); });
  });
  root.querySelectorAll<HTMLElement>('[data-spotlight]').forEach(card => {
    listen(card, 'pointermove', event => {
      const pointer = event as PointerEvent;
      const rect = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (pointer.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (pointer.clientY - rect.top) / rect.height));
      card.style.setProperty('--light-x', `${x * 100}%`);
      card.style.setProperty('--light-y', `${y * 100}%`);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const tilt = Number(card.dataset.tilt) || 0;
        card.style.transform = `perspective(900px) rotateX(${(.5 - y) * tilt}deg) rotateY(${(x - .5) * tilt}deg)`;
      }
    });
    listen(card, 'pointerleave', () => {
      card.style.transform = '';
      card.style.removeProperty('--light-x');
      card.style.removeProperty('--light-y');
    });
  });
  return () => cleanups.forEach(cleanup => cleanup());
}
