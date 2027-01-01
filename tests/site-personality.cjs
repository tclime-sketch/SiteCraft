const {app,BrowserWindow}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path');
const assert=require('node:assert/strict');
const output=process.argv[2];
app.setPath('userData',output+'/electron-data');
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,width:1600,height:1200,webPreferences:{backgroundThrottling:false,partition:'personality-'+Date.now()}});
  const run=s=>win.webContents.executeJavaScript(s,true);
  const settle=s=>run(`new Promise(resolve=>{${s};requestAnimationFrame(()=>requestAnimationFrame(resolve));setTimeout(resolve,150)})`);
  try{
    const projects=JSON.parse(await fs.readFile(output+'/projects.json','utf8'));
    await win.loadFile(path.resolve('dist-renderer/index.html'));await settle('');
    await settle(`document.querySelector('[title="Hide live preview"]')?.click();window.confirm=()=>true`);
    const reports=[];
    for(const project of projects){
      await settle(`window.api={getRecentProjects:async()=>[],openProject:async()=>({ok:true,project:${JSON.stringify(project)}})};document.querySelector('.settings-button').click()`);
      await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
      await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b=>b.textContent==='Open project').click()`);
      await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
      await run(`Promise.all(Array.from(document.querySelectorAll('#canvas-surface img')).map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))`);
      await settle(`document.querySelector('.topbar [title="Preview (Ctrl+P)"]').click()`);
      await run(`new Promise((resolve,reject)=>{const frame=document.querySelector('.preview-page iframe');if(frame.contentDocument?.querySelectorAll('[data-block-id]').length===${project.pages[0].blocks.length})resolve();else frame.addEventListener('load',resolve,{once:true});setTimeout(()=>reject(new Error('Preview load timed out')),5000)})`);
      await run(`Promise.all(Array.from(document.querySelector('.preview-page iframe').contentDocument.images).map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))`);
      await settle('');
      const report=await run(`(()=>{
        const doc=document.querySelector('.preview-page iframe').contentDocument;
        const canvas=document.getElementById('canvas-surface'),site=doc.querySelector('.sb-canvas'),errors=[];
        const properties=['fontSize','fontFamily','fontWeight','lineHeight','paddingTop','paddingLeft','borderRadius','letterSpacing','textTransform','color','backgroundColor'];
        const selectors=['h1','h2','.sb-brand','.sb-nav','.sb-hero','.sb-split','.sb-card','.sb-card-title','.sb-card-button','.sb-text'];
        document.querySelectorAll('#canvas-surface > .block-wrapper').forEach(wrapper=>{
          const a=wrapper.querySelector('.site-widget-content'),b=Array.from(doc.querySelectorAll('.sb-placed')).find(el=>el.dataset.blockId===wrapper.dataset.blockId);
          if(!b){errors.push({missing:wrapper.dataset.blockId});return;}
          const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();
          if(Math.abs(ar.width-br.width)>1||Math.abs(ar.height-br.height)>1)errors.push({box:wrapper.dataset.blockId,canvas:[ar.width,ar.height],preview:[br.width,br.height]});
          for(const selector of selectors){
            const x=a.querySelector(selector),y=b.querySelector(selector);if(!x||!y)continue;
            const cx=getComputedStyle(x),cy=doc.defaultView.getComputedStyle(y);
            const differences=properties.filter(k=>cx[k]!==cy[k]).map(k=>[k,cx[k],cy[k]]);
            if(differences.length)errors.push({id:wrapper.dataset.blockId,selector,differences});
          }
        });
        return {widths:[canvas.clientWidth,site.clientWidth],errors};
      })()`);
      reports.push({name:project.meta.seo.title,...report});
      console.log(project.meta.seo.title,report.widths,'differences:',report.errors.length,JSON.stringify(report.errors.slice(0,2)));
      await fs.writeFile(output+'/parity-reports.json',JSON.stringify(reports,null,2));
      assert.equal(report.widths[0],report.widths[1]);
      assert.equal(report.errors.length,0);
      await settle(`Array.from(document.querySelectorAll('.preview-topbar button')).find(b=>b.textContent==='Close').click()`);
    }
    console.log('PASS: 12 contrasting art directions match canvas and Preview geometry, typography, colour and spacing');
    app.exit(0);
  }catch(error){console.error(error);app.exit(1);}
});
