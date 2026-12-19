import { createServer } from 'vite';
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const directory = await mkdtemp(path.join('/tmp/opencode', 'sitecraft-regressions-'));
const server = await createServer({ server: { host: '127.0.0.1', port: 0, watch: { ignored: ['**/release/**','**/dist-renderer/**','**/dist-electron/**'] } } });
try {
  const { serializeSite, collectAssetFileNames } = await server.ssrLoadModule('/src/editor/serialize.ts');
  const block = (id, type, props, y = 0) => ({ id, type, props, x: 10, y, width: 400 });
  const pages = [
    { id: 'home', name: 'Home', page: {}, blocks: [
      block('popup', 'modalPopup', { buttonLabel: 'Open popup', title: 'Popup' }),
      block('calendar', 'calendarWidget', { date: '2026-12-15', items: [
        { date: '2026-12-15', title: 'December event', text: 'Original details' },
        { date: '2027-01-05', title: 'January event', text: '<b>Plain text</b>' },
      ] }, 90),
      block('link', 'text', { text: '[Visit](page:second)' }, 500),
      block('game', 'dinosaurGame', {}, 540),
      block('panorama', 'viewer360', { imageSrc: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E' }, 800),
      block('search', 'searchBar', { title: 'Search', buttonLabel: 'Search', newTab: true }, 1100),
      block('print', 'printPageButton', { buttonLabel: 'Print' }, 1200),
      block('recent', 'recentlyViewed', { title: 'History', limit: 3 }, 1300),
      block('toggle', 'toggleSwitch', { defaultOn: false, onText: 'Enabled content', offText: 'Disabled content', targetBlockId: 'target', rememberState: true }, 1500),
      block('target', 'text', { text: 'Controlled element' }, 1650),
      { ...block('delayed', 'text', { text: 'Delayed element' }, 1700), appearAfterMs: 200, animation: 'wipe-in' },
    ] },
    { id: 'second', name: 'Index', page: {}, blocks: [] },
    { id: 'third', name: 'Index', page: {}, blocks: [] },
  ];
  const result = serializeSite(pages);
  const { previewDocuments } = await server.ssrLoadModule('/src/editor/previewDocument.ts');
  const preview = previewDocuments(pages);
  const liveMedia = previewDocuments([{id:'live-media',name:'Live',page:{},blocks:[
    block('live-text','text',{text:'Keep autoplay words in my text'}),
    block('live-video','video',{src:'https://example.test/video.mp4',autoplay:true,muted:true}),
  ]}],false)[0].html;
  assert.ok(liveMedia.includes('Keep autoplay words in my text'));
  assert.ok(liveMedia.includes('data-live-preview="true"'));
  assert.equal(/<video\b[^>]*\sautoplay[\s>]/i.test(liveMedia),false);
  if (!preview[0].html.includes('https://www.google.com/search') || !preview[0].html.includes('data-appear-after="200"')) throw new Error('Preview missing serialized features');
  if (new Set(result.pages.map(p => p.fileName)).size !== 3) throw new Error('Duplicate export filenames');
  for (const page of result.pages) await writeFile(path.join(directory, page.fileName), page.html);
  await writeFile(path.join(directory, 'styles.css'), result.css);
  const empty = serializeSite([{ id: 'empty', name: 'Empty', page: { backgroundColor: '#123456' }, blocks: [] }]);
  await writeFile(path.join(directory, 'empty.html'), empty.pages[0].html);
  const { DOWNLOAD_WIDGETS, CHART_WIDGETS } = await server.ssrLoadModule('/src/editor/richWidgets.ts');
  const { youtubeVideo } = await server.ssrLoadModule('/src/editor/widgetMedia.ts');
  const { youtubeRequestHeaders, YOUTUBE_APP_REFERER } = require('../dist-electron/youtube.js');
  assert.equal(youtubeRequestHeaders('https://www.youtube-nocookie.com/embed/test', {}).Referer, YOUTUBE_APP_REFERER);
  assert.deepEqual(youtubeRequestHeaders('https://www.youtube.com/embed/test', { referer: 'file:///site/index.html' }), { Referer: YOUTUBE_APP_REFERER });
  assert.deepEqual(youtubeRequestHeaders('https://www.youtube.com/embed/test', { Referer: 'https://my-site.test/' }), { Referer: 'https://my-site.test/' });
  assert.deepEqual(youtubeRequestHeaders('https://unrelated.test/embed/test', {}), {});
  assert.deepEqual(youtubeVideo('https://m.youtube.com/shorts/dQw4w9WgXcQ?t=1m12s'), {id:'dQw4w9WgXcQ', start:72});
  assert.equal(youtubeVideo('https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ'), null);
  const richBlocks = [
    block('youtube', 'youtubeEmbed', {title:'Video',url:'https://youtu.be/dQw4w9WgXcQ?t=1m12s',muted:true,loop:true,controls:false}),
    ...DOWNLOAD_WIDGETS.map((type, i) => block(type, type, {title:'Download',label:'Download',buttonLabel:'Download',url:'asset:///guide.pdf',buttonUrl:'asset:///guide.pdf',fileName:'guide.pdf'}, 350 + i * 120)),
    ...CHART_WIDGETS.map((type, i) => block(type, type, {title:type,items:[{title:'First',value:60},{title:'Second',value:type === 'donutChart' ? 40 : -20}],unit:'€'}, 1000 + i * 400)),
    block('vinyl', 'vinylPlayer', {title:'Vinyl',url:'asset:///tone.wav',fileName:'tone.wav',volume:35}, 2800),
    block('soundboard', 'soundboard', {title:'Sounds',items:[{title:'Tone',url:'asset:///tone.wav',fileName:'tone.wav'}]}, 3400),
    block('playlist', 'audioPlaylist', {title:'Tracks',items:[{title:'First',url:'asset:///tone.wav',fileName:'tone.wav'},{title:'Second',url:'asset:///tone.wav',fileName:'tone.wav'}]}, 3900),
    block('spotlight', 'spotlightCard', {title:'Beyond ordinary',subtitle:'SPOTLIGHT',text:'Move your cursor',buttonLabel:'Explore',buttonUrl:'#',tilt:10}, 4400),
    block('cosmic', 'auroraPortal', {title:'A universe of possibilities',bgColor:'#080d24',textColor:'#ffffff',accentColor:'#818cf8',particles:70,speed:1}, 4800),
  ];
  const richPages = [{id:'rich',name:'Rich widgets',page:{},blocks:richBlocks}];
  assert.deepEqual(collectAssetFileNames(richPages).map(asset => asset.fileName).sort(), ['guide.pdf','tone.wav']);
  const rich = serializeSite(richPages);
  await writeFile(path.join(directory, 'rich.html'), rich.pages[0].html);
  const layoutPages = [{
    id: 'layout', name: 'Layouts', page: {layout:'feature', layoutGap:18, layoutPadding:30},
    blocks: [
      { ...block('styled', 'heading', {text:'Styled heading',level:2,color:'#111827'}), appearance: {padding:20,radius:24,borderWidth:2,borderColor:'#818cf8',background:'#eef2ff',opacity:75,shadow:'soft'} },
      { ...block('styled-rich', 'spotlightCard', {title:'Designed card'}), appearance: {padding:20,radius:24,borderWidth:2,borderColor:'#818cf8',background:'#eef2ff',opacity:75,shadow:'soft'} },
      block('layout-third','text',{text:'Third card'},900),
      block('layout-fourth','text',{text:'Fourth card'},1400),
    ],
  }];
  const layouts = serializeSite(layoutPages);
  await writeFile(path.join(directory, 'layouts.html'), layouts.pages[0].html);
  await writeFile(path.join(directory, 'layout-preview.html'), previewDocuments(layoutPages)[0].html);
  for (const mode of ['stack','grid2','grid3','feature']) {
    const sample = [{id:'geometry',name:'Geometry',page:{layout:mode},blocks:Array.from({length:6},(_,i)=>block('cell-'+i,'text',{text:'Card '+(i+1)},i*200))}];
    await writeFile(path.join(directory, `layout-${mode}.html`),previewDocuments(sample)[0].html);
  }
  const { getCatalogWidget } = await server.ssrLoadModule('/src/editor/widgetCatalog.ts');
  assert.equal(getCatalogWidget('dinosaurGame').label,'Habitation Run');
  const surprises = [{id:'surprises',name:'Surprises',page:{layout:'grid2'},blocks:['orbitalDeck','prismCards','neonSketch','focusGarden','luckyWheel'].map((type,i)=>block(type,type,getCatalogWidget(type).defaults,i*600))}];
  await writeFile(path.join(directory,'surprises.html'),serializeSite(surprises).pages[0].html);
  await writeFile(path.join(directory,'surprises-preview.html'),previewDocuments(surprises)[0].html);
  await mkdir(path.join(directory, 'assets'));
  await writeFile(path.join(directory, 'assets/guide.pdf'), '%PDF-1.4\n% regression fixture');
  const wav = Buffer.alloc(44 + 16000 * 2 * 4);
  wav.write('RIFF',0); wav.writeUInt32LE(wav.length - 8,4); wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(16000,24); wav.writeUInt32LE(32000,28); wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34);
  wav.write('data',36); wav.writeUInt32LE(wav.length - 44,40);
  await writeFile(path.join(directory, 'assets/tone.wav'), wav);
  console.log('PASS: YouTube URL parsing, desktop Referer scoping, and all download/audio asset collection');
  await server.listen();
  const address = server.httpServer.address();
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const code = await new Promise(resolve => {
    const child = spawn(process.env.SITECRAFT_TEST_ELECTRON || require('electron'), ['tests/browser-regressions.cjs', directory, `http://127.0.0.1:${address.port}`], { env, stdio: 'inherit' });
    child.on('error', () => resolve(1));
    child.on('exit', resolve);
  });
  if (code !== 0) process.exitCode = 1;
} finally {
  await server.close();
  await rm(directory, { recursive: true, force: true });
}
