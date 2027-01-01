const {app,BrowserWindow}=require('electron');
const assert=require('node:assert/strict');
const path=require('node:path');
const out=process.argv[2];
app.setPath('userData',out+'/profile');
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  const win=new BrowserWindow({width:390,height:900,show:false,webPreferences:{backgroundThrottling:false}});
  const run=fn=>win.webContents.executeJavaScript(`(${fn})()`,true);
  for(const name of ['preview','export']){
    await win.loadFile(`${out}/${name}.html`);
    const result=await run(()=>{
      const el=s=>document.querySelector(s);
      const click=s=>el(s).click();
      const first=el('[data-copy]').textContent;
      click('[data-lock]');click('[data-shuffle]');
      const locked=first===el('[data-copy]').textContent;
      click('[data-reset]');
      click('.ix-editor [data-pick="1"]');click('[data-light]');
      click('.ix-land [data-pick="2"]');
      click('.ix-step input');
      click('[data-filter="Form"]');
      const search=el('[data-ix=guideFinder] input');
      search.value='project';search.dispatchEvent(new Event('input'));
      return [locked,el('[data-lock]').getAttribute('aria-pressed'),!!el('.ix-light'),
        el('pre:not([hidden])').textContent,!!window.injected,
        el('.ix-land ~ article:not([hidden]) strong').textContent,
        el('.ix-step').parentNode.querySelector('progress').value,
        document.querySelectorAll('[data-category]:not([hidden])').length,
        document.querySelectorAll('[data-ix=guideFinder] details:not([hidden])').length,
        Array.from(document.querySelectorAll('.ix')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.dataset.ix)];
    });
    assert.deepEqual(result,[true,'false',true,'</code><script>window.injected=true</script>',false,'High meadow',1,2,1,[]]);
  }
  await win.loadFile(path.resolve('dist-renderer/index.html'));
  const names=await run(async()=>{
    document.querySelector('[title="Hide live preview"]')?.click();
    Array.from(document.querySelectorAll('.sidebar-group-header')).find(b=>b.textContent.includes('Interactive')).click();
    await new Promise(resolve=>setTimeout(resolve,100));
    return document.querySelector('.sidebar-widgets').textContent;
  });
  for(const label of ['Palette Lab','Guide Finder','Snippet Studio','Learning Path','Terrain Atlas','Collection Browser'])assert.ok(names.includes(label),label);
  console.log('PASS: six interactive widgets in the picker, Preview and export, mobile fit, code escaping and legacy rendering');
  app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
