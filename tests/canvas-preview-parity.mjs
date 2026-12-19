import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const output='/tmp/opencode/sitecraft-3-parity';
const server=await createServer();
try {
  const {WIDGETS,defaultProps}=await server.ssrLoadModule('/src/editor/blockRegistry.ts');
  await mkdir(output,{recursive:true});
  const blocks=WIDGETS.map((widget,i)=>({id:widget.type,type:widget.type,x:24,y:i*340,width:700,props:defaultProps(widget.type)}));
  await writeFile(output+'/project.json',JSON.stringify({pages:[{id:'home',name:'Parity',page:{layout:'stack'},blocks}],activePageId:'home'}));
  const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
  const code=await new Promise(resolve=>{
    const child=spawn(require('electron'),['tests/canvas-preview-parity.cjs',output],{env,stdio:'inherit'});
    child.on('error',()=>resolve(1));child.on('exit',resolve);
  });
  if(code!==0)process.exitCode=1;
} finally {await server.close();}
