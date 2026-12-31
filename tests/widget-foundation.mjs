import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const output = '/tmp/opencode/sitecraft-widget-foundation';
const server = await createServer();
try {
  const { WIDGETS, defaultProps } = await server.ssrLoadModule('/src/editor/blockRegistry.ts');
  const { WIDGET_DESIGNS } = await server.ssrLoadModule('/src/editor/widgetFoundation.ts');
  const { renderDesignedWidget } = await server.ssrLoadModule('/src/editor/designedWidgets.ts');
  const { serializeSite } = await server.ssrLoadModule('/src/editor/serialize.ts');
  const { previewDocuments } = await server.ssrLoadModule('/src/editor/previewDocument.ts');
  await mkdir(output,{recursive:true});
  const make = (type,i=0) => ({id:type,type,x:24,y:i*500,width:700,props:defaultProps(type)});
  const blocks = WIDGETS.map(w=>make(w.type));
  assert.equal(new Set(blocks.map(b=>b.type)).size,blocks.length,'Unique palette types');
  const pages = [{id:'home',name:'Foundation',page:{layout:'stack'},blocks}];
  const all=serializeSite(pages);
  assert.equal((all.pages[0].html.match(/class="sb-placed sc-widget-root/g)||[]).length,blocks.length,'Every widget inherits foundation');
  assert.ok(all.css.includes('--sw-font:') && all.css.includes('.sw-beforeafter-overlay'));
  assert.ok(!/var\(--ui-/.test(all.css),'No dependency on editor UI tokens');
  await writeFile(output+'/all.html',all.pages[0].html);
  await writeFile(output+'/widget-count.json',JSON.stringify(blocks.length));
  await writeFile(output+'/styles.css',all.css);
  const clone=defaultProps('gallery');clone.images[0].src='changed';
  assert.notEqual(defaultProps('gallery').images[0].src,'changed','Defaults are independently cloned');
  const state = {...make('productCard'),props:{...defaultProps('productCard'),title:'<img src=x onerror=alert(1)>',text:'</section><script>alert(1)</script>',buttonUrl:'javascript:alert(1)'}};
  const escaped=renderDesignedWidget(state,true);
  assert.ok(!escaped.includes('<script>') && !escaped.includes('href="javascript:'),'Escape content and sanitize links');
  const custom=make('cardGrid');
  custom.props={title:'Keep my title',bgColor:'#123456',textColor:'#ffffff',items:[{title:'Zero is data',value:0}]};
  const customHtml=renderDesignedWidget(custom,true);
  assert.ok(customHtml.includes('Keep my title') && customHtml.includes('--sw-paper:#123456') && customHtml.includes('<p>0</p>'),'Saved custom content, colors and zero values are retained');
  const examples = [
    ['commerce',['productCard','bundleOffer','productPrice','cartSummary','variantSelector','quantitySelector']],
    ['editorial',['featuredPost','pullQuote','codeWithCopy','articleSummary','authorProfile','blogPostList']],
    ['information',['specSheet','comparisonMatrix','eventSchedule','roadmap','ticketPricing','glossary']],
    ['interaction',['leadCaptureForm','quoteRequestForm','beforeAfterSlider','agendaDayTabs','pollBlock','qrCodeBlock']],
    ['classic',['card','teamMember','profileCard','authorBox','eventCard','priceMenu']],
  ];
  for(const [name,types] of examples) {
    const sample=[{id:'home',name,page:{layout:'grid3',layoutGap:24,layoutPadding:24},blocks:types.map(make)}];
    const result=serializeSite(sample);
    // Contact sheets show the exact exported markup, only constrain its height for review.
    const html=result.pages[0].html.replace('</head>','<style>.sb-placed{max-height:490px;overflow:auto;align-self:start}.sb-placed:before{content:attr(data-widget);display:block;font:11px monospace;color:#596c62;margin-bottom:8px}.sb-page{min-width:0}</style></head>');
    await writeFile(`${output}/${name}.html`,html);
  }
  const interactiveTypes=['quantitySelector','variantSelector','beforeAfterSlider','agendaDayTabs','leadCaptureForm','pollBlock','codeWithCopy','contactFormAdvanced','dataTableAdvanced'];
  const interactive=[{id:'home',name:'Interactive',page:{layout:'stack'},blocks:interactiveTypes.map(make)}];
  await writeFile(output+'/project.json',JSON.stringify({pages:interactive,activePageId:'home'}));
  const result=serializeSite(interactive);
  await writeFile(output+'/interactive.html',result.pages[0].html);
  const preview=previewDocuments(interactive);
  await writeFile(output+'/preview.html',preview[0].html);
  // Structural identity is stable regardless of content labels and editor theme.
  for(const type of Object.keys(WIDGET_DESIGNS)) assert.ok(renderDesignedWidget(make(type),true).includes(`sw-type-${type}`),type);
  console.log(`PASS: ${WIDGETS.length} palette widgets inherit the shared foundation; ${Object.keys(WIDGET_DESIGNS).length} catalog designs use canonical markup; defaults clone safely; content is escaped`);
  const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
  const code=await new Promise(resolve=>{
    const child=spawn(require('electron'),['tests/widget-foundation-browser.cjs',output],{env,stdio:'inherit'});
    child.on('error',()=>resolve(1));child.on('exit',resolve);
  });
  if(code!==0) process.exitCode=1;
} finally {await server.close();}
