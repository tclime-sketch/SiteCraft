/* Deliberately self-contained: this exact function is embedded in exported HTML. */
export function initWidgetFoundation(root: ParentNode = document) {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>('.sc-widget').forEach(host => {
    const listen = (element: Element, event: string, fn: EventListener) => {
      element.addEventListener(event, fn);
      cleanups.push(() => element.removeEventListener(event,fn));
    };
    const status = (text: string) => {const node=host.querySelector('.sw-status');if(node) node.textContent=text;};
    host.querySelectorAll<HTMLElement>('[data-sw-variant]').forEach(button => listen(button,'click',() => {
      host.querySelectorAll('[data-sw-variant]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
    }));
    const tabs=Array.from(host.querySelectorAll<HTMLElement>('[data-sw-tab]'));
    const activate=(tab:HTMLElement)=>{
      tabs.forEach(other=>{other.setAttribute('aria-selected',String(other===tab));other.tabIndex=other===tab ? 0 : -1;});
      host.querySelectorAll<HTMLElement>('[data-sw-panel]').forEach(panel=>panel.hidden=panel.dataset.swPanel!==tab.dataset.swTab);
    };
    tabs.forEach((tab,i)=>{
      listen(tab,'click',()=>activate(tab));
      listen(tab,'keydown',event=>{
        const key=(event as KeyboardEvent).key;
        const next=key==='ArrowRight' ? (i+1)%tabs.length : key==='ArrowLeft' ? (i+tabs.length-1)%tabs.length : key==='Home' ? 0 : key==='End' ? tabs.length-1 : -1;
        if(next>=0){event.preventDefault();activate(tabs[next]);tabs[next].focus();}
      });
    });
    host.querySelectorAll<HTMLElement>('[data-sw-quantity]').forEach(button=>listen(button,'click',()=>{
      const input=host.querySelector<HTMLInputElement>('input[type="number"]');
      if(input){input.value=String(Math.max(1,Math.min(999,(Number(input.value)||1)+Number(button.dataset.swQuantity))));input.dispatchEvent(new Event('change',{bubbles:true}));}
    }));
    host.querySelectorAll<HTMLInputElement>('[data-sw-comparison]').forEach(input=>listen(input,'input',()=>{
      const frame=host.querySelector<HTMLElement>('.sw-beforeafter-frame');
      frame?.style.setProperty('--sw-split',`${Math.max(0,Math.min(100,Number(input.value)||0))}%`);
    }));
    host.querySelectorAll<HTMLElement>('[data-sw-copy], [data-sw-share]').forEach(button=>listen(button,'click', async()=>{
      const value=button.hasAttribute('data-sw-share') ? location.href : button.dataset.swCopy || '';
      try {
        if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
        else {
          const field=document.createElement('textarea');field.value=value;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();
          const ok=document.execCommand('copy');field.remove();if(!ok) throw new Error('Clipboard unavailable');
        }
        status('Copied to clipboard.');
      } catch {status('Clipboard unavailable. Select and copy the text manually.');}
    }));
    host.querySelectorAll<HTMLFormElement>('[data-sw-form], [data-sw-poll]').forEach(form=>listen(form,'submit',event=>{
      event.preventDefault();
      if(!form.reportValidity()) return;
      if(form.hasAttribute('data-sw-poll')) {
        const choice=new FormData(form).get('choice');
        status(`Selected: ${choice}. This selection is local to this page.`);
      } else {
        const email=form.dataset.email || '';
        if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          const body=Array.from(new FormData(form).entries()).map(([k,v])=>`${k}: ${v}`).join('\n');
          location.href=`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(body)}`;
          status('Opening your email application. Your message has not been sent yet.');
        } else status('This form has no destination configured. No information has been sent.');
      }
    }));
    host.querySelectorAll<HTMLInputElement>('[data-sw-file]').forEach(input=>listen(input,'change',()=>status(input.files?.[0] ? `Selected: ${input.files[0].name}. The file stays on this device.` : 'No file selected.')));
    host.querySelectorAll<HTMLElement>('[data-sw-countdown]').forEach(clock=>{
      const tick=()=>{
        const end=Date.parse(clock.dataset.swCountdown || '');
        if(!Number.isFinite(end)){clock.textContent='Choose an event date';return;}
        const seconds=Math.max(0,Math.floor((end-Date.now())/1000));
        clock.textContent=seconds ? `${Math.floor(seconds/86400)}d ${String(Math.floor(seconds/3600)%24).padStart(2,'0')}h ${String(Math.floor(seconds/60)%60).padStart(2,'0')}m ${String(seconds%60).padStart(2,'0')}s` : 'The event has started';
      };
      tick();const timer=setInterval(tick,1000);cleanups.push(()=>clearInterval(timer));
    });
  });
  return () => cleanups.forEach(cleanup=>cleanup());
}
