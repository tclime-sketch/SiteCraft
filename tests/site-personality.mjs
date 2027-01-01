import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const output='/tmp/opencode/sitecraft-personalities';
await mkdir(output,{recursive:true});
const server=await createServer({server:{watch:null,hmr:false}});
try{
  const {PREMADE_SITES,premadeProject}=await server.ssrLoadModule('/src/editor/premadeSites.ts');
  const {SITE_DIRECTIONS,normalizeDirection,siteArtCss}=await server.ssrLoadModule('/src/editor/siteArtDirection.ts');
  const {serializeSite}=await server.ssrLoadModule('/src/editor/serialize.ts');
  const {useEditorStore:store}=await server.ssrLoadModule('/src/store/editorStore.ts');
  assert.equal(Object.keys(SITE_DIRECTIONS).length,100);
  const fingerprints=new Set(),styles=new Set(),motifs=new Set();
  for(const site of PREMADE_SITES){
    const art=SITE_DIRECTIONS[site.id];
    assert.ok(art,'explicit art direction for '+site.name);
    const {motif,studies}=art;
    assert.equal(new Set([motif,...studies]).size,4);
    styles.add(art.style);motifs.add(art.motif);
    const project=premadeProject(site.id);
    const home=project.pages[0];
    // Ignore copy, fonts, dimensions, colours, illustration and brand identity.
    fingerprints.add(JSON.stringify([art.nav,art.hero,art.cards,home.page.layout,home.blocks.map(b=>b.type)]));
    assert.deepEqual(project.meta.artDirection,art);
    assert.equal(project.pages[0].blocks.filter(b=>b.siteRole==='header').length,1);
    assert.ok(project.pages[0].blocks.some(b=>b.siteRole==='hero'));
    assert.ok(project.pages[0].blocks.some(b=>['offer','questions','process','interactive'].includes(b.siteRole)));
    const rendered=serializeSite(project.pages,project.meta);
    assert.ok(rendered.css.includes('--art-display:'+art.size+'px'));
    assert.ok(rendered.pages[0].html.includes('data-art-style="'+art.style+'"'));
    assert.ok(rendered.pages[0].html.includes('class="sb-brand"'));
    store.getState().loadProject(project,site.id);
    assert.equal(store.getState().meta.artDirection.id,site.id);
    assert.ok(store.getState().blocks.some(b=>b.siteRole==='hero'),'role survives import');
    const updated={...art,size:art.size-1};
    store.getState().updateMeta({artDirection:updated});store.getState().undo();
    assert.equal(store.getState().meta.artDirection.size,art.size,'art edits undo');
  }
  assert.equal(fingerprints.size,100,'100 distinct non-colour design specifications');
  assert.equal(styles.size,12);
  assert.ok(motifs.size>=30);
  assert.equal(siteArtCss(undefined),'','ordinary projects unaffected');
  assert.equal(normalizeDirection({id:'constructor'}),undefined);
  const malformed=normalizeDirection({...SITE_DIRECTIONS.juniper,heading:'constructor',width:99999});
  assert.equal(malformed.heading,SITE_DIRECTIONS.juniper.heading);
  assert.equal(malformed.width,1600);
  const selected=['juniper','northline','fieldnotes','morrow','stillwater','atlas','grain-photo','studio-stems','nightjar-dining','signal-stack','colour-pantry','harbour-inn'];
  await writeFile(output+'/projects.json',JSON.stringify(selected.map(premadeProject)));
  console.log(`PASS: 100 distinct non-colour art directions; ${styles.size} style families and ${motifs.size} subject motifs; metadata/history round trips and scoped CSS`);
}finally{await server.close();}
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const code=await new Promise(resolve=>{
  const child=spawn(require('electron'),['tests/site-personality.cjs',output],{env,stdio:'inherit'});
  child.on('exit',resolve);child.on('error',()=>resolve(1));
});
if(code)process.exitCode=1;
