import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{hmr:false,watch:null}});
try{
  const {PREMADE_SITES,premadeProject,compositionLabel}=await server.ssrLoadModule('/src/editor/premadeSites.ts');
  const {serializeSite,collectProjectAssets}=await server.ssrLoadModule('/src/editor/serialize.ts');
  const {brokenPageLinks}=await server.ssrLoadModule('/src/editor/pageLinks.ts');
  const {validateProject}=await server.ssrLoadModule('/electron/projectManifest.ts');
  const {useEditorStore:store}=await server.ssrLoadModule('/src/store/editorStore.ts');
  assert.equal(PREMADE_SITES.length,100);
  assert.equal(new Set(PREMADE_SITES.map(s=>s.id)).size,100);
  assert.equal(new Set(PREMADE_SITES.map(s=>s.name)).size,100);
  const compositions=new Set(),themes=new Set(),families=new Set();
  for(const definition of PREMADE_SITES){
    const project=premadeProject(definition.id);
    validateProject(project);
    assert.equal(project.pages.length,4);
    assert.equal(brokenPageLinks(project.pages,project.pages).length,0);
    assert.equal(collectProjectAssets(project.pages,project.meta).length,0,'all artwork is self-contained');
    const output=serializeSite(project.pages,project.meta);
    assert.equal(output.pages.length,4);
    assert.ok(output.pages[0].html.includes(definition.tagline));
    assert.ok(output.pages.every(p=>!p.html.includes('href="page:')),'internal links resolved');
    assert.ok(output.pages[3].html.includes('No messages, bookings, payments or subscriptions'));
    assert.ok(!JSON.stringify(project).includes('Sample client'));
    themes.add(definition.theme);families.add(definition.family||'original');
    compositions.add(compositionLabel(definition));
    const ids=new Set(project.pages.flatMap(p=>p.blocks.map(b=>b.id)));
    assert.equal(ids.size,project.pages.reduce((count,p)=>count+p.blocks.length,0),'globally unique widget IDs');
    for(const html of output.pages){
      for(const match of html.html.matchAll(/href="([^"#]+\.html)#([^"]+)"/g)){
        const destination=output.pages.find(p=>p.fileName===match[1]);
        assert.ok(destination&&destination.html.includes(` id="${match[2]}"`),'cross-page anchors have actual DOM IDs');
      }
    }
    store.getState().loadProject(project,definition.id);
    assert.equal(store.getState().pages.length,4);
    assert.equal(store.getState().meta.seo.title,definition.name);
    const another=premadeProject(definition.id);
    assert.notEqual(project.pages[0].id,another.pages[0].id,'fresh project identity');
  }
  assert.ok(compositions.size>=20);
  assert.ok(themes.size>=30);
  assert.ok(families.size>=11);
  console.log(`PASS: 100 four-page sites validate/load/export; ${compositions.size} compositions, ${themes.size} themes, ${families.size} families; offline assets and section links verified`);
}finally{await server.close();}
