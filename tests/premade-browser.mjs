import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const output='/tmp/opencode/sitecraft-premade-100';
await mkdir(output,{recursive:true});
const server=await createServer({server:{watch:null,hmr:false}});
try{
  const {PREMADE_SITES,premadeProject}=await server.ssrLoadModule('/src/editor/premadeSites.ts');
  const {previewDocuments}=await server.ssrLoadModule('/src/editor/previewDocument.ts');
  const {serializeSite}=await server.ssrLoadModule('/src/editor/serialize.ts');
  const manifest=[];
  for(const definition of PREMADE_SITES){
    const project=premadeProject(definition.id);
    const pages=previewDocuments(project.pages,false,project.meta);
    for(let i=0;i<pages.length;i++)await writeFile(`${output}/${definition.id}-${i}.html`,pages[i].html);
    manifest.push({id:definition.id,name:definition.name,pages:pages.length,composition:definition.composition?.id||'original'});
  }
  await writeFile(output+'/manifest.json',JSON.stringify(manifest));
  const linked=premadeProject('ledger-lane'),exported=serializeSite(linked.pages,linked.meta);
  await mkdir(output+'/native-links',{recursive:true});
  await writeFile(output+'/native-links/styles.css',exported.css);
  for(const page of exported.pages)await writeFile(output+'/native-links/'+page.fileName,page.html);
}finally{await server.close();}
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const code=await new Promise(resolve=>{
  const child=spawn(require('electron'),['tests/premade-browser.cjs',output],{env,stdio:'inherit'});
  child.on('exit',resolve);child.on('error',()=>resolve(1));
});
if(code)process.exitCode=1;
