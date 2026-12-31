import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({ server: { hmr: false, watch: null } });
try {
  const { THEMES, STARTERS, starterProject, starterLayout } = await server.ssrLoadModule('/src/editor/starters.ts');
  const { serializeSite } = await server.ssrLoadModule('/src/editor/serialize.ts');
  const { safeTokens, tokenVariables } = await server.ssrLoadModule('/src/editor/designTokens.ts');
  const { validateProject } = await server.ssrLoadModule('/electron/projectManifest.ts');
  assert.equal(THEMES.length, 40);
  assert.equal(new Set(THEMES.map(t => t.name)).size, 40);
  assert.equal(STARTERS.length, 24);
  assert.equal(new Set(STARTERS.map(s => s.id)).size, 24);
  assert.equal(new Set(STARTERS.map(starterLayout)).size, 4);
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(c => parseInt(c,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    return channels[0]*.2126 + channels[1]*.7152 + channels[2]*.0722;
  };
  const contrast = (a,b) => (Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  for (const theme of THEMES) {
    assert.deepEqual(safeTokens(theme.tokens), theme.tokens, theme.name + ' valid tokens');
    assert.ok(contrast(theme.tokens.text,theme.tokens.surface)>=4.5,theme.name+' surface contrast');
    assert.ok(contrast(theme.tokens.text,theme.tokens.background)>=4.5,theme.name+' background contrast');
    assert.ok(contrast(theme.tokens.primary,tokenVariables(theme.tokens)['--sc-on-primary'])>=4.5,theme.name+' button contrast');
  }
  const fingerprints = new Set();
  for (const starter of STARTERS) {
    const project = starterProject(starter.id);
    validateProject(project);
    assert.equal(project.pages.length,3);
    const home = project.pages[0];
    assert.equal(home.page.layout,starterLayout(starter));
    assert.ok(home.blocks[0].layoutSpan==='full' && home.blocks[1].layoutSpan==='full','navigation and hero span full rows');
    fingerprints.add(home.page.layout+':'+home.blocks.map(b=>b.type).join(','));
    const output=serializeSite(project.pages,project.meta);
    assert.ok(output.pages[0].html.includes('grid-column:1 / -1;'));
    assert.ok(output.pages[0].html.includes('data-theme="'+project.meta.design.active+'"'));
  }
  assert.ok(fingerprints.size>=16,'at least 16 distinct section/layout compositions');
  console.log(`PASS: ${THEMES.length} valid contrast-checked themes; ${STARTERS.length} importable starters; ${fingerprints.size} distinct compositions across four layouts`);
} finally { await server.close(); }
