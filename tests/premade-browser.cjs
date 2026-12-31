const {app,BrowserWindow,session}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path');
const assert=require('node:assert/strict');
const output=process.argv[2];
app.setPath('userData',output+'/browser-profile');
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_,callback)=>callback({cancel:true}));
  const win=new BrowserWindow({show:false,width:1100,height:950,webPreferences:{backgroundThrottling:false,partition:'premades-'+Date.now()}});
  const errors=[];
  win.webContents.on('console-message',(_event,level,message)=>{if(level===3&&/^Uncaught/.test(message))errors.push(message);});
  const run=s=>win.webContents.executeJavaScript(s,true);
  const settle=()=>run('new Promise(resolve=>{requestAnimationFrame(()=>requestAnimationFrame(resolve));setTimeout(resolve,100)})');
  const bounded=async(promise,label)=>{
    let timer;
    try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Timed out: '+label)),15000)})]);}
    finally{clearTimeout(timer);}
  };
  try{
    const sites=JSON.parse(await fs.readFile(output+'/manifest.json','utf8'));
    const reports=[];
    for(const site of sites){
      for(let page=0;page<site.pages;page++){
        if(page===0)console.log('Checking',site.id);
        await bounded(win.loadFile(path.join(output,`${site.id}-${page}.html`)),'load '+site.id+' '+page);
        await bounded(settle(),'settle '+site.id+' '+page);
        await bounded(run(`Promise.all(Array.from(document.images).map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))`),'images '+site.id+' '+page);
        for(const width of page===0?[1100,390]:[390]){
          win.setSize(width,950);await settle();
          const result=await run(`(()=>({
            width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
            widgets:document.querySelectorAll('.sb-placed').length,
            zero:Array.from(document.querySelectorAll('.sb-placed')).filter(e=>e.getBoundingClientRect().width<1).length,
            brokenImages:Array.from(document.images).filter(img=>img.complete&&!img.naturalWidth).length,
            emptyFaq:Array.from(document.querySelectorAll('.sb-faq-q')).filter(e=>!e.textContent.trim()).length,
            lowContrast:(()=>{
              const rgba=s=>{const values=s.match(/[\\d.]+/g);return values?values.map(Number):[0,0,0,0]};
              const l=rgb=>{const c=rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};
              return Array.from(document.querySelectorAll('.sb-hero-btn,.sb-card-button,.sb-split-title,.sb-split-p,.sb-card-title,.sb-card-text,.sb-callout-title,.sb-callout-text,.sb-timeline-title,.sb-timeline-text,.sb-faq-q')).filter(el=>{
                if(!el.textContent.trim()||!el.getBoundingClientRect().height)return false;
                let bg=[255,255,255],node=el;
                while(node){const color=rgba(getComputedStyle(node).backgroundColor);if(color.length===3||color[3]===1){bg=color;break;}node=node.parentElement;}
                const fg=rgba(getComputedStyle(el).color),a=l(fg),b=l(bg),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
                return contrast<4.5;
              }).map(el=>el.className);
            })()
          }))()`);
          assert.ok(result.widgets>0,site.name+' page '+page+' has widgets');
          assert.equal(result.zero,0,site.name+' zero-width widgets');
          assert.equal(result.brokenImages,0,site.name+' missing illustrations');
          assert.equal(result.emptyFaq,0,site.name+' empty FAQ items');
          assert.deepEqual(result.lowContrast,[],site.name+' text/button contrast');
          assert.ok(result.scrollWidth<=result.width+1,`${site.name} page ${page} overflows at ${width}: ${JSON.stringify(result)}`);
          reports.push({site:site.id,page,...result});
        }
      }
      if(['grain-photo','signal-stack','studio-stems','seed-library','nightjar-dining','open-manual'].includes(site.id)){
        win.setSize(1100,950);
        await win.loadFile(path.join(output,`${site.id}-0.html`));await settle();
        await fs.writeFile(output+'/'+site.id+'.png',(await win.webContents.capturePage()).toPNG());
      }
    }
    assert.deepEqual(errors,[]);
    await win.loadFile(path.join(output,'native-links/index.html'));
    await settle();
    const navigation=new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('Anchor navigation timed out')),10000);
      win.webContents.once('did-finish-load',()=>{clearTimeout(timer);resolve();});
    });
    await run(`document.querySelector('a[href$="#section-2"]').click()`);
    await navigation;await settle();
    assert.equal(await run('location.hash'),'#section-2');
    assert.ok(await run(`document.getElementById('section-2') !== null`));
    assert.ok(await run('scrollY > 0'),'native cross-page anchor scrolls');
    await fs.writeFile(output+'/geometry-report.json',JSON.stringify(reports,null,2));
    console.log(`PASS: ${sites.length} premade homepages at desktop/mobile plus all 400 pages at mobile; contrast, FAQ content, native anchors, overflow, images and runtime errors checked`);
    app.exit(0);
  }catch(error){console.error(error);app.exit(1);}
});
