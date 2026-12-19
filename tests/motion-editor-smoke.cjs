const {app,BrowserWindow}=require('electron');
const path=require('node:path');
const assert=require('node:assert/strict');
app.setPath('userData','/tmp/opencode/sitecraft-3-motion-data');
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,width:1280,height:1000,webPreferences:{backgroundThrottling:false,partition:'motion-'+Date.now()}});
  const run=s=>win.webContents.executeJavaScript(s,true);
  const settle=s=>run(`new Promise(resolve=>{${s};requestAnimationFrame(()=>requestAnimationFrame(resolve));})`);
  try{
    await win.loadFile(path.resolve('dist-renderer/index.html'));await settle('');
    await settle(`window.api={getRecentProjects:async()=>[],openProject:async()=>({ok:true,project:{pages:[{id:'home',name:'Home',page:{layout:'free'},blocks:[{id:'text',type:'text',x:10,y:10,width:400,props:{text:'Home'}}]}],activePageId:'home'}})};document.querySelector('.settings-button').click()`);
    await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b=>b.textContent==='Open project').click()`);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}));document.querySelector('.block-wrapper').dispatchEvent(new MouseEvent('mousedown',{bubbles:true}))`);
    await settle(`document.documentElement.style.setProperty('--app-zoom','1.2');Array.from(document.querySelectorAll('.properties button')).find(b=>b.textContent.includes('Record motion')).click()`);
    const start=await run(`(()=>{const w=document.querySelector('.block-wrapper.is-recording-motion'),r=w.getBoundingClientRect(),c=document.getElementById('canvas-surface');return {x:Math.round(r.left+25),y:Math.round(r.top+20),scale:c.getBoundingClientRect().width/c.offsetWidth,hit:document.elementFromPoint(r.left+25,r.top+20)?.outerHTML.slice(0,200)}})()`);
    console.log('Recording target',start);
    await run(`window.pointerLog=[];['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture'].forEach(type=>document.addEventListener(type,e=>window.pointerLog.push({type,x:e.clientX,y:e.clientY,id:e.pointerId,target:e.target.className,captured:document.querySelector('.block-wrapper').hasPointerCapture(e.pointerId)}),true))`);
    for(const [type,dx,dy] of [['mouseMove',0,0],['mouseDown',0,0],['mouseMove',60,24],['mouseMove',120,60],['mouseUp',120,60]]) {
      win.webContents.sendInputEvent({type,button:'left',clickCount:1,x:start.x+dx,y:start.y+dy});await settle('');
      console.log(type, await run(`document.querySelector('.motion-trail-line')?.getAttribute('points')`));
      console.log(await run(`window.pointerLog.splice(0)`));
    }
    assert.ok(await run(`document.querySelector('.motion-trail-line').points.numberOfItems>=3`));
    console.log('PASS: motion recording survives canonical canvas rendering at 120% zoom');
    app.exit(0);
  }catch(error){console.error(error);app.exit(1);}
});
