/** Premade-only art direction. The resolved values travel with project.json;
 * ordinary widget projects never receive these styles. */
export const SITE_FONTS = {
  sans: 'Arial, Helvetica, sans-serif',
  human: '"Trebuchet MS", Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  book: '"Palatino Linotype", "Book Antiqua", Georgia, serif',
  mono: '"Courier New", monospace',
  display: 'Impact, "Arial Narrow", Arial, sans-serif',
  classic: '"Times New Roman", Times, serif',
} as const;
export type ArtStyle = 'swiss'|'press'|'bistro'|'gallery'|'brutal'|'organic'|'terminal'|'boutique'|'poster'|'ledger'|'atelier'|'field';
export type HeroStyle = 'split'|'statement'|'cover'|'masthead'|'poster'|'minimal';
export type NavStyle = 'split'|'center'|'rule'|'stack'|'capsule'|'index';
export type CardStyle = 'rows'|'editorial'|'tiles'|'menu'|'numbered'|'shelf';
export type ArtDirection = {
  id: string; label: string; style: ArtStyle; hero: HeroStyle; nav: NavStyle; cards: CardStyle;
  heading: keyof typeof SITE_FONTS; body: keyof typeof SITE_FONTS;
  size: number; width: number; gap: number; inset: number; radius: number;
  align: 'left'|'center'; uppercase: boolean; motif: string; studies:string[]; sequence: string[];
};
type DirectionRow = [string,ArtStyle,HeroStyle,NavStyle,CardStyle,keyof typeof SITE_FONTS,number,number,number,string];

// Each brand has an explicit, reviewed direction: no index/modulo assignment.
// Shared primitives are intentional; the composition and typography differ.
const DIRECTIONS: DirectionRow[] = [
  ['juniper','bistro','masthead','center','menu','book',76,1060,36,'bread'],
  ['northline','brutal','statement','split','numbered','display',112,1360,18,'type'],
  ['fieldnotes','press','masthead','rule','editorial','serif',82,960,44,'map'],
  ['morrow','boutique','split','center','shelf','human',68,1280,32,'vessels'],
  ['stillwater','organic','minimal','capsule','rows','book',74,1080,48,'botanical'],
  ['atlas','terminal','split','index','numbered','mono',64,1240,22,'blueprint'],
  ['cedar-advisory','swiss','statement','split','rows','sans',90,1200,36,'architecture'],
  ['ledger-lane','ledger','minimal','rule','numbered','serif',66,1040,24,'ledger'],
  ['harbour-legal','press','split','stack','editorial','book',64,1180,40,'architecture'],
  ['brick-and-beam','gallery','cover','split','tiles','sans',84,1400,24,'architecture'],
  ['clearpath-hr','organic','split','capsule','rows','human',72,1120,40,'botanical'],
  ['orbit-operations','terminal','statement','index','numbered','mono',78,1300,20,'dashboard'],
  ['redwood-build','atelier','split','rule','editorial','serif',76,1260,30,'woodwork'],
  ['tidy-tomorrow','boutique','minimal','center','rows','human',62,1000,48,'shelves'],
  ['local-loop','poster','masthead','stack','tiles','sans',80,1220,20,'skyline'],
  ['forma-architecture','swiss','cover','split','editorial','sans',98,1440,16,'floorplan'],
  ['grain-photo','gallery','minimal','rule','tiles','classic',76,1360,18,'contactsheet'],
  ['paper-kite','poster','split','capsule','tiles','display',96,1280,24,'cutpaper'],
  ['soft-grid','swiss','split','split','numbered','human',86,1240,32,'dashboard'],
  ['clay-room','atelier','cover','center','shelf','book',88,1160,52,'vessels'],
  ['letterpress-works','press','statement','rule','editorial','classic',116,1200,28,'letterpress'],
  ['frame-shift','brutal','poster','index','tiles','display',124,1440,12,'frames'],
  ['woven-interiors','boutique','split','stack','editorial','serif',78,1260,46,'textile'],
  ['type-and-space','swiss','statement','rule','numbered','sans',132,1380,14,'type'],
  ['salt-table','bistro','split','center','menu','serif',84,1180,34,'table'],
  ['sunday-pancakes','poster','masthead','capsule','tiles','display',94,1240,22,'breakfast'],
  ['olive-grove','bistro','cover','stack','menu','book',76,1100,42,'olive'],
  ['cacao-corner','boutique','split','center','shelf','classic',72,1140,38,'chocolate'],
  ['harbour-inn','field','cover','split','editorial','serif',88,1360,44,'waves'],
  ['mountain-lodge','field','poster','rule','rows','book',92,1260,46,'mountains'],
  ['copper-roast','terminal','split','index','shelf','mono',62,1180,24,'coffee'],
  ['green-bowl','organic','masthead','capsule','tiles','human',80,1200,36,'table'],
  ['nightjar-dining','atelier','minimal','center','menu','classic',102,980,56,'table'],
  ['fern-folio','press','masthead','stack','editorial','book',74,1120,26,'books'],
  ['linen-kind','atelier','cover','rule','shelf','serif',82,1220,52,'textile'],
  ['little-orbit','poster','split','capsule','tiles','human',86,1280,28,'toys'],
  ['studio-stems','organic','cover','center','shelf','classic',98,1200,44,'flowers'],
  ['trail-supply','field','split','index','numbered','sans',78,1300,22,'backpack'],
  ['form-jewellery','boutique','minimal','center','shelf','classic',106,1080,58,'jewellery'],
  ['desk-edit','ledger','split','rule','rows','mono',64,1240,24,'stationery'],
  ['slow-cycle','swiss','statement','split','editorial','sans',102,1360,32,'bicycle'],
  ['colour-pantry','poster','masthead','split','tiles','display',86,1420,18,'paint'],
  ['bright-path','organic','split','capsule','rows','human',74,1160,32,'books'],
  ['open-language','swiss','masthead','split','tiles','sans',88,1260,30,'letters'],
  ['common-ground-yoga','organic','minimal','center','editorial','book',86,1020,58,'botanical'],
  ['craft-school','atelier','cover','rule','tiles','serif',84,1280,36,'craft'],
  ['code-garden','terminal','split','index','numbered','mono',66,1220,26,'code'],
  ['mindful-study','ledger','minimal','capsule','rows','human',68,1000,42,'notebook'],
  ['language-lab','press','statement','rule','editorial','classic',96,1060,46,'letterpress'],
  ['first-light-fitness','brutal','poster','split','numbered','display',120,1400,20,'track'],
  ['curious-kids','poster','masthead','stack','tiles','human',82,1220,28,'toys'],
  ['gather-design','swiss','statement','index','numbered','sans',118,1440,20,'type'],
  ['willow-wedding','atelier','masthead','center','editorial','classic',108,1000,60,'flowers'],
  ['makers-weekend','press','split','rule','tiles','serif',88,1280,28,'craft'],
  ['night-sky-fest','field','poster','index','tiles','mono',84,1360,32,'stars'],
  ['table-talks','boutique','minimal','center','rows','book',84,980,52,'table'],
  ['future-forum','brutal','statement','split','numbered','display',128,1440,14,'orbit'],
  ['garden-day','organic','cover','stack','editorial','serif',86,1160,48,'garden'],
  ['film-circle','gallery','poster','rule','tiles','sans',104,1380,22,'frames'],
  ['design-retreat','field','split','center','rows','book',78,1120,52,'mountains'],
  ['seed-library','ledger','masthead','rule','rows','serif',70,1060,30,'seeds'],
  ['repair-circle','terminal','split','index','numbered','mono',68,1200,24,'tools'],
  ['reading-together','press','minimal','stack','editorial','book',76,980,40,'books'],
  ['neighbourhood-table','bistro','masthead','center','menu','serif',80,1180,38,'table'],
  ['access-everyday','swiss','minimal','split','rows','sans',76,1140,40,'doorway'],
  ['river-watch','field','cover','rule','editorial','human',88,1280,32,'river'],
  ['open-workbench','brutal','split','index','numbered','mono',82,1320,16,'tools'],
  ['kindred-volunteers','organic','masthead','capsule','tiles','human',78,1180,36,'hands'],
  ['common-map','press','cover','rule','editorial','classic',86,1100,38,'map'],
  ['wayward-paths','field','minimal','index','rows','book',82,1080,46,'map'],
  ['tide-and-trail','field','cover','split','editorial','serif',96,1320,42,'waves'],
  ['wild-canvas','gallery','cover','rule','tiles','sans',92,1440,12,'botanical'],
  ['camp-and-co','ledger','split','stack','numbered','mono',74,1180,28,'tent'],
  ['ridge-routes','brutal','poster','index','rows','display',78,1380,22,'mountains'],
  ['slow-islands','boutique','cover','center','editorial','book',90,1200,50,'islands'],
  ['urban-green','organic','split','capsule','tiles','human',78,1240,34,'skyline'],
  ['beyond-the-bend','swiss','statement','rule','rows','sans',98,1300,28,'bicycle'],
  ['under-stars','field','poster','center','editorial','mono',78,1260,48,'stars'],
  ['signal-stack','terminal','statement','index','numbered','mono',76,1340,18,'code'],
  ['quiet-cloud','swiss','split','capsule','rows','human',84,1200,38,'dashboard'],
  ['pixel-pilot','poster','split','split','tiles','human',92,1280,26,'phone'],
  ['byte-size','terminal','minimal','rule','numbered','mono',62,1120,24,'code'],
  ['northstar-data','ledger','statement','index','rows','sans',86,1300,22,'chart'],
  ['human-interface','gallery','minimal','split','editorial','human',86,1180,48,'wireframe'],
  ['open-manual','ledger','minimal','stack','rows','mono',58,1040,28,'notebook'],
  ['launch-pad','brutal','split','capsule','tiles','display',100,1360,20,'orbit'],
  ['circuit-workshop','terminal','poster','index','numbered','mono',72,1400,16,'circuit'],
  ['margin-notes','press','masthead','rule','editorial','classic',94,1000,36,'letterpress'],
  ['weekend-paper','press','statement','stack','rows','serif',112,1180,24,'newspaper'],
  ['design-diary','gallery','split','rule','editorial','sans',88,1240,42,'architecture'],
  ['small-hours','atelier','minimal','center','editorial','book',92,920,62,'moon'],
  ['food-footnotes','bistro','masthead','rule','menu','serif',78,1080,44,'table'],
  ['city-index','ledger','statement','index','rows','sans',102,1360,18,'skyline'],
  ['working-notes','swiss','minimal','split','numbered','sans',82,1100,32,'notebook'],
  ['garden-pages','press','cover','stack','editorial','book',80,1080,42,'garden'],
  ['object-stories','atelier','split','center','shelf','classic',88,1140,54,'vessels'],
  ['paws-and-paths','organic','split','capsule','tiles','human',80,1160,32,'paw'],
  ['cut-and-kind','boutique','statement','rule','editorial','sans',106,1260,38,'scissors'],
  ['petal-paper','atelier','masthead','center','shelf','classic',100,1040,56,'stationery'],
  ['bench-mark','brutal','split','split','shelf','display',96,1380,24,'chair'],
];
const LABELS:Record<ArtStyle,string>={
  swiss:'Swiss typographic',press:'Independent press',bistro:'Neighbourhood bistro',gallery:'Gallery exhibition',
  brutal:'Bold / brutalist',organic:'Soft organic',terminal:'Technical / terminal',boutique:'Quiet boutique',
  poster:'Playful poster',ledger:'Structured ledger',atelier:'Artisan atelier',field:'Outdoor field guide',
};
// Companion plates and reading order for each brief. A programme or FAQ
// replaces the cards when the content is better read as a schedule or guide.
const BRIEFS:Record<string,[string,string]>={
  juniper:['breakfast chocolate coffee','intro offers plate story'],
  northline:['letterpress paint dashboard','offers story plate'],
  fieldnotes:['skyline coffee notebook','index offers story'],
  morrow:['coffee tray lamp','offers story'],
  stillwater:['waves moon flowers','plate intro offers story'],
  atlas:['map newspaper dashboard','index offers story'],
  'cedar-advisory':['map ledger stationery','offers story'],
  'ledger-lane':['notebook chart books','index questions story'],
  'harbour-legal':['skyline doorway ledger','intro offers story'],
  'brick-and-beam':['skyline chair map','offers index story'],
  'clearpath-hr':['books notebook flowers','story questions index'],
  'orbit-operations':['chart ledger circuit','plate offers story'],
  'redwood-build':['floorplan architecture chair','offers story index'],
  'tidy-tomorrow':['chair books vessels','story offers'],
  'local-loop':['map bicycle architecture','offers index'],
  'forma-architecture':['architecture chair skyline','index offers'],
  'grain-photo':['camera mountains skyline','index story'],
  'paper-kite':['letters paint stationery','offers story'],
  'soft-grid':['phone type code','offers index'],
  'clay-room':['coffee tray flowers','intro offers story'],
  'letterpress-works':['books stationery type','plate index offers'],
  'frame-shift':['contactsheet skyline moon','offers story'],
  'woven-interiors':['chair floorplan lamp','story offers'],
  'type-and-space':['letters stationery books','index offers plate'],
  'salt-table':['olive bread coffee','offers story'],
  'sunday-pancakes':['coffee bread chocolate','plate offers'],
  'olive-grove':['bread table botanical','intro offers'],
  'cacao-corner':['coffee stationery vessels','offers index story'],
  'harbour-inn':['architecture breakfast map','intro offers story'],
  'mountain-lodge':['architecture tent map','index offers'],
  'copper-roast':['seeds vessels breakfast','story offers'],
  'green-bowl':['olive seeds botanical','intro offers story'],
  'nightjar-dining':['olive vessels moon','offers plate story'],
  'fern-folio':['newspaper coffee stationery','index offers story'],
  'linen-kind':['chair vessels botanical','offers story'],
  'little-orbit':['orbit letters books','intro offers'],
  'studio-stems':['botanical seeds vessels','offers index'],
  'trail-supply':['tent mountains map','offers story'],
  'form-jewellery':['moon orbit flowers','plate offers story'],
  'desk-edit':['notebook lamp tray','offers index'],
  'slow-cycle':['skyline map mountains','plate offers'],
  'colour-pantry':['cutpaper textile letters','intro offers'],
  'bright-path':['letters notebook stationery','intro questions story'],
  'open-language':['books skyline map','offers index story'],
  'common-ground-yoga':['moon waves mountains','programme story plate'],
  'craft-school':['scissors textile vessels','intro programme index'],
  'code-garden':['phone circuit dashboard','index story'],
  'mindful-study':['books ledger lamp','questions plate story'],
  'language-lab':['letters books newspaper','index offers'],
  'first-light-fitness':['mountains bicycle chart','programme index'],
  'curious-kids':['cutpaper letters orbit','offers story plate'],
  'gather-design':['letters architecture dashboard','index programme plate'],
  'willow-wedding':['stationery table moon','plate programme story'],
  'makers-weekend':['textile vessels stationery','programme index story'],
  'night-sky-fest':['moon tent mountains','offers index'],
  'table-talks':['coffee notebook lamp','programme plate'],
  'future-forum':['skyline circuit chart','plate programme index'],
  'garden-day':['seeds flowers vessels','programme story'],
  'film-circle':['contactsheet moon skyline','index offers story'],
  'design-retreat':['map books botanical','story programme'],
  'seed-library':['botanical flowers books','index offers'],
  'repair-circle':['bicycle chair circuit','questions story index'],
  'reading-together':['newspaper notebook coffee','offers story plate'],
  'neighbourhood-table':['bread botanical coffee','plate intro offers'],
  'access-everyday':['architecture map phone','index questions'],
  'river-watch':['map botanical islands','story offers index'],
  'open-workbench':['woodwork circuit chair','intro programme story index'],
  'kindred-volunteers':['skyline botanical map','offers story'],
  'common-map':['skyline architecture bicycle','offers story'],
  'wayward-paths':['mountains river tent','index offers plate'],
  'tide-and-trail':['islands mountains map','offers story'],
  'wild-canvas':['mountains river camera','story index'],
  'camp-and-co':['map backpack mountains','questions index'],
  'ridge-routes':['map tent river','index story'],
  'slow-islands':['waves architecture table','story offers'],
  'urban-green':['botanical seeds flowers','intro offers story'],
  'beyond-the-bend':['map skyline mountains','offers plate'],
  'under-stars':['tent moon mountains','index offers'],
  'signal-stack':['phone dashboard circuit','offers story'],
  'quiet-cloud':['chart circuit phone','index story'],
  'pixel-pilot':['wireframe code chart','offers index'],
  'byte-size':['dashboard notebook circuit','index questions'],
  'northstar-data':['ledger dashboard notebook','plate offers index'],
  'human-interface':['phone notebook code','intro offers'],
  'open-manual':['books ledger code','index story'],
  'launch-pad':['dashboard phone chart','offers story index'],
  'circuit-workshop':['code tools phone','index programme'],
  'margin-notes':['books notebook coffee','intro offers plate'],
  'weekend-paper':['skyline table bicycle','index offers story'],
  'design-diary':['floorplan chair type','offers index'],
  'small-hours':['lamp coffee books','story offers'],
  'food-footnotes':['bread olive coffee','index offers plate'],
  'city-index':['architecture bicycle map','index offers'],
  'working-notes':['ledger chart stationery','offers story'],
  'garden-pages':['seeds flowers botanical','intro offers'],
  'object-stories':['chair lamp jewellery','offers story index'],
  'paws-and-paths':['map botanical skyline','offers story'],
  'cut-and-kind':['chair jewellery flowers','plate offers story'],
  'petal-paper':['flowers letters textile','offers story'],
  'bench-mark':['woodwork tray lamp','intro offers story'],
};
export const SITE_DIRECTIONS:Record<string,ArtDirection>=Object.fromEntries(DIRECTIONS.map(([id,style,hero,nav,cards,heading,size,width,gap,motif])=>[id,{
  id,label:LABELS[style],style,hero,nav,cards,heading,body:style==='press'||style==='atelier'?'serif':style==='terminal'?'mono':style==='organic'?'human':'sans',
  size,width,gap,inset:style==='brutal'?24:style==='gallery'?40:style==='press'?36:32,
  radius:style==='organic'?30:style==='bistro'?16:style==='poster'?12:0,
  align:nav==='center'?'center':'left',uppercase:style==='brutal'||style==='terminal',
  motif,studies:BRIEFS[id][0].split(' '),sequence:BRIEFS[id][1].split(' '),
}]));

export function normalizeDirection(input: unknown): ArtDirection | undefined {
  if(!input||typeof input!=='object')return;
  const value=input as ArtDirection,base=Object.hasOwn(SITE_DIRECTIONS,value.id)?SITE_DIRECTIONS[value.id]:undefined;
  if(!base)return;
  // Saved direction is plain data; use only validated primitives in generated CSS.
  const number=(n:unknown,min:number,max:number,fallback:number)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
  return {...base,...value,id:base.id,style:Object.hasOwn(LABELS,value.style)?value.style:base.style,
    heading:Object.hasOwn(SITE_FONTS,value.heading)?value.heading:base.heading,body:Object.hasOwn(SITE_FONTS,value.body)?value.body:base.body,
    nav:['split','center','rule','stack','capsule','index'].includes(value.nav)?value.nav:base.nav,
    cards:['rows','editorial','tiles','menu','numbered','shelf'].includes(value.cards)?value.cards:base.cards,
    hero:['split','statement','cover','masthead','poster','minimal'].includes(value.hero)?value.hero:base.hero,
    size:number(value.size,40,140,base.size),width:number(value.width,800,1600,base.width),
    gap:number(value.gap,12,72,base.gap),inset:number(value.inset,16,80,base.inset),radius:number(value.radius,0,40,base.radius),
    align:value.align==='center'?'center':'left',uppercase:value.uppercase===true,
  };
}
export function artAttributes(input?: ArtDirection) {
  const art=normalizeDirection(input);
  return art?{'data-art-style':art.style,'data-art-nav':art.nav,'data-art-cards':art.cards,'data-art-hero':art.hero}: {};
}
export function siteArtCss(input?: ArtDirection) {
  const a=normalizeDirection(input);
  if(!a)return '';
  return `.sc-site-design{--art-display:${a.size}px;--art-width:${a.width}px;--art-gap:${a.gap}px;--art-inset:${a.inset}px;--art-radius:${a.radius}px;--art-heading:${SITE_FONTS[a.heading]};--art-body:${SITE_FONTS[a.body]};--art-align:${a.align};--art-case:${a.uppercase?'uppercase':'none'};}\n`+ART_RULES;
}

// All selectors are opt-in. CSS variables drive personality while content,
// links, skins and export stay in the canonical widget renderer.
const ART_RULES=`
.sc-site-design[data-art-style="press"] .ix-land{filter:sepia(.85)}
.sc-site-design[data-art-style="gallery"] .ix{background:transparent!important;border:0;padding:0}
.sc-site-design[data-art-style="gallery"] .ix-wall summary{list-style:none;padding:10px 0}
.sc-site-design[data-art-style="gallery"] .ix-wall summary:after{content:" +";float:right}
.sc-site-design[data-art-style="gallery"] .ix-wall details[open] summary:after{content:" −"}
.sc-site-design[data-art-style="gallery"] .ix-wall summary img{border-radius:0}
.sc-site-design[data-art-nav="rule"][data-art-hero="minimal"] .ix-wall{grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr))}
.sc-site-design[data-art-style="ledger"] .ix{border-radius:0;border-inline:none}
.sc-site-design[data-art-style="swiss"] .ix{border:0;border-radius:32px}
.sc-site-design[data-art-style="terminal"] .ix-step summary{font-family:monospace}
.sc-site-design[data-art-style="brutal"] .ix{border-radius:0}
.sc-site-design.sb-page{padding:0!important}
.sc-site-design .sb-canvas{max-width:var(--art-width)!important;padding:var(--art-inset)!important;gap:var(--art-gap)!important;counter-reset:offer}
.sc-site-design .sc-widget-root{font-family:var(--art-body)!important;color:var(--sc-text);overflow-wrap:anywhere}
.sc-site-design .site-widget-content.sb-placed,.sc-site-design .sb-canvas>.sb-placed{padding:0!important}
.sc-site-design .widget-skin{padding:0;box-shadow:none;border-radius:0}
.sc-site-design :is(h1,h2,h3,.sb-card-title,.sb-split-title,.sb-callout-title){font-family:var(--art-heading)!important}
.sc-site-design :is(.sb-hero,.sb-split,.sb-card,.sb-callout,.sb-faq-item){box-shadow:none;border-radius:var(--art-radius)}
.sc-site-design [data-site-role="hero"] :is(h1,h2,.sb-hero-title,.sb-split-title){font-size:clamp(38px,calc(var(--art-display)*.9),140px)!important;line-height:1.04!important;letter-spacing:-.045em;text-transform:var(--art-case);text-wrap:balance;font-weight:600}
.sc-site-design [data-site-role="hero"] .sb-hero{padding:clamp(24px,5vw,76px);text-align:var(--art-align)!important;background:transparent!important}
.sc-site-design [data-site-role="hero"] .sb-hero-sub{max-width:52ch;margin:24px 0;font-size:clamp(17px,2vw,22px);line-height:1.65}
.sc-site-design [data-site-role="hero"] .sb-split{padding:0;background:transparent!important;gap:clamp(24px,5vw,72px);align-items:center}
.sc-site-design [data-site-role="hero"] .sb-split-text{flex:1.15;min-width:0}
.sc-site-design [data-site-role="hero"] .sb-split-media{flex:.85;min-width:0;background:transparent;border-radius:var(--art-radius)}
.sc-site-design [data-site-role="hero"] .sb-split-img{aspect-ratio:4/5;object-fit:contain;min-height:0;max-height:620px}
.sc-site-design [data-site-role="hero"] .sb-split-title{font-size:min(var(--art-display),5vw)!important}
.sc-site-design [data-site-role="hero-copy"]{max-width:65ch}
.sc-site-design [data-site-role="eyebrow"] .sb-text{text-transform:uppercase;letter-spacing:.18em;font:600 11px/1.5 var(--art-body)!important}
.sc-site-design [data-site-role="cover"] img{width:100%;max-height:500px;object-fit:contain;display:block;border-radius:var(--art-radius)}
.sc-site-design [data-site-role="offers-heading"] :is(h2,h3){font-size:clamp(26px,4vw,48px)!important;letter-spacing:-.03em}
.sc-site-design [data-site-role="offer"]{counter-increment:offer}
.sc-site-design [data-site-role="offer"] .sb-card{background:transparent!important;border:0;overflow:visible}
.sc-site-design [data-site-role="offer"] .sb-card-image{height:auto;max-height:420px;aspect-ratio:4/3;object-fit:cover;border-radius:var(--art-radius)}
.sc-site-design [data-site-role="offer"] .sb-card-body{padding:24px 0}
.sc-site-design [data-site-role="offer"] .sb-card-title{font-size:clamp(24px,3vw,34px);line-height:1.18;font-weight:600;letter-spacing:-.025em}
.sc-site-design [data-site-role="offer"] .sb-card-text{font-size:16px;line-height:1.75;max-width:58ch}
.sc-site-design :is(.sb-card-button,.sb-button,.sb-hero-btn,.sb-cta-btn,.rich-button){border-radius:var(--art-radius)!important;padding:12px 20px;font:600 13px/1.5 var(--art-body);text-decoration:none}
.sc-site-design [data-site-role="header"] .sb-nav{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end!important;padding:18px 0;background:transparent!important;border:0;border-radius:0;gap:12px 24px}
.sc-site-design .sb-brand{margin-right:auto;max-width:100%;font:600 clamp(18px,2.4vw,28px)/1.2 var(--art-heading);letter-spacing:-.04em;text-decoration:none;color:var(--sc-text)!important}
.sc-site-design .sb-brand small{display:block;font:400 10px/1.8 var(--art-body);letter-spacing:.13em;text-transform:uppercase}
.sc-site-design [data-site-role="header"] .sb-nav-link{font:500 12px/1.5 var(--art-body);padding:4px 0;text-decoration:none;border:0}
.sc-site-design [data-site-role="header"] .sb-nav-link:hover{text-decoration:underline;text-underline-offset:6px}
.sc-site-design [data-site-role="story"] .sb-callout{padding:clamp(24px,5vw,64px);border:0;border-top:1px solid currentColor;background:transparent!important}
.sc-site-design [data-site-role="story"] .sb-callout-icon{display:none}
.sc-site-design [data-site-role="story"] .sb-callout-title{font-size:12px;text-transform:uppercase;letter-spacing:.15em}
.sc-site-design [data-site-role="story"] .sb-callout-text{font:400 clamp(22px,3vw,36px)/1.45 var(--art-heading);max-width:42ch}
.sc-site-design [data-site-role="footer"] .sb-footer{border-radius:0;background:transparent!important;padding:28px 0;border-top:1px solid currentColor;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
.sc-site-design [data-site-role="footer"] .sb-footer-text{font-size:12px}
.sc-site-design [data-site-role="detail-copy"] .sb-text{max-width:70ch;font-size:18px!important;line-height:1.85}
.sc-site-design[data-art-nav="center"] [data-site-role="header"] .sb-nav{justify-content:center!important}
.sc-site-design[data-art-nav="center"] .sb-brand{flex-basis:100%;text-align:center;margin:0 0 12px;font-size:32px}
.sc-site-design[data-art-nav="rule"] [data-site-role="header"] .sb-nav{border-top:3px solid currentColor;border-bottom:1px solid currentColor}
.sc-site-design[data-art-nav="stack"] .sb-brand{flex-basis:100%;font-size:clamp(32px,5vw,60px)}
.sc-site-design[data-art-nav="stack"] [data-site-role="header"] .sb-nav{justify-content:flex-start!important;gap:12px 30px}
.sc-site-design[data-art-nav="capsule"] [data-site-role="header"] .sb-nav{padding:14px 24px;background:var(--sc-surface)!important;border-radius:40px}
.sc-site-design[data-art-nav="index"] [data-site-role="header"] .sb-nav{border-bottom:1px dashed currentColor;counter-reset:nav;gap:12px 20px}
.sc-site-design[data-art-nav="index"] .sb-nav-link{counter-increment:nav;font-family:monospace}
.sc-site-design[data-art-nav="index"] .sb-nav-link::before{content:"0" counter(nav) " / ";opacity:.65;font-size:9px}
.sc-site-design[data-art-cards="rows"] [data-site-role="offer"] .sb-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:32px;border-top:1px solid currentColor;padding-top:24px}
.sc-site-design[data-art-cards="rows"] [data-site-role="offer"] .sb-card-body{padding:0}
.sc-site-design[data-art-cards="rows"] [data-site-role="offer"] .sb-card-image{aspect-ratio:1/1}
.sc-site-design[data-art-cards="menu"] [data-site-role="offer"] .sb-card{border-top:1px solid currentColor;padding:26px 0}
.sc-site-design[data-art-cards="menu"] [data-site-role="offer"] :is(.sb-card-image,.sb-card-image-placeholder),.sc-site-design[data-art-cards="numbered"] [data-site-role="offer"] :is(.sb-card-image,.sb-card-image-placeholder){display:none}
.sc-site-design[data-art-cards="menu"] [data-site-role="offer"] .sb-card-body{padding:0}
.sc-site-design[data-art-cards="menu"] [data-site-role="offer"] .sb-card-title{font-style:italic}
.sc-site-design[data-art-cards="numbered"] [data-site-role="offer"] .sb-card{border-top:2px solid currentColor;padding-top:20px}
.sc-site-design[data-art-cards="numbered"] [data-site-role="offer"] .sb-card-title::before{content:"0" counter(offer);display:block;font:400 11px/1.5 monospace;letter-spacing:0;margin-bottom:32px}
.sc-site-design[data-art-cards="shelf"] [data-site-role="offer"] .sb-card-image{aspect-ratio:3/4;max-height:520px;object-fit:cover}
.sc-site-design[data-art-cards="shelf"] [data-site-role="offer"] .sb-card-title{font-size:22px}
.sc-site-design[data-art-cards="editorial"] [data-site-role="offer"] .sb-card-body{border-bottom:1px solid currentColor;padding:24px 0 32px}
.sc-site-design[data-art-cards="editorial"] [data-site-role="offer"] .sb-card-title{font-size:clamp(28px,3vw,42px)}
.sc-site-design[data-art-cards="tiles"] [data-site-role="offer"] .sb-card-body{padding:24px;background:var(--sc-surface);border-radius:0 0 var(--art-radius) var(--art-radius)}
.sc-site-design[data-art-style="press"] [data-site-role="hero"] :is(h1,h2){font-weight:400!important;letter-spacing:-.055em;font-style:italic}
.sc-site-design[data-art-style="press"] [data-site-role="header"]{border-bottom:4px double currentColor}
.sc-site-design[data-art-style="bistro"] [data-site-role="hero"] .sb-hero{border:1px solid currentColor;border-radius:160px 160px 16px 16px;padding-top:64px}
.sc-site-design[data-art-style="bistro"] .sb-brand{font-style:italic}
.sc-site-design[data-art-style="gallery"] .sb-canvas{row-gap:calc(var(--art-gap)*1.5)!important}
.sc-site-design[data-art-style="gallery"] [data-site-role="hero"] :is(h1,h2){font-weight:400!important}
.sc-site-design[data-art-style="gallery"] [data-site-role="cover"] img{max-height:580px;aspect-ratio:16/7}
.sc-site-design[data-art-style="brutal"] :is(.sb-hero,.sb-card,.sb-split){border-radius:0!important}
.sc-site-design[data-art-style="brutal"] [data-site-role="header"]{border-bottom:4px solid currentColor}
.sc-site-design[data-art-style="brutal"] [data-site-role="hero"] :is(h1,h2){font-weight:900!important;line-height:.96!important;letter-spacing:-.04em}
.sc-site-design[data-art-style="brutal"] :is(.sb-card-button,.sb-button,.sb-hero-btn){border:2px solid currentColor;box-shadow:4px 4px 0 var(--sc-text)}
.sc-site-design[data-art-style="organic"] [data-site-role="hero"] .sb-split-img{border-radius:48% 48% 12px 12px;aspect-ratio:1/1}
.sc-site-design[data-art-style="organic"] [data-site-role="offer"] .sb-card-image{border-radius:40% 40% 12px 12px}
.sc-site-design[data-art-style="organic"] [data-site-role="hero"] :is(h1,h2){font-weight:400!important;letter-spacing:-.035em}
.sc-site-design[data-art-style="terminal"] [data-site-role="hero"]{border-bottom:1px dashed currentColor;padding-bottom:24px}
.sc-site-design[data-art-style="terminal"] :is(.sb-button,.sb-card-button,.sb-hero-btn){text-transform:uppercase;font-family:monospace}
.sc-site-design[data-art-style="boutique"] [data-site-role="hero"] :is(h1,h2){font-weight:400!important;letter-spacing:-.035em}
.sc-site-design[data-art-style="boutique"] [data-site-role="header"] .sb-nav-link{text-transform:uppercase;font-size:10px;letter-spacing:.14em}
.sc-site-design[data-art-style="poster"] [data-site-role="hero"]{background:var(--sc-surface);padding:clamp(20px,4vw,48px);border:2px solid currentColor;border-radius:var(--art-radius)}
.sc-site-design[data-art-style="poster"] [data-site-role="offer"] .sb-card{border:2px solid currentColor}
.sc-site-design[data-art-style="ledger"] [data-site-role="offers-heading"]{border-bottom:1px solid currentColor;padding-bottom:16px}
.sc-site-design[data-art-style="ledger"] [data-site-role="offer"] .sb-card-title{text-transform:uppercase;font-size:20px;letter-spacing:.025em}
.sc-site-design[data-art-style="atelier"] [data-site-role="hero"] :is(h1,h2){font-style:italic;font-weight:400!important}
.sc-site-design[data-art-style="atelier"] [data-site-role="offer"] .sb-card-image{border-radius:50% 50% 0 0}
.sc-site-design[data-art-style="field"] [data-site-role="eyebrow"] .sb-text{font-family:monospace!important}
.sc-site-design[data-art-style="field"] [data-site-role="header"]{border-bottom:1px solid currentColor}
.sc-site-design[data-art-style="field"] [data-site-role="cover"] img{aspect-ratio:16/7;max-height:440px}
.sc-site-design[data-art-nav="center"] .sb-hero-sub{margin-inline:auto}
.sc-site-design[data-art-nav="center"] [data-site-role="hero-copy"]{margin-inline:auto}
.sc-site-design[data-art-nav="center"] :is(.sb-heading,.sb-button-row),.sc-site-design[data-art-nav="center"] :is([data-site-role="hero-copy"],[data-site-role="eyebrow"]) .sb-text{text-align:center!important;justify-content:center!important}
.sc-site-design[data-art-cards="menu"] .sb-card-body{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center}
.sc-site-design[data-art-cards="menu"] .sb-card-text{grid-column:1}
.sc-site-design[data-art-cards="menu"] .sb-card-button{grid-column:2;grid-row:1/3}
.sc-site-design[data-art-style="ledger"] .sb-faq-item{border-radius:0;border-bottom:1px solid currentColor}
.sc-site-design[data-art-style="terminal"] .sb-canvas{background-image:linear-gradient(to right,color-mix(in srgb,var(--sc-text) 5%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in srgb,var(--sc-text) 5%,transparent) 1px,transparent 1px)!important;background-size:32px 32px!important}
.sc-site-design [data-site-role="offer"] .sb-card-image{object-fit:contain!important}
.sc-site-design[data-art-hero="poster"] [data-site-role="hero"]{border-top:6px solid currentColor;border-bottom:6px solid currentColor;padding-block:32px}
.sc-site-design[data-art-hero="minimal"] [data-site-role="hero"]{padding-block:clamp(24px,6vw,80px)}
.sc-site-design[data-art-hero="statement"] [data-site-role="hero"]{padding-block:clamp(16px,4vw,56px)}
@media(max-width:700px){
 .sc-site-design[data-art-cards="menu"] .sb-card-body{display:block}
 .sc-site-design .sb-canvas{padding:20px!important;gap:28px!important}
 .sc-site-design [data-site-role="header"] .sb-nav{gap:12px 18px}
 .sc-site-design .sb-brand{flex-basis:100%;margin-bottom:8px}
 .sc-site-design [data-site-role="hero"] :is(h1,h2,.sb-hero-title,.sb-split-title){font-size:clamp(36px,10vw,62px)!important;overflow-wrap:anywhere}
 .sc-site-design [data-site-role="hero"] .sb-split{display:flex;flex-direction:column;align-items:stretch}
 .sc-site-design [data-site-role="hero"] .sb-split-media{width:100%}
 .sc-site-design [data-site-role="hero"] .sb-split-img{max-height:360px;aspect-ratio:4/3}
 .sc-site-design [data-site-role="offer"] .sb-card{min-width:0}
 .sc-site-design[data-art-cards="rows"] [data-site-role="offer"] .sb-card{grid-template-columns:1fr;gap:18px}
 .sc-site-design [data-site-role="cover"] img{max-height:300px}
}
`;
