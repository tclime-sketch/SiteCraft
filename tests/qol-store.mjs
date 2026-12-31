import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({ server: { watch: null } });
try {
  const { useEditorStore: store } = await server.ssrLoadModule('/src/store/editorStore.ts');
  const s = () => store.getState();
  s().loadProject({ pages: [{ id: 'a', name: 'Home', blocks: [], page: {} }] }, 'test-a');
  s().addBlock('text');
  const id = s().selectedId;
  s().updateBlock(id, { text: 'a' });
  s().updateBlock(id, { text: 'ab' });
  s().undo();
  assert.notEqual(s().blocks[0].props.text, 'a', 'typing is one step');
  s().redo();
  assert.equal(s().blocks[0].props.text, 'ab');
  s().beginHistoryGroup();
  s().resizeBlock(id, 500);
  s().resizeBlock(id, 600);
  s().endHistoryGroup();
  s().undo();
  assert.notEqual(s().blocks[0].width, 500);
  s().redo();
  assert.equal(s().blocks[0].width, 600);
  s().addPage('Second');
  s().undo();
  assert.equal(s().activePageId, 'a');
  s().redo();
  assert.equal(s().pages.length, 2);
  s().loadProject({ blocks: [] }, 'test-b');
  assert.equal(s().canUndo, false, 'new project isolates history');
  s().loadProject({}, 'test-a');
  assert.equal(s().pages.length, 2, 'project session restored');
  s().undo();
  assert.equal(s().pages.length, 1);
  s().duplicateBlock(id);
  assert.equal(s().canRedo, false, 'branch clears redo');
  s().setSelection(s().blocks.map(b => b.id));
  const positions = s().blocks.map(b => b.x);
  s().moveSelection(10, 10);
  assert.deepEqual(s().blocks.map(b => b.x), positions.map(x => x + 10));
  s().removeSelection();
  assert.equal(s().blocks.length, 0);
  s().undo();
  assert.equal(s().blocks.length, 2, 'group delete is one command');
  s().duplicateSelection();
  assert.equal(s().blocks.length, 4);
  s().undo();
  assert.equal(s().blocks.length, 2, 'group duplicate is one command');
  for (const [label, command] of [
    ['move', () => s().moveBlockBy(id, 17, 8)],
    ['resize', () => s().resizeBlock(id, 777)],
    ['property', () => s().updateBlock(id, { text: 'history test' })],
    ['design studio', () => s().setBlockAppearance(id, { radius: 25, padding: 18 })],
    ['layout', () => s().updatePage({ layout: 'grid2' })],
    ['duplicate', () => s().duplicateBlock(id)],
    ['delete', () => s().removeBlock(id)],
    ['page add', () => s().addPage('New')],
    ['page duplicate', () => s().duplicatePage(s().activePageId)],
  ]) {
    const before = JSON.stringify(s().pages);
    command();
    const after = JSON.stringify(s().pages);
    assert.notEqual(after, before, label + ' changes data');
    s().undo();
    assert.equal(JSON.stringify(s().pages), before, label + ' restores exact data');
    s().redo();
    assert.equal(JSON.stringify(s().pages), after, label + ' redoes exact data');
    s().undo();
  }
  s().addPage('Second');
  const secondId = s().activePageId;
  for (const command of [() => s().movePage(secondId, -1), () => s().makeHomePage(secondId), () => s().deletePage(secondId)]) {
    const before = JSON.stringify(s().pages);
    command(); s().undo();
    assert.equal(JSON.stringify(s().pages), before, 'page reorder/home/remove is reversible');
  }
  const { brokenPageLinks } = await server.ssrLoadModule('/src/editor/pageLinks.ts');
  assert.deepEqual(brokenPageLinks({ text: '[Link](page:removed)' }, s().pages), ['removed']);
  console.log('PASS: grouped property/resize history, page context, project isolation, redo branch');
} finally { await server.close(); }
