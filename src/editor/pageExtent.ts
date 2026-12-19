/** Shared editor/export free-page sizing, including images and changing widget heights.
 * Self-contained because exported documents embed this function with toString().
 */
export function initPageExtent(canvas: HTMLElement, selector = ':scope > .sb-placed') {
  const observed = new Set<Element>();
  const measure = () => {
    let bottom = 0;
    if (canvas.dataset.layout === 'free') {
      canvas.querySelectorAll<HTMLElement>(selector).forEach(widget => {
        bottom = Math.max(bottom, widget.offsetTop + widget.offsetHeight + 80);
      });
    }
    const value = `${Math.ceil(bottom)}px`;
    if (canvas.style.getPropertyValue('--page-content-min') !== value) canvas.style.setProperty('--page-content-min', value);
  };
  const resize = new ResizeObserver(measure);
  const sync = () => {
    const widgets = new Set(canvas.querySelectorAll(selector));
    observed.forEach(widget => { if (!widgets.has(widget)) { resize.unobserve(widget); observed.delete(widget); } });
    widgets.forEach(widget => { if (!observed.has(widget)) { resize.observe(widget); observed.add(widget); } });
    measure();
  };
  resize.observe(canvas);
  const changes = new MutationObserver(sync);
  changes.observe(canvas, {childList:true, attributes:true, attributeFilter:['data-layout']});
  sync();
  return () => { resize.disconnect(); changes.disconnect(); canvas.style.removeProperty('--page-content-min'); };
}
