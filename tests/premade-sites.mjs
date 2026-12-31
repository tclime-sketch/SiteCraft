import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{hmr:false,watch:null}});
try{
  const {PREMADE_SITES,premadeProject}=await server.ssrLoadModule('/src/editor/premadeSites.ts');
  const {serializeSite,collectProjectAssets}=await server.ssrLoadModule('/src/editor/serialize.ts');
  const {brokenPageLinks}=await server.ssrLoadModule('/src/editor/pageLinks.ts');
  const {validateProject}=await server.ssrLoadModule('/electron/projectManifest.ts');
  const {useEditorStore:store}=await server.ssrLoadModule('/src/store/editorStore.ts');
  assert.equal(PREMADE_SITES.length,6);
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
    store.getState().loadProject(project,definition.id);
    assert.equal(store.getState().pages.length,4);
    assert.equal(store.getState().meta.seo.title,definition.name);
    const another=premadeProject(definition.id);
    assert.notEqual(project.pages[0].id,another.pages[0].id,'fresh project identity');
  }
  console.log('PASS: six complete editable four-page demos validate, load, export, resolve links and need no external assets');
}finally{await server.close();}
