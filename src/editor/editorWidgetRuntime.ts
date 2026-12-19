import type { AnyBlock } from '../types/blocks';
import { playClickAnimation } from './clickAnimations';
import { playMotion } from './motion';
import { printSite } from './printSite';
import { useEditorStore } from '../store/editorStore';

/** Editing-only event wiring for canonical site markup. No eval or script injection. */
export function initEditorWidget(root: HTMLElement, block: AnyBlock) {
  const cleanups: (()=>void)[] = [];
  const listen = (element: EventTarget, name: string, handler: EventListener) => {
    element.addEventListener(name, handler);
    cleanups.push(()=>element.removeEventListener(name, handler));
  };
  listen(root, 'click', event => {
    const target = event.target as Element;
    if (target.closest('a')) event.preventDefault(); // Navigate in Preview, not away from the editor.
    const reveal = target.closest<HTMLElement>('[data-sb-toggle]');
    if (reveal) {
      const panel = root.querySelector<HTMLElement>('#'+CSS.escape(reveal.dataset.sbToggle || ''));
      if (panel) panel.hidden = !panel.hidden;
    }
    const animated = target.closest<HTMLElement>('[data-sb-anim]');
    if (animated) playClickAnimation(animated, animated.dataset.sbAnim as any);
    const current=useEditorStore.getState().blocks.find(item=>item.id===block.id) || block;
    if (block.type === 'button' && (current.props as any).motionTrigger === 'click') {
      const button = target.closest<HTMLElement>('button,a');
      if (button) playMotion(button, current.motion);
    }
    const open = target.closest<HTMLElement>('[data-dialog-open]');
    const close = target.closest<HTMLElement>('[data-dialog-close]');
    const id = open?.dataset.dialogOpen || close?.dataset.dialogClose;
    if (id) {
      const overlay=root.querySelector<HTMLElement>('#'+CSS.escape(id));
      if(overlay) overlay.hidden=!!close;
    }
    if (target.closest('[data-print-page]')) {
      const state=useEditorStore.getState();printSite(state.pages,state.activePageId);
    }
    const copy=target.closest<HTMLElement>('[data-copy-text]');
    if(copy) {
      navigator.clipboard?.writeText(copy.dataset.copyText || '').then(()=>{
        const label=copy.textContent;copy.textContent='Copied!';
        const timer=setTimeout(()=>{copy.textContent=label;},1200);cleanups.push(()=>clearTimeout(timer));
      }).catch(()=>{});
    }
  });
  root.querySelectorAll<HTMLElement>('[data-sb-tabs]').forEach(tabs => listen(tabs,'click',event=>{
    const button=(event.target as Element).closest<HTMLElement>('[data-tab]');
    if(!button) return;
    tabs.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('is-active',el===button));
    tabs.querySelectorAll<HTMLElement>('[data-tab-content]').forEach(el=>el.hidden=el.dataset.tabContent!==button.dataset.tab);
  }));
  root.querySelectorAll<HTMLElement>('[data-sb-carousel]').forEach(carousel=>{
    const slides=Array.from(carousel.querySelectorAll<HTMLElement>('[data-carousel-slide]'));
    let current=0;
    const show=(delta:number)=>{
      if(!slides.length) return;
      current=(current+delta+slides.length)%slides.length;
      slides.forEach((slide,i)=>slide.hidden=i!==current);
      const count=carousel.querySelector('[data-carousel-count]');if(count)count.textContent=`${current+1} / ${slides.length}`;
    };
    const previous=carousel.querySelector('[data-carousel-prev]'),next=carousel.querySelector('[data-carousel-next]');
    if(previous)listen(previous,'click',()=>show(-1));
    if(next)listen(next,'click',()=>show(1));
  });
  root.querySelectorAll<HTMLElement>('[data-calendar]').forEach(calendar=>{
    let year=Number(calendar.dataset.calendarYear),month=Number(calendar.dataset.calendarMonth);
    const events=JSON.parse(calendar.dataset.calendarEvents || '[]') as {date?:string;title?:string;text?:string}[];
    const grid=calendar.querySelector<HTMLElement>('[data-calendar-grid]')!;
    const label=calendar.querySelector<HTMLElement>('[data-calendar-label]')!;
    const box=calendar.querySelector<HTMLElement>('[data-calendar-event-box]')!;
    const draw=()=>{
      const days=new Date(year,month+1,0).getDate(),first=new Date(year,month,1).getDay();
      grid.replaceChildren();
      for(let i=0;i<first;i++)grid.append(document.createElement('span'));
      for(let day=1;day<=days;day++) {
        const button=document.createElement('button');button.type='button';button.className='sb-gen-calendar-day';
        button.textContent=String(day);button.dataset.calendarDay=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        button.classList.toggle('has-event',events.some(event=>event.date===button.dataset.calendarDay));grid.append(button);
      }
      label.textContent=new Date(year,month,1).toLocaleDateString(undefined,{month:'long',year:'numeric'});box.hidden=true;
    };
    listen(calendar,'click',event=>{
      const target=event.target as Element;
      if(target.closest('[data-calendar-prev]')){month--;if(month<0){month=11;year--;}draw();}
      if(target.closest('[data-calendar-next]')){month++;if(month>11){month=0;year++;}draw();}
      const day=target.closest<HTMLElement>('[data-calendar-day]');
      if(day) {
        calendar.querySelectorAll('[data-calendar-day]').forEach(el=>el.classList.toggle('is-selected',el===day));
        const selected=events.find(event=>event.date===day.dataset.calendarDay);box.hidden=!selected;box.replaceChildren();
        if(selected){const title=document.createElement('strong');title.textContent=selected.title || 'Event';box.append(title);
          if(selected.text){const text=document.createElement('span');text.textContent=selected.text;box.append(text);}}
      }
    });
  });
  root.querySelectorAll<HTMLElement>('.sb-gen-360').forEach(viewer=>{
    const image=viewer.querySelector('img');if(!image)return;
    let dragging=false,startX=0,startLeft=0;image.style.left='0%';
    listen(viewer,'pointerdown',event=>{const e=event as PointerEvent;dragging=true;startX=e.clientX;startLeft=parseFloat(image.style.left)||0;viewer.setPointerCapture(e.pointerId);});
    listen(viewer,'pointermove',event=>{if(dragging)image.style.left=`${Math.max(-50,Math.min(50,startLeft+((event as PointerEvent).clientX-startX)/Math.max(1,viewer.clientWidth)*100))}%`;});
    listen(viewer,'pointerup',()=>{dragging=false;});listen(viewer,'pointercancel',()=>{dragging=false;});
  });
  root.querySelectorAll<HTMLElement>('[data-countdown]').forEach(counter=>{
    const end=Date.parse(counter.dataset.countdown || '');if(!Number.isFinite(end))return;
    const update=()=>{const t=Math.max(0,Math.floor((end-Date.now())/1000));counter.textContent=`${Math.floor(t/86400)}d ${String(Math.floor(t/3600)%24).padStart(2,'0')}h ${String(Math.floor(t/60)%60).padStart(2,'0')}m ${String(t%60).padStart(2,'0')}s`;};
    update();const timer=setInterval(update,1000);cleanups.push(()=>clearInterval(timer));
  });
  root.querySelectorAll<HTMLElement>('[data-toggle-widget]').forEach(widget=>{
    const button=widget.querySelector<HTMLElement>('[role="switch"]')!;
    let on=button.getAttribute('aria-checked')==='true';
    const apply=()=>{
      button.classList.toggle('is-on',on);button.setAttribute('aria-checked',String(on));
      button.querySelector('[data-toggle-label]')!.textContent=(on?widget.dataset.onLabel:widget.dataset.offLabel)||'';
      const message=widget.querySelector<HTMLElement>('[data-toggle-content]')!;message.textContent=(on?widget.dataset.onText:widget.dataset.offText)||'';message.hidden=!message.textContent;
    };
    apply();listen(button,'click',()=>{on=!on;apply();});
  });
  return ()=>cleanups.forEach(cleanup=>cleanup());
}
