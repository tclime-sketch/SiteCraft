import {createServer} from 'vite';
import {createRequire} from 'node:module';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const out=await mkdtemp(`${tmpdir()}/sc-interactive-`);
const server=await createServer({server:{watch:null,hmr:false}});
try{
  const load=name=>server.ssrLoadModule(`/src/editor/${name}.ts`);
  const {INTERACTIVE}=await load('interactiveWidgets');
  const {LEGACY_ONLY}=await load('widgetCatalog');
  const {defaultProps}=await load('blockRegistry');
  const {serializeSite}=await load('serialize');
  const {previewDocuments}=await load('previewDocument');
  const {INTERACTIVE_SITES,premadeProject}=await load('premadeSites');
  assert.equal(LEGACY_ONLY.size,12);
  for(const id of Object.keys(INTERACTIVE_SITES)){
    const project=premadeProject(id);
    assert.ok(project.pages[0].blocks.some(b=>INTERACTIVE.includes(b.type)),id);
  }
  const blocks=[...INTERACTIVE,...LEGACY_ONLY].map(type=>({type,id:type,width:800,x:0,y:0,props:defaultProps(type)}));
  blocks.find(b=>b.type==='snippetStudio').props.items[1].text='</code><script>window.injected=true</script>';
  const pages=[{id:'home',name:'Home',page:{layout:'stack'},blocks}];
  const result=serializeSite(pages);
  for(const type of LEGACY_ONLY)assert.ok(result.pages[0].html.includes(`data-widget="${type}"`));
  await writeFile(out+'/styles.css',result.css);
  await writeFile(out+'/export.html',result.pages[0].html);
  await writeFile(out+'/preview.html',previewDocuments(pages,false)[0].html);
}finally{await server.close()}
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const child=spawnSync(createRequire(import.meta.url)('electron'),['tests/interactive.cjs',out],{env,stdio:'inherit',timeout:45000});
await rm(out,{recursive:true,force:true});
assert.equal(child.status,0);
