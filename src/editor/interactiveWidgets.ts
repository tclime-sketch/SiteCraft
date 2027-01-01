import type {AnyBlock, CommonWidgetProps} from '../types/blocks';

export const INTERACTIVE = ['paletteLab','snippetStudio','guideFinder','terrainAtlas','learningPath','collectionBrowser'];
const esc=(v:unknown)=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]!));
const position=(n=50)=>Math.min(95,Math.max(5,Number(n)||5));

function landscape(){
  const contours=Array.from({length:44},(_,i)=>{
    const points=Array.from({length:81},(_,j)=>{
      const x=j*10,y=i*11-60;
      const hill=(cx:number,cy:number)=>Math.exp(-((x-cx)**2+(y-cy)**2)/22000);
      return `${x},${Math.round(y-115*hill(270,180)-90*hill(650,300)+45*hill(530,115))}`;
    });
    return `<polyline points="${points.join(' ')}" fill="none" stroke="${i%5?'#84cdb5':'#e4f8ac'}" opacity="${i%5?.4:.9}"/>`;
  });
  return `<svg viewBox="0 0 800 360" preserveAspectRatio="none" aria-hidden="true">${contours.join('')}<path d="M470 -10Q520 120 420 146T250 238T-10 340" fill="none" stroke="#62c9ff" stroke-width="9"/></svg>`;
}

export function renderInteractive(block:AnyBlock,style:string,heading:string,asset:(src?:string,file?:string)=>string){
  const p=block.props as CommonWidgetProps;
  const items=Array.isArray(p.items)?p.items:[];
  const buttons=()=>items.map((item,i)=>`<button type="button" data-pick="${i}" aria-pressed="${!i}">${esc(item.title||`Item ${i+1}`)}</button>`).join('');
  const notes=()=>items.map((item,i)=>`<article data-note="${i}" ${i?'hidden':''}><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p></article>`).join('');
  let body='';
  switch(block.type){
    case 'paletteLab':
      body=`<div class="ix-colours">${items.map(item=>{
        const hex=/^#[a-f\d]{6}$/i.test(item.color||'')?item.color:'#7353ba';
        return `<div><div class="ix-sample" style="background:${hex}"></div><strong data-original="${esc(item.title)}">${esc(item.title)}</strong><button type="button" data-copy title="Copy colour">${hex}</button><button type="button" aria-pressed="false" data-lock>Lock</button></div>`;
      }).join('')}</div><div class="ix-tools"><button type="button" data-shuffle>Shuffle unlocked</button><button type="button" data-reset>Reset</button></div>`;
      break;
    case 'snippetStudio':
      body=`<div class="ix-stage"><div class="ix-editor"><div class="ix-tools">${buttons()}</div>${items.map((item,i)=>`<pre data-note="${i}" ${i?'hidden':''}><code>${esc(item.text)}</code></pre>`).join('')}</div></div><div class="ix-tools"><button type="button" data-light aria-pressed="false">Light editor</button><button type="button" data-copy>Copy code</button><button type="button" data-save>Save .txt</button></div>`;
      break;
    case 'guideFinder':
      body=`<input type="search" aria-label="Search answers" placeholder="Search answers…">${items.map(item=>`<details><summary>${esc(item.title)}</summary><p>${esc(item.text)}</p></details>`).join('')}`;
      break;
    case 'learningPath':
      body=`<progress max="${items.length||1}" value="0" aria-label="Steps completed"></progress>${items.map((item,i)=>`<div class="ix-step"><input type="checkbox" aria-label="Complete ${esc(item.title)}"><details ${i?'':'open'}><summary>${i+1}. ${esc(item.title)}</summary><p>${esc(item.text)}</p></details></div>`).join('')}`;
      break;
    case 'terrainAtlas':
      body=`<div class="ix-land">${landscape()}${items.map((item,i)=>`<button type="button" aria-label="${esc(item.title)}" aria-pressed="${!i}" data-pick="${i}" style="left:${position(item.x)}%;top:${position(item.y)}%">${i+1}</button>`).join('')}</div><small>Illustrative terrain · Not for navigation</small><div class="ix-tools">${buttons()}</div>${notes()}`;
      break;
    case 'collectionBrowser':{
      const categories=[...new Set(items.map(item=>item.subtitle?.trim()).filter(Boolean))];
      body=`<div class="ix-tools"><button type="button" data-filter="" aria-pressed="true">All</button>${categories.map(cat=>`<button type="button" data-filter="${esc(cat)}" aria-pressed="false">${esc(cat)}</button>`).join('')}</div><div class="ix-wall">${items.map((item,i)=>{
        const src=/^data:image\//i.test(item.imageSrc||'')?item.imageSrc:asset(item.imageSrc,item.imageFileName);
        return `<details data-category="${esc(item.subtitle?.trim())}"><summary>${src?`<img alt="${esc(item.imageAlt)}" src="${esc(src)}">`:`<span aria-hidden="true" class="ix-print" style="--angle:${i*53}deg"></span>`}${esc(item.title)}</summary><p>${esc(item.text)}</p></details>`;
      }).join('')}</div>`;
    }
  }
  return `<section class="ix" data-ix="${block.type}" style="${style}">${heading}${items.length?body:'<p>Add items in Properties.</p>'}<output aria-live="polite"></output></section>`;
}

// Serialized directly into static pages. Keep all dependencies local.
export function initInteractive(root:ParentNode){
  const controller=new AbortController();
  root.querySelectorAll<HTMLElement>('[data-ix]').forEach(box=>{
    const all=(selector:string)=>Array.from(box.querySelectorAll<HTMLElement>(selector));
    const status=box.querySelector('output')!;
    const listen=(el:Element,event:string,fn:()=>void)=>el.addEventListener(event,fn,{signal:controller.signal});
    const click=(selector:string,fn:(button:HTMLElement)=>void)=>all(selector).forEach(b=>listen(b,'click',()=>fn(b)));
    const toggle=(b:HTMLElement)=>{
      const on=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',String(on));
      return on;
    };
    click('[data-pick]',b=>{
      all('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.pick===b.dataset.pick)));
      all('[data-note]').forEach(el=>el.hidden=el.dataset.note!==b.dataset.pick);
      status.textContent='';
    });
    click('[data-filter]',b=>{
      all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      all('[data-category]').forEach(el=>el.hidden=!!b.dataset.filter&&el.dataset.category!==b.dataset.filter);
      status.textContent=`${all('[data-category]:not([hidden])').length} shown`;
    });
    const search=box.querySelector('input[type=search]') as HTMLInputElement|null;
    if(search)listen(search,'input',()=>{
      const query=search.value.trim().toLowerCase();
      all('details').forEach(el=>el.hidden=!el.textContent?.toLowerCase().includes(query));
      status.textContent=`${all('details:not([hidden])').length} results`;
    });
    const progress=box.querySelector('progress');
    if(progress){
      const count=()=>{
        progress.value=all('input:checked').length;
        status.textContent=`${progress.value} of ${progress.max} complete`;
      };
      count(); listen(box,'change',count);
    }
    click('[data-lock]',b=>b.textContent=toggle(b)?'Locked':'Lock');
    const samples=all('.ix-sample');
    const initial=samples.map(el=>el.parentElement!.querySelector('[data-copy]')!.textContent!);
    click('[data-shuffle],[data-reset]',b=>{
      const reset=b.hasAttribute('data-reset');
      samples.forEach((el,i)=>{
        const lock=el.parentElement!.querySelector('[data-lock]')!;
        if(!reset&&lock.getAttribute('aria-pressed')==='true')return;
        const colour=reset?initial[i]:'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');
        el.style.background=colour;
        const label=el.parentElement!.querySelector('strong')!;
        label.textContent=reset?label.dataset.original||'':`Mix ${i+1}`;
        el.parentElement!.querySelector('[data-copy]')!.textContent=colour;
        if(reset){lock.setAttribute('aria-pressed','false');lock.textContent='Lock';}
      });
      status.textContent=reset?'Original colours restored':'Unlocked colours shuffled';
    });
    click('[data-light]',b=>box.classList.toggle('ix-light',toggle(b)));
    const code=()=>box.querySelector('pre:not([hidden])')?.textContent;
    click('[data-copy]',async b=>{
      const text=code()??b.textContent??'';
      try{await navigator.clipboard.writeText(text);status.textContent='Copied';}
      catch{
        const range=document.createRange();
        range.selectNodeContents(box.querySelector('pre:not([hidden])')||b);
        window.getSelection()?.removeAllRanges();window.getSelection()?.addRange(range);
        status.textContent='Selected. Press Ctrl+C or ⌘C to copy.';
      }
    });
    click('[data-save]',()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([code()||''],{type:'text/plain'}));
      a.download='snippet.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    });
  });
  return ()=>controller.abort();
}
