// Runs in exported documents and the isolated preview iframe.
(function () {
  const config = JSON.parse(document.getElementById('sb-site-config').textContent);
  const storageKey = 'sitecraft:visits:' + config.site;
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  const saved = read(storageKey, []);
  const visits = (Array.isArray(saved) ? saved : []).filter(id => id !== config.current && config.pages.some(p => p.id === id));
  document.querySelectorAll('[data-recently-viewed]').forEach(widget => {
    const list = widget.querySelector('[data-recent-list]');
    const limit = Math.max(1, Math.min(20, Number(widget.dataset.limit) || 5));
    const render = () => {
      list.replaceChildren();
      visits.slice(0, limit).forEach(id => {
        const page = config.pages.find(p => p.id === id);
        const link = document.createElement('a');
        link.className = 'sb-recent-link';
        link.href = page.fileName;
        link.textContent = page.name;
        list.append(link);
      });
      widget.querySelector('[data-recent-empty]').hidden = visits.length > 0;
      widget.querySelector('[data-recent-clear]').hidden = visits.length === 0;
    };
    widget.querySelector('[data-recent-clear]').addEventListener('click', () => {
      visits.length = 0;
      write(storageKey, [config.current]);
      document.querySelectorAll('[data-recently-viewed]').forEach(el => el.dispatchEvent(new Event('sb-recent-refresh')));
    });
    widget.addEventListener('sb-recent-refresh', render);
    render();
  });
  if (config.recordVisits !== false) write(storageKey, [config.current, ...visits].slice(0, 20));

  document.querySelectorAll('[data-print-page]').forEach(button => {
    button.addEventListener('click', () => window.print());
  });
  document.querySelectorAll('.sb-search-form').forEach(form => {
    form.addEventListener('submit', event => {
      const input = form.elements.namedItem('q');
      input.value = input.value.trim();
      if (!input.value) { event.preventDefault(); input.focus(); }
    });
  });
  document.querySelectorAll('[data-toggle-widget]').forEach(widget => {
    const button = widget.querySelector('[role="switch"]');
    const key = 'sitecraft:toggle:' + config.site + ':' + config.current + ':' + widget.dataset.toggleWidget;
    let on = button.getAttribute('aria-checked') === 'true';
    const persist = widget.dataset.remember === 'true';
    if (persist) { const saved = read(key, null); if (typeof saved === 'boolean') on = saved; }
    const apply = () => {
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-checked', String(on));
      button.querySelector('[data-toggle-label]').textContent = on ? widget.dataset.onLabel : widget.dataset.offLabel;
      const message = widget.querySelector('[data-toggle-content]');
      message.textContent = (on ? widget.dataset.onText : widget.dataset.offText) || '';
      message.hidden = !message.textContent;
      const target = Array.from(document.querySelectorAll('[data-block-id]')).find(el => el.dataset.blockId === widget.dataset.target);
      if (target && !target.contains(widget)) target.classList.toggle('sb-toggle-hidden', !on);
    };
    button.addEventListener('click', () => { on = !on; if (persist) write(key, on); apply(); });
    apply();
  });
  document.querySelectorAll('[data-appear-after]').forEach(element => {
    const delay = Math.max(0, Math.min(3600000, Number(element.dataset.appearAfter) || 0));
    if (delay) setTimeout(() => element.classList.remove('sb-waiting'), delay);
  });
})();
