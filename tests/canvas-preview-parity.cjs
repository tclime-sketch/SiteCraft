const {app,BrowserWindow}=require('electron');
const path=require('node:path');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const output=process.argv[2];
app.setPath('userData',path.join(output,'electron-data'));
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,width:1600,height:1100,webPreferences:{backgroundThrottling:false,partition:'parity-'+Date.now()}});
  win.webContents.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_details,callback)=>callback({cancel:true}));
  const run=script=>win.webContents.executeJavaScript(script,true);
  const settle=script=>run(`new Promise(resolve=>{${script};requestAnimationFrame(()=>requestAnimationFrame(resolve));})`);
  const decodeImages = doc => run(`Promise.all(Array.from(${doc}.images || ${doc}.querySelectorAll('img')).map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))`);
  try {
    await win.loadFile(path.resolve('dist-renderer/index.html'));await settle('');
    await settle(`document.querySelector('[title="Hide live preview"]')?.click()`);
    const project=JSON.parse(await fs.readFile(output+'/project.json','utf8'));
    await settle(`window.api={getRecentProjects:async()=>[],openProject:async()=>({ok:true,project:${JSON.stringify(project)}})};document.querySelector('.settings-button').click()`);
    await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b=>b.textContent==='Open project').click()`);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
    await decodeImages(`document.querySelector('#canvas-surface')`);
    for(const layout of ['stack','grid2','grid3','feature','free']) {
      await settle(`const select=document.querySelector('[aria-label="Page layout"]');select.value='${layout}';select.dispatchEvent(new Event('change',{bubbles:true}))`);
      await settle(`document.querySelector('.topbar [title="Preview (Ctrl+P)"]').click()`);
      await run(`new Promise(resolve=>{const frame=document.querySelector('.preview-page iframe');if(frame.contentDocument?.querySelectorAll('[data-block-id]').length===${project.pages[0].blocks.length})resolve();else frame.addEventListener('load',resolve,{once:true})})`);
      await decodeImages(`document.querySelector('.preview-page iframe').contentDocument`);
      await settle('');
      const report=await run(`(()=>{
        const doc=document.querySelector('.preview-page iframe').contentDocument;
        const canvas=document.querySelector('#canvas-surface'),site=doc.querySelector('.sb-canvas');
        const errors=[];
        const properties=['fontSize','fontFamily','fontWeight','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginBottom','borderRadius','color','backgroundColor'];
        const selectors=[':scope > *',':scope h1',':scope h2',':scope h3',':scope h4',':scope p',':scope img',':scope .sw-button',':scope .sb-button',':scope .sb-gen-title',':scope .rich-button'];
        document.querySelectorAll('.block-wrapper').forEach(wrapper=>{
          const a=wrapper.querySelector('.site-widget-content'),b=Array.from(doc.querySelectorAll('.sb-placed')).find(el=>el.dataset.blockId===wrapper.dataset.blockId);
          if(!a||!b){errors.push({type:wrapper.dataset.blockId,missing:true});return;}
          const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();
          if(Math.abs(ar.width-br.width)>1||Math.abs(ar.height-br.height)>1) errors.push({type:wrapper.dataset.blockId,box:[ar.width,ar.height,br.width,br.height]});
          for(const selector of selectors) {
            const x=a.querySelector(selector),y=b.querySelector(selector);if(!x||!y)continue;
            const sx=getComputedStyle(x),sy=doc.defaultView.getComputedStyle(y);
            const different=properties.filter(key=>sx[key]!==sy[key]).map(key=>[key,sx[key],sy[key]]);
            if(different.length)errors.push({type:wrapper.dataset.blockId,selector,different});
          }
        });
        return {widths:[canvas.clientWidth,site.clientWidth],errors};
      })()`);
      await fs.writeFile(output+'/'+layout+'-report.json',JSON.stringify(report,null,2));
      console.log(layout,report.widths,'differences:',report.errors.length,JSON.stringify(report.errors.slice(0,4)));
      assert.equal(report.widths[0],report.widths[1]);
      assert.equal(report.errors.length,0,'Canvas/Preview computed styles and widget dimensions: '+layout);
      if(layout==='stack')await fs.writeFile(output+'/canvas-and-preview.png',(await win.webContents.capturePage()).toPNG());
      await settle(`Array.from(document.querySelectorAll('.preview-topbar button')).find(b=>b.textContent==='Close').click()`);
    }
    console.log(`PASS: all ${project.pages[0].blocks.length} widgets match Preview dimensions, typography, spacing and colors in all five layouts at the same viewport width`);
    app.exit(0);
  } catch(error){console.error(error);app.exit(1);}
});
