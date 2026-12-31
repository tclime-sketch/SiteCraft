import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const out = '/tmp/opencode/sitecraft-super';
await mkdir(out, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 5198, strictPort: false, hmr: false, watch: null } });
try {
  const { serializeSite } = await server.ssrLoadModule('/src/editor/serialize.ts');
  const { starterProject, STARTERS } = await server.ssrLoadModule('/src/editor/starters.ts');
  const { defaultMeta } = await server.ssrLoadModule('/src/editor/projectMeta.ts');
  const { responsiveBlock } = await server.ssrLoadModule('/src/editor/responsive.ts');
  const meta = defaultMeta();
  meta.design.enabled = true;
  meta.design.light.primary = '#123456';
  meta.design.dark.text = '#eeeeee';
  meta.seo = { ...meta.seo, title: 'Super Site', description: 'Made with SiteCraft', publicUrl: 'https://example.test/sub/', language: 'pt', faviconFileName: 'pixel.png' };
  const block = (id,type,props,y=0) => ({ id,type,props,x:20,y,width:700 });
  const project = { version:2,meta,activePageId:'home',pages:[{id:'home',name:'Home',page:{layout:'stack'},blocks:[
    {...block('intro','text',{text:'Super test',color:'#111111'}), responsive:{mobile:{fontScale:1.5,width:300}}, timeline:{duration:300,delay:0,easing:'linear',trigger:'load',keys:[{offset:0,x:0,y:20,scale:1,rotation:0,opacity:0},{offset:1,x:0,y:0,scale:1,rotation:15,opacity:1}]}},
    block('custom','customCode',{html:'<p id="result">Starting</p>',css:'body{color:rgb(1,2,3)}',js:'try { window.parent.document.body.dataset.customEscape="bad"; } catch { document.querySelector("#result").textContent="Isolated"; }',height:100}),
    block('form','contactForm',{title:'Contact',endpoint:'https://forms.example.test/submit',successMessage:'Delivered',errorMessage:'Try again',fields:[
      {id:'name',label:'Name',type:'text',required:true,message:'Enter your name'}, {id:'email',label:'Email',type:'email',required:true},
      {id:'message',label:'Message',type:'textarea',required:true}, {id:'choice',label:'Choice',type:'select',options:['One','Two'],required:true},
      {id:'consent',label:'Consent',type:'checkbox',required:true}, {id:'radio',label:'Radio',type:'radio',options:['A','B'],required:true},
      {id:'date',label:'Date',type:'date',required:true},
    ]}),
    block('image','image',{src:'asset://pixel.png',fileName:'pixel.png',alt:'Pixel'}),
  ]},{id:'about',name:'About',page:{layout:'stack',seoTitle:'About Super Site',seoDescription:'About this test'},blocks:[block('other','heading',{text:'Other page',level:1})]}]};
  const site = serializeSite(project.pages,meta);
  assert.ok(site.css.includes('--sc-primary:#123456') && site.css.includes('data-theme="dark"'));
  assert.ok(site.pages[0].html.includes('lang="pt"') && site.pages[0].html.includes('<title>Super Site</title>'));
  assert.ok(site.files.find(f=>f.fileName==='sitemap.xml').content.includes('https://example.test/sub/about.html'));
  assert.equal(responsiveBlock(project.pages[0].blocks[0],'mobile').width,300);
  for (const starter of STARTERS) {
    const data=starterProject(starter.id), output=serializeSite(data.pages,data.meta);
    assert.equal(output.pages.length,3);
    assert.ok(output.pages[0].html.includes(starter.title.replace(/&/g,'&amp;')));
  }
  await writeFile(out+'/fixture.json',JSON.stringify({project,site}));
  console.log(`PASS: all ${STARTERS.length} starters serialize, design variants, SEO files and responsive resolution`);
  await server.listen();
  const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
  const code=await new Promise(resolve=>{
    const child=spawn(require('electron'),['tests/super.cjs',`http://127.0.0.1:${server.httpServer.address().port}`,out],{env,stdio:'inherit'});
    child.on('exit',resolve);child.on('error',()=>resolve(1));
  });
  if(code)process.exitCode=1;
} finally { await server.close(); }
