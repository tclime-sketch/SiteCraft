const { app, BrowserWindow, session }=require('electron');
const path=require('node:path');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const output=process.argv[2];
app.setPath('userData',path.join(output,'electron-data'));
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_details,callback)=>callback({cancel:true}));
  const win=new BrowserWindow({show:false,width:1440,height:1200,webPreferences:{backgroundThrottling:false,partition:'widget-foundation-test'}});
  win.webContents.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_details,callback)=>callback({cancel:true}));
  const run=script=>win.webContents.executeJavaScript(script,true);
  const settle=script=>run(`new Promise(resolve=>{${script};requestAnimationFrame(()=>requestAnimationFrame(resolve));})`);
  const errors=[];
  win.webContents.on('console-message',(_event,level,message)=>{if(level===3&&message.startsWith('Uncaught'))errors.push(message);});
  try {
    await win.loadFile(path.join(output,'all.html'));await settle('');
    const widgetCount=JSON.parse(await fs.readFile(path.join(output,'widget-count.json'),'utf8'));
    assert.equal(await run(`document.querySelectorAll('.sc-widget-root').length`),widgetCount);
    assert.equal(await run(`Array.from(document.querySelectorAll('.sc-widget-root')).every(e=>e.getBoundingClientRect().width>0)`),true);
    console.log(`PASS: all ${widgetCount} default widgets render together with no empty-width containers`);
    for(const file of ['interactive','preview']){
      await win.loadFile(path.join(output,file+'.html'));await settle('');
      assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="quantitySelector"]');h.querySelector('[data-sw-quantity="1"]').click();return h.querySelector('input').value;})()`),'2');
      assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="variantSelector"]'),b=h.querySelectorAll('[data-sw-variant]');b[2].click();return b[2].getAttribute('aria-pressed')==='true'&&b[0].getAttribute('aria-pressed')==='false';})()`),true);
      assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="beforeAfterSlider"]'),i=h.querySelector('input');i.value='73';i.dispatchEvent(new Event('input',{bubbles:true}));return h.querySelector('.sw-beforeafter-frame').style.getPropertyValue('--sw-split')})()`),'73%');
      assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="agendaDayTabs"]');h.querySelectorAll('[data-sw-tab]')[1].click();return !h.querySelector('[data-sw-panel="1"]').hidden&&h.querySelector('[data-sw-panel="0"]').hidden;})()`),true);
      assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="leadCaptureForm"]'),f=h.querySelector('form');f.querySelector('input').value='reader@example.com';f.requestSubmit();return h.querySelector('.sw-status').textContent.includes('No information has been sent')})()`),true);
      assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="pollBlock"]');h.querySelector('input').checked=true;h.querySelector('form').requestSubmit();return h.querySelector('.sw-status').textContent.includes('local to this page');})()`),true);
      assert.equal(await run(`document.querySelector('[data-sw-type="dataTableAdvanced"] table').rows.length>1`),true);
      assert.equal(await run(`getComputedStyle(document.querySelector('.sc-widget-root')).getPropertyValue('--sw-font').trim().length>0`),true);
    }
    console.log('PASS: exported and Preview quantity, variants, comparison slider, accessible agenda tabs, local poll, honest form status and semantic table work offline');
    for(const category of ['commerce','editorial','information','interaction','classic']){
      await win.loadFile(path.join(output,category+'.html'));await settle('');
      await fs.writeFile(path.join(output,category+'.png'),(await win.webContents.capturePage()).toPNG());
      assert.equal(await run(`Array.from(document.querySelectorAll('.sc-widget-root')).every(e=>e.getBoundingClientRect().width>0)`),true);
    }
    await win.loadFile(path.join(output,'interactive.html'));win.setSize(390,900);await settle('');
    assert.equal(await run(`document.documentElement.scrollWidth <= innerWidth`),true,'Mobile page overflow');
    await fs.writeFile(path.join(output,'mobile.png'),(await win.webContents.capturePage()).toPNG());
    win.setSize(1440,1200);
    await win.loadFile(path.resolve('dist-renderer/index.html'));await settle('');
    const project=JSON.parse(await fs.readFile(path.join(output,'project.json'),'utf8'));
    await settle(`window.api={getRecentProjects:async()=>[],openProject:async()=>({ok:true,project:${JSON.stringify(project)}})};document.querySelector('.settings-button').click()`);
    await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b=>b.textContent==='Open project').click()`);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
    assert.equal(await run(`document.querySelectorAll('[data-sw-type]').length`),9);
    assert.equal(await run(`(()=>{const h=document.querySelector('[data-sw-type="quantitySelector"]');h.querySelector('[data-sw-quantity="1"]').click();return h.querySelector('input').value;})()`),'2');
    await fs.writeFile(path.join(output,'editor.png'),(await win.webContents.capturePage()).toPNG());
    console.log('PASS: built editor opens the same new widgets and uses their working canonical renderer');
    assert.deepEqual(errors,[]);
    console.log('PASS: widget contact sheets render; 390px page has no horizontal overflow; no runtime exceptions');
    app.exit(0);
  } catch(error){console.error(error);app.exit(1);}
});
