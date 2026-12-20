const { app, BrowserWindow, dialog } = require('electron');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');

async function test(win) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'sitecraft-static-'));
  const run = script => win.webContents.executeJavaScript(script);
  const click = label => run(`Array.from(document.querySelectorAll('button')).find(b => b.textContent === ${JSON.stringify(label)}).click()`);
  const wait = async predicate => {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await predicate()) return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw new Error('Timed out: ' + predicate);
  };
  try {
    await fs.mkdir(path.join(root, 'assets'));
    await fs.writeFile(path.join(root, 'assets/style.css'), 'body { color: rgb(12, 34, 56); }');
    await fs.writeFile(path.join(root, 'index.html'), '<!doctype html><link rel="stylesheet" href="assets/style.css"><h1>Sample</h1><script>document.title="ran"</script>');
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [root] });
    await click('View code');
    assert.ok(await run(`document.querySelector('[aria-label="Generated widget source"]').value.includes('<html')`));
    await click('Open static site');
    win.webContents.debugger.attach();
    const renders = async color => {
      const debug = win.webContents.debugger;
      const { targetInfos } = await debug.sendCommand('Target.getTargets');
      const target = targetInfos.find(item => item.url.startsWith('static-site:'));
      if (!target) return false;
      const { sessionId } = await debug.sendCommand('Target.attachToTarget', { targetId: target.targetId, flatten: true });
      const { documents, strings } = await debug.sendCommand('DOMSnapshot.captureSnapshot', { computedStyles: ['color'] }, sessionId);
      await debug.sendCommand('Target.detachFromTarget', { sessionId });
      const page = documents.find(doc => strings[doc.documentURL].startsWith('static-site:'));
      return page && strings[page.title] !== 'ran' && page.layout.styles.some((style, i) =>
        strings[style[0]] === color && strings[page.layout.text[i]] === 'Sample');
    };
    await wait(() => renders('rgb(12, 34, 56)'));
    await click('Edit HTML/CSS');
    await run(`const selector = document.querySelector('.source-panel select');selector.value='assets/style.css';selector.dispatchEvent(new Event('change',{bubbles:true}))`);
    await wait(() => run(`document.querySelector('.source-panel textarea')?.value.includes('rgb')`));
    await run(`const input=document.querySelector('.source-panel textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,'body { color: red; }');input.dispatchEvent(new Event('input',{bubbles:true}))`);
    await click('Save file and refresh');
    await wait(() => renders('rgb(255, 0, 0)'));
    assert.equal(await fs.readFile(path.join(root, 'assets/style.css'), 'utf8'), 'body { color: red; }');
    await click('Back to widgets');
    assert.ok(await run(`document.querySelector('#canvas-surface') !== null`));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
}

app.once('browser-window-created', (_event, win) => {
  win.webContents.once('did-finish-load', () => test(win).then(() => {
    console.log('PASS: widget source, static canvas, nested CSS, script isolation, edit/save/refresh, return to widgets');
    app.exit(0);
  }).catch(error => { console.error(error); app.exit(1); }));
});
require('../dist-electron/main.js');
