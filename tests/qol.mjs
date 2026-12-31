import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const output = '/tmp/opencode/sitecraft-qol';
await mkdir(output, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 5197, strictPort: false, hmr: false, watch: null } });
try {
  const { serializeSite } = await server.ssrLoadModule('/src/editor/serialize.ts');
  const project = { version: 2, activePageId: 'home', pages: [
    { id: 'home', name: 'Home', page: { layout: 'free' }, blocks: [
      { id: 'one', type: 'text', x: 24, y: 30, width: 200, props: { text: 'First' }, visibility: { mobile: false } },
      { id: 'two', type: 'text', x: 350, y: 110, width: 200, props: { text: 'Second' }, visibility: { tablet: false } },
      { id: 'nav', type: 'navLinks', x: 24, y: 220, width: 500, props: { autoPages: true } },
    ] }, { id: 'other', name: 'Other', page: {}, blocks: [] },
  ] };
  await writeFile(output + '/project.json', JSON.stringify(project));
  const site = serializeSite(project.pages);
  await writeFile(output + '/site.json', JSON.stringify(site));
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE;
  const code = await new Promise(resolve => {
    const child = spawn(require('electron'), ['tests/qol.cjs', origin, output], { env, stdio: 'inherit' });
    child.on('exit', resolve); child.on('error', () => resolve(1));
  });
  if (code) process.exitCode = 1;
} finally { await server.close(); }
