/* Run after build:renderer:
   env -u ELECTRON_RUN_AS_NODE node_modules/.bin/electron tests/chrome-smoke.cjs */
const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const output = process.argv[2] || '/tmp/opencode/sitecraft-chrome-review';
app.setPath('userData', path.join(output, 'user-data'));
app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1440, height: 1100, webPreferences: { backgroundThrottling: false, partition: 'chrome-smoke-' + Date.now() } });
  const run = script => win.webContents.executeJavaScript(script, true);
  const settle = script => run(`new Promise(resolve => { ${script}; requestAnimationFrame(() => requestAnimationFrame(resolve)); })`);
  const errors = [];
  win.webContents.on('console-message', (_event, level, message) => {
    if (level === 3 && message.startsWith('Uncaught')) errors.push(message);
  });
  const capture = async name => {
    await settle('');
    await run(`Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(()=>{})))`);
    await settle('');
    await fs.writeFile(path.join(output, name + '.png'), (await win.webContents.capturePage()).toPNG());
  };
  try {
    await fs.mkdir(output, { recursive: true });
    await win.loadFile(path.resolve('dist-renderer/index.html'));
    await settle('');
    await capture('light-empty');
    await settle(`document.querySelector('.settings-button').click()`);
    await capture('light-settings');
    await settle(`document.querySelector('.settings-theme-option.dark').click()`);
    await capture('dark-settings');
    console.log('dark settings surfaces', await run(`['.settings-theme-option', '.settings-nav > button', '#settings-zoom', '.settings-page .btn-secondary'].map(selector=> {
      const s=getComputedStyle(document.querySelector(selector));return [selector,s.color,s.backgroundColor];
    })`));
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
    await capture('dark-empty');
    // Load through existing project UI, not a new test-only application API.
    await settle(`window.api = {
      getRecentProjects: async () => [],
      openProject: async () => ({ok:true,project:{pages:[{id:'home',name:'Home',page:{},blocks:[
        {id:'heading',type:'heading',x:64,y:64,width:400,props:{text:'A considered workspace',level:2,color:'#222222',fontSize:32}},
        {id:'text',type:'text',x:64,y:180,width:400,props:{text:'Widget styling remains independent of editor chrome.',color:'#444444',fontSize:16}}
      ]}],activePageId:'home'}})
    }; document.querySelector('.settings-button').click()`);
    await settle(`document.querySelectorAll('.settings-nav button')[2].click()`);
    await settle(`Array.from(document.querySelectorAll('.settings-content button')).find(b=>b.textContent==='Open project').click()`);
    await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
    await settle(`document.querySelector('.block-wrapper').dispatchEvent(new MouseEvent('mousedown',{bubbles:true}))`);
    await capture('dark-selection');
    for (const theme of ['dark', 'light']) {
      if (theme === 'light') {
        await settle(`document.querySelector('.settings-button').click()`);
        await settle(`document.querySelector('.settings-theme-option.light').click()`);
        await settle(`document.querySelector('.settings-page').dispatchEvent(new Event('cancel',{cancelable:true}))`);
      }
      const report = await run(`(() => {
        const style = selector => getComputedStyle(document.querySelector(selector));
        const rgb = color => color.match(/[\\d.]+/g).slice(0,3).map(Number);
        const luminance = color => rgb(color).map(v => {v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
        const contrast = (a,b) => {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
        const primary = style('.topbar .btn-primary'), panel = style('.properties'), hint = style('.properties-hint');
        return {
          theme: document.documentElement.dataset.theme,
          primaryContrast: contrast(primary.color,primary.backgroundColor),
          mutedContrast: contrast(hint.color,panel.backgroundColor),
          radius: style('.prop-input').borderRadius,
          panelRadius: panel.borderRadius,
          panelShadow: panel.boxShadow,
          toolbarBackground: style('.topbar').backgroundImage,
          widgetColor: style('.site-widget-content h2').color,
          primaryColor: primary.color,
          primaryBackground: primary.backgroundColor,
          icons: document.querySelectorAll('.ui-icon').length,
          decorativeEmoji: /[\\p{Extended_Pictographic}]/u.test(document.querySelector('.sidebar').textContent + document.querySelector('.topbar').textContent + document.querySelector('.page-tabs').textContent),
        };
      })()`);
      console.log(theme, report);
      assert.equal(report.theme, theme);
      assert.ok(report.primaryContrast >= 4.5, 'Primary button contrast');
      assert.ok(report.mutedContrast >= 4.5, 'Secondary text contrast');
      assert.equal(report.radius, '4px');
      assert.equal(report.panelRadius, '8px');
      assert.equal(report.panelShadow, 'none');
      assert.equal(report.toolbarBackground, 'none');
      assert.equal(report.widgetColor, 'rgb(34, 34, 34)');
      assert.ok(report.icons > 20);
      assert.equal(report.decorativeEmoji, false);
      await settle(`document.querySelector('.topbar .btn-primary').click()`);
      await capture(theme + '-export');
      await settle(`document.querySelector('.topbar .btn-primary').click()`);
    }
    await capture('light-selection');
    win.webContents.focus();
    await run(`document.querySelector('.settings-button').focus()`);
    await win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Tab' });
    await win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Tab' });
    await settle('');
    console.log('focus', await run(`(() => {const e=document.activeElement,s=getComputedStyle(e); return [e.outerHTML.slice(0,200),e.matches(':focus-visible'),s.outlineStyle,s.outlineWidth]})()`));
    assert.ok(await run(`(() => {
      const el = document.activeElement, s=getComputedStyle(el);
      return el.matches(':focus-visible') && s.outlineStyle==='solid' && s.outlineWidth==='2px';
    })()`), 'Keyboard focus ring');
    for (const zoom of [70, 100, 150]) {
      await settle(`const el = document.querySelector('.zoom-select'); el.value = '${zoom}'; el.dispatchEvent(new Event('change',{bubbles:true}))`);
      assert.equal(await run(`Array.from(document.querySelectorAll('.sidebar-widgets .widget-item')).every(item => {
        const label=item.querySelector('.widget-label').getBoundingClientRect(), box=item.getBoundingClientRect();
        return label.height>0 && label.bottom<=box.bottom && label.right<=box.right;
      })`), true, 'Palette label visibility at ' + zoom);
      await capture('zoom-' + zoom);
    }
    assert.deepEqual(errors, []);
    console.log('PASS: light/dark chrome, AA text contrast, tokens, SVG icons, keyboard focus, zoom labels and unchanged widget color');
    app.exit(0);
  } catch (error) {
    console.error(error);
    app.exit(1);
  }
});
