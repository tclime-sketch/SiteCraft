const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');

const renderer = path.resolve(process.argv[2] || 'dist-renderer/index.html');
const output = path.resolve(process.argv[3] || '/tmp/opencode/sitecraft-v2-smoke');
app.setPath('userData', path.join(output,'user-data'));
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const win = new BrowserWindow({show:false,width:1440,height:1100,webPreferences:{backgroundThrottling:false}});
  const errors = [];
  win.webContents.on('console-message', (_event,level,message) => {
    if(level === 3 && message.startsWith('Uncaught')) errors.push(message);
  });
  const run = script => win.webContents.executeJavaScript(script,true);
  const settle = script => run(`new Promise(resolve => { ${script}; requestAnimationFrame(() => requestAnimationFrame(resolve)); })`);
  try {
    await fs.mkdir(output,{recursive:true});
    await win.loadFile(renderer);
    await settle('');
    const version=require('../package.json').version;
    assert.equal(await run(`document.querySelector('.brand-name').textContent`),'SiteCraft '+version);
    assert.equal(await run(`document.querySelector('.brand-version').textContent`),version);
    await settle(`window.api = {
      getRecentProjects:async()=>[],
      openProject:async()=>({ok:true,project:{pages:[{id:'home',name:'Home',page:{layout:'stack',layoutPadding:32},blocks:[
        {id:'portal',type:'auroraPortal',x:10,y:10,width:900,props:{title:'A universe of possibilities.',subtitle:'COSMIC PORTAL · SITECRAFT 2.0.2',text:'Move through the stars. Tap to send a ripple.',bgColor:'#080d24',textColor:'#f8fafc',accentColor:'#818cf8',particles:70,speed:1,buttonLabel:'Begin exploring →',buttonUrl:'#'}},
        {id:'game',type:'dinosaurGame',x:10,y:500,width:820,props:{title:'Habitation Run',text:'Your first home is 30 jumps away.',scenery:'sunset',doubleJump:true,sound:false}},
        ...['orbitalDeck','prismCards','neonSketch','focusGarden','luckyWheel'].map((type,i)=>({id:type,type,x:10,y:1000+i*500,width:900,props:{}}))
      ]}],activePageId:'home'}})
    }; document.querySelector('.settings-button').click()`);
    await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b=>b.textContent==='Open project').click()`);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
    assert.equal(await run(`document.querySelectorAll('.block-wrapper').length`),7);
    await fs.writeFile(path.join(output,'editor.png'),(await win.webContents.capturePage()).toPNG());
    await settle(`Array.from(document.querySelectorAll('.topbar button')).find(b=>b.textContent==='Preview').click()`);
    await run(`new Promise(resolve => {
      const frame = document.querySelector('.preview-page iframe');
      if(frame.contentDocument?.querySelector('[data-habitation]')) resolve();
      else frame.addEventListener('load',resolve,{once:true});
    })`);
    await settle('');
    assert.deepEqual(await run(`(() => {
      const doc = document.querySelector('.preview-page iframe').contentDocument;
      const game = doc.querySelector('[data-habitation]');
      game.querySelector('[data-run-jump]').click();
      return [doc.querySelector('[data-aurora] canvas').width > 0,game.dataset.runState];
    })()`),[true,'running']);
    await run(`document.querySelector('.preview-page iframe').contentDocument.querySelector('[data-run-pause]').click()`);
    assert.deepEqual(await run(`(() => {
      const doc=document.querySelector('.preview-page iframe').contentDocument, view=doc.defaultView;
      doc.querySelector('[data-orbit-next]').click();
      doc.querySelector('.prism-card').click();
      doc.querySelector('[data-garden-start]').click();
      const original=view.matchMedia;
      view.matchMedia=query=>query.includes('prefers-reduced-motion') ? {matches:true} : original(query);
      doc.querySelector('[data-wheel-spin]').click();
      view.matchMedia=original;
      return [doc.querySelector('[data-orbit-position]').textContent.startsWith('2 / 3'),doc.querySelector('.prism-card').getAttribute('aria-pressed'),doc.querySelector('[data-neon-sketch] canvas').width,doc.querySelector('[data-focus-garden]').dataset.focusState,doc.querySelector('[data-lucky-wheel]').dataset.wheelState,doc.querySelector('[data-lucky-wheel]').dataset.resultIndex!==undefined];
    })()`),[true,'true',900,'running','ready',true]);
    const download = new Promise((resolve,reject) => {
      const timeout=setTimeout(()=>reject(new Error('PNG download did not start')),5000);
      session.defaultSession.once('will-download',(event,item)=>{
        event.preventDefault();clearTimeout(timeout);resolve(item.getFilename());
      });
    });
    await run(`document.querySelector('.preview-page iframe').contentDocument.querySelector('[data-sketch-save]').click()`);
    assert.equal(await download,'neon-sketch.png');
    await fs.writeFile(path.join(output,'preview.png'),(await win.webContents.capturePage()).toPNG());
    await settle(`document.querySelector('.preview-page iframe').contentDocument.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))`);
    assert.equal(await run(`document.querySelector('.preview-overlay')===null`),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: production bundle opens a saved project; game and all five surprises work after minification; PNG downloads from Preview and iframe Escape work; no runtime exceptions');
    app.exit(0);
  } catch(error) {
    console.error(error,errors);
    app.exit(1);
  }
});
