const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

const [directory, origin] = process.argv.slice(2);
app.setPath('userData', path.join(directory, 'electron-data'));
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const { youtubeRequestHeaders, YOUTUBE_APP_REFERER } = require('../dist-electron/youtube.js');
  const youtubeHeaders = [];
  session.defaultSession.webRequest.onBeforeSendHeaders(
    {urls:['https://www.youtube.com/embed/*','https://www.youtube-nocookie.com/embed/*']},
    (details, callback) => {
      const requestHeaders = youtubeRequestHeaders(details.url, details.requestHeaders);
      youtubeHeaders.push(requestHeaders);
      callback({requestHeaders});
    },
  );
  const win = new BrowserWindow({ show: false, width: 1280, height: 1000, webPreferences: { backgroundThrottling: false } });
  const runtimeErrors = [];
  win.webContents.on('console-message', (_event, level, message) => { if (level === 3 && message.startsWith('Uncaught')) runtimeErrors.push(message); });
  const run = script => win.webContents.executeJavaScript(script, true);
  try {
    await win.loadFile(path.join(directory, 'index.html'));
    assert.equal(await run(`getComputedStyle(document.querySelector('.sb-gen-overlay')).display`), 'none');
    assert.equal(await run(`document.querySelector('[data-dialog-open]').click(); getComputedStyle(document.querySelector('.sb-gen-overlay')).display`), 'flex');
    assert.equal(await run(`document.querySelector('[data-dialog-close]').click(); getComputedStyle(document.querySelector('.sb-gen-overlay')).display`), 'none');
    console.log('PASS: exported popup starts closed, opens and closes');

    assert.equal(await run(`
      document.querySelector('[data-calendar-next]').click();
      document.querySelector('[data-calendar-day="2027-01-05"]').click();
      document.querySelector('[data-calendar-event-box]').textContent
    `), 'January event<b>Plain text</b>');
    assert.equal(await run(`
      document.querySelector('[data-calendar-prev]').click();
      document.querySelector('[data-calendar-day="2026-12-15"]').click();
      document.querySelector('[data-calendar-event-box]').textContent
    `), 'December eventOriginal details');
    assert.equal(await run(`document.querySelector('[data-calendar-day="2026-12-16"]').click(); getComputedStyle(document.querySelector('[data-calendar-event-box]')).display`), 'none');
    console.log('PASS: calendar events survive month/year navigation and descriptions stay plain text');

    assert.deepEqual(await run(`(() => {const a = document.querySelector('a'); return [a.getAttribute('href'), a.getAttribute('target')];})()`), ['index-2.html', null]);
    console.log('PASS: internal page links resolve to unique filenames in the same tab');

    assert.equal(await run(`new Promise(resolve => {
      const canvas = document.querySelector('[data-habitation] canvas');
      const ctx = canvas.getContext('2d');
      const fill = ctx.fillRect.bind(ctx);
      let torsoY;
      ctx.fillRect = (x,y,w,h) => { if (x === 105 && w === 24 && h === 28) torsoY = y; fill(x,y,w,h); };
      canvas.focus();
      canvas.dispatchEvent(new KeyboardEvent('keydown', {code:'Space', key:' ', bubbles:true, cancelable:true}));
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(torsoY)));
    })`), 238);
    console.log('PASS: game start key is processed once (no unintended jump)');
    assert.deepEqual(await run(`(() => {
      const game = document.querySelector('[data-habitation]');
      const canvas = game.querySelector('canvas');
      canvas.dispatchEvent(new KeyboardEvent('keydown', {key:'p', bubbles:true,cancelable:true}));
      const paused = game.dataset.runState;
      game.querySelector('[data-run-pause]').click();
      return [paused,game.dataset.runState,game.querySelector('progress').max];
    })()`), ['paused','running',300000]);
    assert.deepEqual(await run(`new Promise(resolve => {
      const game = document.querySelector('[data-habitation]');
      const canvas = game.querySelector('canvas'), ctx = canvas.getContext('2d');
      const originalRaf = window.requestAnimationFrame, originalFill = ctx.fillRect;
      let nextFrame, nearest = Infinity, torsoY = 238;
      window.requestAnimationFrame = callback => { nextFrame = callback; return 0; };
      ctx.fillRect = function(x,y,w,h) {
        if (w >= 38 && w <= 50 && h >= 34 && h <= 50 && x > 90) nearest = Math.min(nearest,x);
        if (x === 105 && w === 24 && h === 28) torsoY = y;
        originalFill.call(this,x,y,w,h);
      };
      originalRaf(() => originalRaf(() => {
        let clock = performance.now();
        for (let frame = 0; frame < 10000 && game.dataset.runState === 'running'; frame++) {
          if (nearest < 230 && nearest > 130 && torsoY >= 237) {
            canvas.dispatchEvent(new KeyboardEvent('keydown', {code:'Space',key:' ',bubbles:true,cancelable:true}));
          }
          nearest = Infinity;
          const callback = nextFrame;
          callback(clock += 16);
        }
        window.requestAnimationFrame = originalRaf;
        ctx.fillRect = originalFill;
        const result = [game.dataset.runState,game.querySelector('[data-run-score]').textContent,game.querySelector('[data-run-status]').textContent.includes('YOU WIN!'),game.querySelector('[data-run-best]').textContent];
        originalRaf(nextFrame);
        resolve(result);
      }));
    })`), ['won','€300,000',true,'€300,000']);
    console.log('PASS: Habitation Run pauses, resumes, clears 30 houses and wins at €300,000 with a saved best');

    assert.equal(await run(`(() => {
      const viewer = document.querySelector('.sb-gen-360');
      viewer.setPointerCapture = () => {};
      viewer.dispatchEvent(new PointerEvent('pointerdown', {clientX:100}));
      viewer.dispatchEvent(new PointerEvent('pointermove', {clientX:200}));
      return parseFloat(viewer.querySelector('img').style.left) > 0;
    })()`), true);
    console.log('PASS: 360 image follows the drag direction');

    assert.deepEqual(await run(`(() => {
      const form = document.querySelector('.sb-search-form');
      form.elements.q.value = '  houses & gardens  ';
      let submitted;
      form.addEventListener('submit', event => { submitted = [form.action, form.method, form.target, new FormData(form).get('q')]; event.preventDefault(); });
      form.requestSubmit();
      return submitted;
    })()`), ['https://www.google.com/search', 'get', '_blank', 'houses & gardens']);
    assert.equal(await run(`window.print = () => window.printCount = (window.printCount || 0) + 1; document.querySelector('[data-print-page]').click(); window.printCount`), 1);
    console.log('PASS: search submits Google query; print button invokes print once');

    assert.equal(await run(`getComputedStyle(document.querySelector('[data-block-id="target"]')).display`), 'none');
    assert.deepEqual(await run(`(() => {
      document.querySelector('[role="switch"]').click();
      return [document.querySelector('[role="switch"]').getAttribute('aria-checked'), document.querySelector('[data-toggle-content]').textContent, getComputedStyle(document.querySelector('[data-block-id="target"]')).display !== 'none'];
    })()`), ['true', 'Enabled content', true]);
    await win.loadFile(path.join(directory, 'index-2.html'));
    await win.loadFile(path.join(directory, 'index.html'));
    assert.equal(await run(`document.querySelector('[role="switch"]').getAttribute('aria-checked')`), 'true');
    assert.deepEqual(await run(`Array.from(document.querySelectorAll('[data-recent-list] a')).map(a => a.getAttribute('href'))`), ['index-2.html']);
    assert.equal(await run(`document.querySelector('[data-recent-clear]').click(); document.querySelectorAll('[data-recent-list] a').length`), 0);
    console.log('PASS: toggle controls target and remembers state; history tracks navigation and clears');

    assert.equal(await run(`new Promise(resolve => {
      const delayed = document.querySelector('[data-block-id="delayed"]');
      delayed.classList.add('sb-waiting');
      // Reload below checks the actual load-time timer, not a manually removed class.
      resolve(getComputedStyle(delayed).visibility);
    })`), 'hidden');
    await win.loadFile(path.join(directory, 'index.html'));
    assert.equal(await run(`new Promise(resolve => {
      const delayed = document.querySelector('[data-block-id="delayed"]');
      if (!delayed.classList.contains('sb-waiting')) { resolve(false); return; }
      const observer = new MutationObserver(() => {
        if (!delayed.classList.contains('sb-waiting')) { observer.disconnect(); resolve(getComputedStyle(delayed).visibility === 'visible'); }
      });
      observer.observe(delayed, { attributes:true, attributeFilter:['class'] });
    })`), true);
    console.log('PASS: timed widget is initially hidden and appears after its timer');

    await win.loadFile(path.join(directory, 'empty.html'));
    assert.equal(await run(`document.querySelector('.sb-canvas').getBoundingClientRect().height >= innerHeight`), true);
    win.setSize(400, 900);
    assert.equal(await run(`document.querySelector('.sb-canvas').getBoundingClientRect().height >= innerHeight && getComputedStyle(document.querySelector('.sb-page')).padding === '0px'`), true);
    console.log('PASS: short desktop/mobile pages fill viewport without outer margins');

    await win.loadFile(path.join(directory, 'rich.html'));
    assert.deepEqual(await run(`Array.from(document.querySelectorAll('.rich-download a')).map(a => [a.getAttribute('href'),a.getAttribute('download')])`), Array(5).fill(['assets/guide.pdf','guide.pdf']));
    assert.equal(await run(`document.querySelector('.rich-video iframe') === null`), true);
    assert.deepEqual(await run(`(() => {
      document.querySelector('.rich-video-poster').click();
      const frame = document.querySelector('.rich-video iframe');
      const url = new URL(frame.src);
      return [url.hostname,url.searchParams.get('start'),url.searchParams.get('mute'),url.searchParams.get('controls'),url.searchParams.get('playlist'),frame.allowFullscreen];
    })()`), ['www.youtube-nocookie.com','72','1','0','dQw4w9WgXcQ',true]);
    console.log('PASS: all download widgets export local files; YouTube loads on click with player options');
    await run(`new Promise(resolve => setTimeout(resolve,300))`);
    assert.equal(youtubeHeaders.some(headers => headers.Referer === YOUTUBE_APP_REFERER), true);
    assert.deepEqual(await run(`(() => {
      const frame = document.querySelector('.rich-video iframe');
      const status = document.querySelector('.rich-youtube-status');
      window.dispatchEvent(new MessageEvent('message',{source:frame.contentWindow,origin:'https://evil.test',data:JSON.stringify({event:'onError',info:151})}));
      const ignored = status.textContent;
      window.dispatchEvent(new MessageEvent('message',{source:frame.contentWindow,origin:'https://www.youtube-nocookie.com',data:JSON.stringify({event:'onError',info:151})}));
      return [ignored === '',status.textContent.includes('151'),document.querySelector('.rich-external').href];
    })()`), [true,true,'https://www.youtube.com/watch?v=dQw4w9WgXcQ']);
    console.log('PASS: desktop iframe requests receive app identity; trusted YouTube errors show a fallback; forged messages are ignored');
    assert.equal(await run(`document.querySelectorAll('.rich-chart').length`), 4);
    assert.equal(await run(`Array.from(document.querySelectorAll('.rich-chart svg *')).some(el => Array.from(el.attributes).some(a => /NaN|Infinity/.test(a.value)))`), false);
    assert.equal(await run(`document.querySelector('.rich-chart.is-donut').textContent.includes('60.0%')`), true);
    assert.equal(await run(`document.querySelector('.rich-bars').textContent.includes('-20')`), true);
    await run(`(async () => {
      const widget = document.querySelector('[data-block-id="vinyl"]');
      const audio = widget.querySelector('audio');
      await audio.play();
      widget.querySelector('[data-audio-speed]').value = '1.5';
      widget.querySelector('[data-audio-speed]').dispatchEvent(new Event('change'));
    })()`);
    assert.deepEqual(await run(`(() => {
      const widget = document.querySelector('[data-block-id="vinyl"]');
      const audio = widget.querySelector('audio');
      return [audio.paused,audio.volume,audio.playbackRate,widget.querySelector('.rich-audio').classList.contains('is-playing')];
    })()`), [false,.35,1.5,true]);
    await run(`document.querySelector('[data-block-id="vinyl"] audio').pause()`);
    assert.equal(await run(`document.querySelector('[data-block-id="vinyl"] .rich-audio').classList.contains('is-playing')`), false);
    await run(`(async () => {
      const audios = document.querySelectorAll('[data-block-id="playlist"] audio');
      await audios[0].play();
      audios[0].pause();
      audios[0].dispatchEvent(new Event('ended'));
    })()`);
    assert.equal(await run(`document.querySelectorAll('[data-block-id="playlist"] audio')[1].paused`), false);
    await run(`document.querySelectorAll('audio').forEach(audio => audio.pause())`);
    assert.equal(await run(`(() => {
      const card = document.querySelector('[data-spotlight]');
      const rect = card.getBoundingClientRect();
      card.dispatchEvent(new PointerEvent('pointermove',{clientX:rect.left + rect.width * .8,clientY:rect.top + rect.height * .2}));
      return card.style.getPropertyValue('--light-x') === '80%' && card.style.transform.includes('perspective');
    })()`), true);
    console.log('PASS: charts handle signed values; real audio plays with volume/speed and playlist advance; 3D spotlight responds');
    assert.equal(await run(`new Promise(resolve => {
      const portal = document.querySelector('[data-aurora]');
      portal.scrollIntoView();
      const ctx = portal.querySelector('canvas').getContext('2d'), arc = ctx.arc;
      let ripples = 0;
      ctx.arc = function(x,y,r,...args) { if(r > 2.5) ripples++; return arc.call(this,x,y,r,...args); };
      const rect = portal.getBoundingClientRect();
      portal.dispatchEvent(new PointerEvent('pointerdown',{clientX:rect.left+50,clientY:rect.top+50,bubbles:true}));
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => { ctx.arc = arc; resolve(ripples > 0 && portal.querySelector('canvas').width > 0); })));
    })`), true);
    console.log('PASS: Cosmic Portal draws a responsive canvas and reacts to a tap with a ripple');

    win.setSize(1280,1000);
    for (const file of ['layouts.html','layout-preview.html']) {
      await win.loadFile(path.join(directory,file));
      assert.deepEqual(await run(`(() => {
        const placed = [...document.querySelectorAll('.sb-placed')];
        const rects = placed.map(el => el.getBoundingClientRect());
        const skin = document.querySelector('.widget-skin'), style = getComputedStyle(skin);
        const rich = getComputedStyle(document.querySelector('.widget-skin .rich-widget'));
        return [rects[0].width > rects[1].width * 1.8,Math.abs(rects[1].top-rects[2].top)<1,rects[3].top>rects[2].top,style.padding,style.borderRadius,style.opacity,style.borderWidth,rich.backgroundColor,rich.borderRadius];
      })()`), [true,true,true,'20px','24px','0.75','2px','rgba(0, 0, 0, 0)','24px']);
      win.setSize(400,900);
      await run(`new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))`);
      assert.equal(await run(`(() => { const rects = [...document.querySelectorAll('.sb-placed')].map(el => el.getBoundingClientRect()); return rects.every((rect,i) => i===0 || rect.top >= rects[i-1].bottom) && document.documentElement.scrollWidth <= innerWidth; })()`), true);
      win.setSize(1280,1000);
    }
    console.log('PASS: Hero + cards layout, universal designs and responsive stacking match in Preview and export');
    for (const [mode,pattern] of [['stack',[0,1,2,3,4,5]],['grid2',[0,0,1,1,2,2]],['grid3',[0,0,0,1,1,1]],['feature',[0,1,1,2,2,3]]]) {
      await win.loadFile(path.join(directory,`layout-${mode}.html`));
      const readPattern = `(() => {const rows=[];return [...document.querySelectorAll('.sb-placed')].map(el=>{const y=Math.round(el.getBoundingClientRect().top);if(!rows.includes(y)) rows.push(y);return rows.indexOf(y);});})()`;
      assert.deepEqual(await run(readPattern),pattern);
      win.setSize(400,900);
      await run(`new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
      assert.deepEqual(await run(readPattern),[0,1,2,3,4,5]);
      win.setSize(1280,1000);
    }
    console.log('PASS: all four structured layouts have distinct measured row patterns, and stack only at mobile widths');
    for (const file of ['surprises.html','surprises-preview.html']) {
      await win.loadFile(path.join(directory,file));
      assert.deepEqual(await run(`(() => {
        const host=document.querySelector('[data-orbital]');
        host.querySelector('[data-orbit-next]').click();
        const next=host.querySelector('[data-orbit-position]').textContent;
        host.querySelector('.orbit-stage').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true}));
        return [next.startsWith('2 / 3'),host.querySelector('[data-orbit-position]').textContent.startsWith('1 / 3'),host.querySelectorAll('[data-orbit-card]:not([inert])').length];
      })()`),[true,true,1]);
      assert.deepEqual(await run(`(() => {
        const card=document.querySelector('.prism-card');
        card.click();
        const shown=card.getAttribute('aria-pressed')==='true' && card.querySelector('.prism-back').getAttribute('aria-hidden')==='false';
        card.click();
        return [shown,card.getAttribute('aria-pressed')];
      })()`),[true,'false']);
      assert.deepEqual(await run(`(() => {
        const host=document.querySelector('[data-neon-sketch]'), canvas=host.querySelector('canvas'), ctx=canvas.getContext('2d');
        canvas.scrollIntoView();
        canvas.setPointerCapture=()=>{};
        const before=canvas.toDataURL(), r=canvas.getBoundingClientRect();
        canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width*.2,clientY:r.top+r.height*.5,pointerId:1,button:0,bubbles:true}));
        canvas.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+r.width*.3,clientY:r.top+r.height*.6,pointerId:1,bubbles:true}));
        canvas.dispatchEvent(new PointerEvent('pointerup',{pointerId:1,bubbles:true}));
        const changed=canvas.toDataURL()!==before;
        const mirror=ctx.getImageData(720,210,1,1).data;
        host.querySelector('[data-sketch-undo]').click();
        return [changed,mirror[1]>50,canvas.toDataURL()===before];
      })()`),[true,true,true]);
      assert.deepEqual(await run(`new Promise(resolve => {
        const host=document.querySelector('[data-focus-garden]');
        host.querySelector('[data-garden-start]').click();
        const running=host.dataset.focusState;
        host.querySelector('[data-garden-start]').click();
        const paused=host.dataset.focusState;
        host.querySelector('[data-garden-start]').click();
        const original=Date.now;
        Date.now=()=>original()+5*60000+1000;
        setTimeout(()=>{
          Date.now=original;
          const complete=host.dataset.focusState;
          const message=host.querySelector('[data-garden-status]').textContent;
          host.querySelector('[data-garden-reset]').click();
          resolve([running,paused,complete,message.includes('complete'),host.dataset.focusState,host.querySelector('[data-garden-clock]').textContent]);
        },250);
      })`),['running','paused','complete',true,'ready','5:00']);
      assert.deepEqual(await run(`new Promise(resolve => {
        const host=document.querySelector('[data-lucky-wheel]'), spin=host.querySelector('[data-wheel-spin]');
        spin.click();
        const disabled=spin.disabled;
        const observer=new MutationObserver(()=>{
          if(host.dataset.wheelState==='ready') {
            observer.disconnect();
            const index=Number(host.dataset.resultIndex), options=host.querySelectorAll('[data-wheel-option]');
            const result=host.querySelector('[data-wheel-result]').textContent.includes(options[index].textContent);
            host.querySelector('[data-wheel-reset]').click();
            resolve([disabled,result,!spin.disabled,host.querySelector('.wheel-disc').style.transform]);
          }
        });
        observer.observe(host,{attributes:true});
      })`),[true,true,true,'rotate(0deg)']);
      if (process.env.SITECRAFT_SCREENSHOT_DIR && file === 'surprises-preview.html') {
        await run(`scrollTo(0,0)`);
        await fs.writeFile(path.join(process.env.SITECRAFT_SCREENSHOT_DIR,'sitecraft-surprises.png'),(await win.webContents.capturePage()).toPNG());
      }
    }
    console.log('PASS: all five surprises work in export and Preview: 3D navigation, card flips, mirrored drawing/undo, accurate timer completion, and wheel results/reset');
    if (process.env.SITECRAFT_SCREENSHOT_DIR) {
      await fs.mkdir(process.env.SITECRAFT_SCREENSHOT_DIR,{recursive:true});
      await fs.writeFile(path.join(process.env.SITECRAFT_SCREENSHOT_DIR,'sitecraft-v2-layout.png'),(await win.webContents.capturePage()).toPNG());
    }

    win.setSize(1280, 1000);
    await win.loadURL(origin);
    const settle = script => run(`new Promise(resolve => { ${script}; requestAnimationFrame(() => requestAnimationFrame(resolve)); })`);
    await settle(`document.querySelector('.settings-button').focus(); document.querySelector('.settings-button').click()`);
    assert.equal(await run(`document.querySelector('.settings-page').matches(':modal')`), true);
    await settle(`document.querySelector('.settings-theme-option.dark').click(); const zoom = document.querySelector('#settings-zoom'); zoom.value = '120'; zoom.dispatchEvent(new Event('change', {bubbles:true}))`);
    assert.deepEqual(await run(`[document.documentElement.dataset.theme, localStorage.getItem('sitecraft-zoom')]`), ['dark', '1.2']);
    await settle(`document.querySelectorAll('.settings-nav button')[1].click()`);
    await settle(`document.querySelector('.settings-switch').click()`);
    assert.equal(await run(`document.querySelector('.live-preview-peek') !== null`), true);
    await settle(`localStorage.setItem('sitecraft-live-preview-position', '{"x":100,"y":100}'); Array.from(document.querySelectorAll('.settings-content button')).find(b => b.textContent === 'Reset position').click()`);
    assert.equal(await run(`localStorage.getItem('sitecraft-live-preview-position')`), null);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel', {cancelable:true}))`);
    assert.equal(await run(`document.activeElement.matches('.settings-button')`), true);
    await win.loadURL(origin);
    await settle('');
    assert.deepEqual(await run(`[document.documentElement.dataset.theme, localStorage.getItem('sitecraft-zoom'), !!document.querySelector('.live-preview-peek')]`), ['dark', '1.2', true]);
    console.log('PASS: Settings is modal, restores focus, and persists theme, zoom and Live Preview preferences');

    await settle(`window.api = {
      getRecentProjects: async () => window.recentItems || [],
      clearRecentProjects: async () => { window.recentItems = []; },
      saveProject: async () => { window.savedFromSettings = true; return {ok:true}; }
    };
    window.recentItems = [{name:'Test project',path:'/projects/test.sitecraft',openedAt:'2026-12-09'}];
    document.querySelector('.settings-button').click()`);
    await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
    assert.equal(await run(`document.querySelector('.settings-recent-list strong').textContent`), 'Test project');
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b => b.textContent === 'Save project').click()`);
    assert.equal(await run(`window.savedFromSettings`), true);
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b => b.textContent === 'Clear list').click()`);
    assert.equal(await run(`document.querySelector('.settings-recent-list') === null`), true);
    win.setSize(400, 900);
    assert.equal(await run(`document.querySelector('.settings-page').getBoundingClientRect().width <= innerWidth`), true);
    win.setSize(1280, 1000);
    await settle(`document.querySelectorAll('.settings-nav button')[0].click()`);
    await settle(`document.querySelector('.settings-theme-option.light').click(); const zoom = document.querySelector('#settings-zoom'); zoom.value = '100'; zoom.dispatchEvent(new Event('change', {bubbles:true}))`);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel', {cancelable:true}))`);
    console.log('PASS: Settings project actions and recent-list clearing work; layout fits narrow windows');
    await run(`import('/src/store/editorStore.ts').then(({useEditorStore:store}) => {
      window.testStore = store;
      store.getState().loadProject({pages:[
        {id:'home',name:'Home',blocks:[{id:'text',type:'text',x:10,y:10,width:400,props:{text:'Home'}}]},
        {id:'other',name:'Other',blocks:[]}
      ],activePageId:'home'});
      store.getState().selectBlock('text');
    })`);
    await run(`window.api.pickAsset = async kind => ({src:'asset:///uploaded file.' + (kind === 'audio' ? 'wav' : 'pdf'),fileName:'uploaded file.' + (kind === 'audio' ? 'wav' : 'pdf'),originalPath:'/test/file'}); void 0`);
    for (const type of ['downloadButton','downloadCvButton','fileDownloadCard','vcardDownload','leadMagnetCard','vinylPlayer','audioPlayerCover','podcastEpisode','audioPlaylist','soundboard']) {
      await settle(`window.testStore.getState().addBlock(${JSON.stringify(type)})`);
      await settle(`Array.from(document.querySelectorAll('.properties button')).find(button => /^Upload (file|audio)$/.test(button.textContent)).click()`);
      const uploaded = await run(`(() => {const state = window.testStore.getState(); const block = state.blocks.find(b => b.id === state.selectedId); return {id:block.id,fileName:block.props.fileName || block.props.items?.[0]?.fileName};})()`);
      assert.equal(uploaded.fileName, 'uploaded file.' + (type.startsWith('download') || ['fileDownloadCard','vcardDownload','leadMagnetCard'].includes(type) ? 'pdf' : 'wav'));
      assert.equal(await run(`import('/src/editor/serialize.ts').then(({serializeSite,collectAssetFileNames}) => {
        const pages = window.testStore.getState().pages;
        const name = ${JSON.stringify(uploaded.fileName)};
        return collectAssetFileNames(pages).some(asset => asset.fileName === name) && serializeSite(pages).pages[0].html.includes('assets/' + encodeURIComponent(name));
      })`), true);
      await settle(`Array.from(document.querySelectorAll('.properties button')).find(button => button.textContent === 'Remove file').click()`);
      assert.equal(await run(`(() => {const state = window.testStore.getState(); const block = state.blocks.find(b => b.id === state.selectedId); return !!(block.props.fileName || block.props.items?.[0]?.fileName);})()`), false);
      await settle(`window.testStore.getState().removeBlock(${JSON.stringify(uploaded.id)}); window.testStore.getState().selectBlock('text')`);
    }
    console.log('PASS: all download/audio upload controls import, export encoded file paths and remove files');
    await settle(`window.testStore.getState().addBlock('spotlightCard')`);
    const designId = await run(`window.testStore.getState().selectedId`);
    await settle(`Array.from(document.querySelectorAll('.design-presets button')).find(b => b.textContent === 'Floating').click()`);
    await settle(`window.testStore.getState().setBlockAppearance(${JSON.stringify(designId)},{...window.testStore.getState().blocks.at(-1).appearance,background:'#eef2ff',borderWidth:2,borderColor:'#818cf8'})`);
    assert.deepEqual(await run(`(() => {
      const skin = document.querySelector('.block-wrapper.is-selected .widget-skin');
      const rich = getComputedStyle(skin.querySelector('.rich-widget'));
      return [getComputedStyle(skin).padding,getComputedStyle(skin).borderRadius,getComputedStyle(skin).backgroundColor,rich.backgroundColor,rich.borderRadius];
    })()`), ['24px','24px','rgb(238, 242, 255)','rgba(0, 0, 0, 0)','24px']);
    for (const [layout, columns] of [['stack',1],['grid2',2],['grid3',3],['feature',2]]) {
      await settle(`const select = document.querySelector('select[aria-label="Page layout"]'); select.value = ${JSON.stringify(layout)}; select.dispatchEvent(new Event('change',{bubbles:true}))`);
      assert.equal(await run(`getComputedStyle(document.getElementById('canvas-surface')).gridTemplateColumns.split(' ').length`), columns);
    }
    await settle(`document.querySelector('.block-wrapper.is-selected [title="Move earlier"]').click()`);
    assert.equal(await run(`window.testStore.getState().blocks[0].id`), designId);
    await settle(`window.testStore.getState().selectBlock(null)`);
    assert.equal(await run(`document.querySelectorAll('.layout-choice').length`), 5);
    await settle(`window.roundTripProject = JSON.parse(JSON.stringify({pages:window.testStore.getState().pages,activePageId:'home'})); window.testStore.getState().loadProject(window.roundTripProject)`);
    assert.deepEqual(await run(`(() => {const state = window.testStore.getState();return [state.page.layout,state.blocks[0].appearance.radius,state.blocks.find(b=>b.id==='text').x,state.blocks.find(b=>b.id==='text').y];})()`), ['feature',24,10,10]);
    await settle(`window.testStore.getState().updatePage({layout:'free'});window.testStore.getState().removeBlock(${JSON.stringify(designId)});window.testStore.getState().selectBlock('text')`);
    assert.deepEqual(await run(`(() => {const wrapper = document.querySelector('.block-wrapper');return [getComputedStyle(wrapper).position,wrapper.style.left,wrapper.style.top];})()`), ['absolute','10px','10px']);
    await settle(`Array.from(document.querySelectorAll('.sidebar-group-header')).find(b=>b.textContent.includes('Media')).click()`);
    await settle(`Array.from(document.querySelectorAll('.sidebar-subgroup-header')).find(b=>b.textContent==='áudio').click()`);
    assert.equal(await run(`document.querySelector('.sidebar-widgets').textContent.includes('Vinyl') && !document.querySelector('.sidebar-widgets').textContent.includes('YouTube') && !document.querySelector('.sidebar-widgets').textContent.includes('Video')`), true);
    await settle(`Array.from(document.querySelectorAll('.sidebar-subgroup-header')).find(b=>b.textContent==='Images & documents').click()`);
    assert.equal(await run(`document.querySelector('.sidebar-widgets').textContent.includes('YouTube') && document.querySelector('.sidebar-widgets').textContent.includes('Video Gallery') && !document.querySelector('.sidebar-widgets').textContent.includes('Vinyl')`),true);
    for (const zoom of [0.7,1,1.5]) {
      await settle(`document.documentElement.style.setProperty('--app-zoom',${JSON.stringify(String(zoom))})`);
      assert.equal(await run(`(() => {const list=document.querySelector('.sidebar-widgets .widget-list'),sidebar=document.querySelector('.sidebar').getBoundingClientRect();return [...list.querySelectorAll('.widget-label')].every(label=>{const rect=label.getBoundingClientRect();return rect.bottom<=sidebar.bottom && rect.bottom<list.getBoundingClientRect().bottom-5;});})()`),true);
    }
    await settle(`document.documentElement.style.setProperty('--app-zoom','1');Array.from(document.querySelectorAll('.sidebar-group-header')).find(b=>b.textContent.includes('Surprises')).click()`);
    assert.equal(await run(`document.querySelectorAll('.sidebar-widgets .widget-item').length`),5);
    console.log('PASS: editor designs, all layouts, reordering and project round-trip work; free coordinates survive; audio excludes video and palette labels clear scrollbars at 70–150% zoom');
    await settle(`document.querySelector('.settings-button').click()`);
    await run(`window.dispatchEvent(new KeyboardEvent('keydown', {key:'Delete', bubbles:true,cancelable:true}))`);
    assert.equal(await run(`window.testStore.getState().blocks.length`), 1);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel', {cancelable:true}))`);
    console.log('PASS: Settings protects editor selection from destructive shortcuts');
    await settle(`
      document.documentElement.style.setProperty('--app-zoom', '1.2');
      window.testStore.getState().setRecordingMotionBlockId('text');
    `);
    const dragStart = await run(`(() => {
      const wrapper = document.querySelector('.block-wrapper.is-recording-motion');
      const rect = wrapper.getBoundingClientRect();
      const canvas = document.getElementById('canvas-surface');
      return {x:Math.round(rect.left + 25), y:Math.round(rect.top + 20), scale:canvas.getBoundingClientRect().width / canvas.offsetWidth};
    })()`);
    win.webContents.sendInputEvent({type:'mouseMove', x:dragStart.x, y:dragStart.y});
    win.webContents.sendInputEvent({type:'mouseDown', button:'left', clickCount:1, x:dragStart.x, y:dragStart.y});
    await settle('');
    win.webContents.sendInputEvent({type:'mouseMove', x:dragStart.x + 60, y:dragStart.y + 24});
    await settle('');
    win.webContents.sendInputEvent({type:'mouseMove', x:dragStart.x + 120, y:dragStart.y + 60});
    await settle('');
    assert.equal(await run(`document.querySelector('.motion-trail.is-recording .motion-trail-line').points.numberOfItems >= 3`), true);
    assert.equal(await run(`getComputedStyle(document.querySelector('.motion-trail')).pointerEvents`), 'none');
    win.webContents.sendInputEvent({type:'mouseUp', button:'left', clickCount:1, x:dragStart.x + 120, y:dragStart.y + 60});
    await settle('');
    await settle(`window.testStore.getState().setRecordingMotionBlockId(null)`);
    const recorded = await run(`(() => { const block = window.testStore.getState().blocks[0]; return {x:block.x,y:block.y,points:block.motion.points}; })()`);
    assert.deepEqual([recorded.x, recorded.y], [10,10]);
    assert.deepEqual([recorded.points.at(-1).dx, recorded.points.at(-1).dy], [Math.round(120 / dragStart.scale), Math.round(60 / dragStart.scale)]);
    assert.equal(await run(`document.querySelector('.motion-trail:not(.is-recording)') !== null`), true);
    await settle(`window.testStore.getState().selectBlock(null)`);
    assert.equal(await run(`document.querySelector('.motion-trail') === null`), true);
    await settle(`window.testStore.getState().selectBlock('text')`);
    assert.equal(await run(`document.querySelector('.motion-trail') !== null`), true);
    await settle(`window.testStore.getState().clearBlockMotion('text'); document.documentElement.style.setProperty('--app-zoom','1')`);
    assert.equal(await run(`document.querySelector('.motion-trail') === null`), true);
    console.log('PASS: motion trail follows real recording at 120% zoom, preserves path and origin, and follows selection/clear');
    await run(`new Promise(resolve => requestAnimationFrame(() => {
      Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Preview').click();
      requestAnimationFrame(resolve);
    }))`);
    await run(`new Promise(resolve => {
      const select = document.querySelector('.preview-topbar select');
      select.value = 'other'; select.dispatchEvent(new Event('change', {bubbles:true}));
      requestAnimationFrame(() => { window.testStore.getState().renamePage('home','Renamed'); requestAnimationFrame(resolve); });
    })`);
    assert.equal(await run(`document.querySelector('.preview-topbar select').value`), 'other');
    await run(`window.dispatchEvent(new KeyboardEvent('keydown', {key:'Delete', bubbles:true,cancelable:true}))`);
    assert.equal(await run(`window.testStore.getState().blocks.length`), 1);
    assert.equal(await run(`Number(getComputedStyle(document.querySelector('.preview-overlay')).zIndex) > Number(getComputedStyle(document.querySelector('.topbar')).zIndex)`), true);
    console.log('PASS: preview keeps chosen page, protects editor from Delete and covers toolbar');
    assert.equal(await run(`document.querySelector('.preview-page iframe').contentDocument.querySelector('.sb-canvas') !== null`), true);
    await run(`new Promise(resolve => {
      document.querySelector('.preview-topbar select').value = 'home';
      document.querySelector('.preview-topbar select').dispatchEvent(new Event('change', {bubbles:true}));
      const frame = document.querySelector('.preview-page iframe');
      frame.addEventListener('load', resolve, {once:true});
    })`);
    assert.equal(await run(`document.querySelector('.preview-page iframe').contentDocument.querySelector('.sb-text').textContent`), 'Home');
    await run(`new Promise(resolve => {
      const state = window.testStore.getState();
      state.addBlock('toggleSwitch');
      const toggle = window.testStore.getState().blocks.find(b => b.type === 'toggleSwitch');
      window.testStore.getState().updateBlock(toggle.id, {targetBlockId:'text',onText:'Visible',offText:'Hidden'});
      window.testStore.getState().setBlockDelay('text', 100);
      document.querySelector('.preview-page iframe').addEventListener('load', resolve, {once:true});
    })`);
    assert.deepEqual(await run(`(() => {
      const doc = document.querySelector('.preview-page iframe').contentDocument;
      const before = doc.querySelector('[data-block-id="text"]').classList.contains('sb-toggle-hidden');
      doc.querySelector('[role="switch"]').click();
      return [before, doc.querySelector('[data-toggle-content]').textContent];
    })()`), [true, 'Visible']);
    assert.equal(await run(`(() => {
      window.testStore.getState().duplicatePage('home');
      const state = window.testStore.getState();
      const toggle = state.blocks.find(b => b.type === 'toggleSwitch');
      const target = state.blocks.find(b => b.id === toggle.props.targetBlockId);
      return !!target && target.id !== 'text' && target.appearAfterMs === 100;
    })()`), true);
    assert.deepEqual(runtimeErrors, []);
    console.log('PASS: Preview runs exported toggles; page duplication preserves timer and remaps targets; no runtime exceptions');
    await settle(`document.querySelector('.preview-topbar button:last-child').click();window.testStore.getState().loadProject({pages:[
      {id:'home',name:'Home',page:{layout:'grid3'},blocks:Array.from({length:6},(_,i)=>({id:'c'+i,type:'text',x:10,y:100*i,width:400,props:{text:'Card '+(i+1)}}))},
      {id:'other',name:'Other',page:{layout:'free'},blocks:[{id:'anchor-target',type:'text',x:20,y:1200,width:400,props:{text:'Anchor reached'}}]}
    ],activePageId:'home'})`);
    await settle(`Array.from(document.querySelectorAll('.topbar button')).find(b=>b.textContent==='Preview').click()`);
    await run(`new Promise(resolve=>{const frame=document.querySelector('.preview-page iframe');if(frame.contentDocument?.querySelector('[data-layout="grid3"]')) resolve();else frame.addEventListener('load',resolve,{once:true});})`);
    await settle(`const select=document.querySelector('[aria-label="Preview device"]');select.value='390';select.dispatchEvent(new Event('change',{bubbles:true}))`);
    assert.equal(await run(`getComputedStyle(document.querySelector('.preview-page iframe').contentDocument.querySelector('.sb-layout')).gridTemplateColumns.split(' ').length`),1);
    await settle(`const select=document.querySelector('[aria-label="Preview device"]');select.value='1200';select.dispatchEvent(new Event('change',{bubbles:true}))`);
    assert.equal(await run(`getComputedStyle(document.querySelector('.preview-page iframe').contentDocument.querySelector('.sb-layout')).gridTemplateColumns.split(' ').length`),3);
    assert.equal(await run(`document.querySelector('.preview-page iframe').sandbox.contains('allow-downloads')`),true);
    assert.deepEqual(await run(`(() => {
      const doc=document.querySelector('.preview-page iframe').contentDocument, a=doc.createElement('a');
      a.href='https://example.com/';a.textContent='External';doc.body.append(a);
      a.addEventListener('click',e=>e.preventDefault());
      a.click();
      return [a.target,a.rel];
    })()`),['_blank','noopener noreferrer']);
    await run(`new Promise(resolve=>{
      const frame=document.querySelector('.preview-page iframe'),doc=frame.contentDocument,a=doc.createElement('a');
      a.href='other.html#anchor-target';a.textContent='Internal anchor';doc.body.append(a);
      frame.addEventListener('load',()=>requestAnimationFrame(resolve),{once:true});
      a.click();
    })`);
    assert.equal(await run(`document.querySelector('.preview-topbar select').value`),'other');
    assert.equal(await run(`document.querySelector('.preview-page iframe').contentWindow.scrollY > 0`),true);
    await settle(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))`);
    assert.equal(await run(`document.querySelector('.preview-overlay')===null`),true);
    assert.deepEqual(runtimeErrors,[]);
    console.log('PASS: Preview switches mobile/desktop geometry, allows downloads, keeps external links outside, follows cross-page anchors, and closes with Escape');
    app.exit(0);
  } catch (error) {
    console.error(error);
    console.error('Renderer errors:', runtimeErrors);
    app.exit(1);
  }
});
