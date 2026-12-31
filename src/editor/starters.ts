import { nanoid } from 'nanoid';
import { defaultProps } from './blockRegistry';
import { defaultMeta } from './projectMeta';
import { darkTokens, lightTokens, type Tokens } from './designTokens';
import type { AnyBlock, BlockType } from '../types/blocks';
import { defaultPageSettings } from '../store/editorStore';
import { widgetArtwork } from './widgetFoundation';

export type ThemePreset = { name: string; description: string; mode?: 'light' | 'dark'; category?: string; tokens: Tokens };
function preset(name: string, category: string, description: string, tokens: Partial<Tokens>, mode: 'light' | 'dark' = 'light'): ThemePreset {
  return { name, category, description, mode, tokens: { ...(mode === 'dark' ? darkTokens : lightTokens), ...tokens } };
}
export const THEMES: ThemePreset[] = [
  { name: 'Studio', description: 'Indigo, cool neutrals, crisp system type', tokens: { ...lightTokens } },
  { name: 'Editorial', description: 'Warm paper, ink and classic serif headings', tokens: { ...lightTokens, primary: '#9a3412', secondary: '#57534e', background: '#faf7f0', surface: '#f5f0e5', text: '#292524', headingFont: 'Georgia, serif', radius: 4, shadow: 'none' } },
  { name: 'Botanical', description: 'Forest greens, generous space, soft shapes', tokens: { ...lightTokens, primary: '#166534', secondary: '#a16207', background: '#f7fee7', surface: '#ecfccb', text: '#1a2e05', radius: 24, spacing: 28 } },
  { name: 'Coastal', description: 'Ocean blue with airy surfaces', tokens: { ...lightTokens, primary: '#0369a1', secondary: '#0f766e', background: '#f0f9ff', surface: '#e0f2fe', text: '#0c4a6e', radius: 18 } },
  { name: 'Noir', mode: 'dark', description: 'High-contrast dark surfaces and violet accents', tokens: { ...darkTokens, primary: '#c4b5fd', secondary: '#f0abfc', radius: 8 } },
  { name: 'Terracotta', description: 'Earthy warmth for food and hospitality', tokens: { ...lightTokens, primary: '#b45309', secondary: '#3f6212', background: '#fffbeb', surface: '#fef3c7', text: '#451a03', headingFont: 'Georgia, serif', radius: 16 } },
  { name: 'Rosewater', description: 'Soft blush, berry accents and graceful serif headings', tokens: { ...lightTokens, primary: '#9d174d', secondary: '#7c3aed', background: '#fff7fa', surface: '#fce7f3', text: '#500724', headingFont: 'Georgia, serif', radius: 20, spacing: 24, shadow: '0 10px 28px #83184314', maxWidth: 1120 } },
  { name: 'Citrus', description: 'Fresh ivory, orange accents and energetic clean typography', tokens: { ...lightTokens, primary: '#c2410c', secondary: '#4d7c0f', background: '#fffef5', surface: '#fef9c3', text: '#422006', radius: 12, spacing: 24, shadow: '0 6px 20px #854d0e18', maxWidth: 1240 } },
  { name: 'Lavender', description: 'Muted lilac, plum ink and rounded studio surfaces', tokens: { ...lightTokens, primary: '#6d28d9', secondary: '#be185d', background: '#faf5ff', surface: '#f3e8ff', text: '#3b0764', radius: 24, spacing: 24, shadow: '0 12px 32px #6b21a818', maxWidth: 1160 } },
  { name: 'Sandstone', description: 'Quiet beige, olive accents and editorial typography', tokens: { ...lightTokens, primary: '#713f12', secondary: '#4d7c0f', background: '#faf8f3', surface: '#eee8dd', text: '#292524', font: 'Georgia, serif', headingFont: 'Georgia, serif', radius: 6, spacing: 28, shadow: '0 4px 16px #44403c10', maxWidth: 1080 } },
  { name: 'Nordic', description: 'Cool grey, restrained blue and spacious minimalism', tokens: { ...lightTokens, primary: '#1e40af', secondary: '#0f766e', background: '#f8fafc', surface: '#e8eef4', text: '#172554', radius: 4, spacing: 32, shadow: 'none', maxWidth: 1280 } },
  { name: 'Blueprint', description: 'Technical blue, square corners and monospace headings', tokens: { ...lightTokens, primary: '#1d4ed8', secondary: '#0369a1', background: '#eff6ff', surface: '#dbeafe', text: '#172554', headingFont: '"Courier New", monospace', radius: 0, spacing: 20, shadow: '3px 3px 0 #1d4ed833', maxWidth: 1280 } },
  { name: 'Midnight', mode: 'dark', description: 'Deep navy, icy blue accents and generous spacing', tokens: { ...darkTokens, primary: '#7dd3fc', secondary: '#a5b4fc', background: '#081426', surface: '#14243b', text: '#e0f2fe', radius: 16, spacing: 24, shadow: '0 12px 32px #00000055', maxWidth: 1240 } },
  { name: 'Ember', mode: 'dark', description: 'Charcoal with copper-orange highlights and warm text', tokens: { ...darkTokens, primary: '#fdba74', secondary: '#fda4af', background: '#1c1412', surface: '#30201b', text: '#fff7ed', headingFont: 'Georgia, serif', radius: 10, spacing: 24, shadow: '0 8px 26px #00000066', maxWidth: 1160 } },
  { name: 'Aurora', mode: 'dark', description: 'Indigo night, mint accents and softly rounded panels', tokens: { ...darkTokens, primary: '#5eead4', secondary: '#c4b5fd', background: '#11112b', surface: '#22213f', text: '#f0fdfa', radius: 24, spacing: 28, shadow: '0 0 28px #5eead418', maxWidth: 1200 } },
  { name: 'Graphite', mode: 'dark', description: 'Neutral black, silver accents and a sharp monochrome finish', tokens: { ...darkTokens, primary: '#e5e7eb', secondary: '#a3a3a3', background: '#121212', surface: '#242424', text: '#fafafa', radius: 4, spacing: 24, shadow: '0 8px 24px #00000066', maxWidth: 1280 } },
  preset('Porcelain','Minimal','White porcelain, cobalt accents and delicate edges',{primary:'#1e40af',secondary:'#64748b',background:'#ffffff',surface:'#f5f7fa',text:'#172033',radius:2,spacing:32,shadow:'none',maxWidth:1120}),
  preset('Museum','Minimal','Gallery white, burgundy details and generous serif headings',{primary:'#881337',secondary:'#57534e',background:'#fffdfa',surface:'#f4f1ed',text:'#292524',headingFont:'Georgia, serif',radius:0,spacing:36,shadow:'none',maxWidth:1360}),
  preset('Mono','Minimal','Pure monochrome, tight geometry and no shadows',{primary:'#171717',secondary:'#525252',background:'#ffffff',surface:'#f0f0f0',text:'#171717',radius:0,spacing:24,shadow:'none',maxWidth:1280}),
  preset('Linen','Minimal','Soft linen neutrals and calm reading typography',{primary:'#57534e',secondary:'#78716c',background:'#faf9f6',surface:'#efede7',text:'#292524',font:'Georgia, serif',headingFont:'Georgia, serif',radius:8,spacing:28,shadow:'0 2px 8px #2925240d',maxWidth:1040}),
  preset('Sage','Nature','Quiet sage greens for wellness and mindful brands',{primary:'#3f6212',secondary:'#92400e',background:'#f7faf3',surface:'#e6eddc',text:'#24351a',radius:20,spacing:28,maxWidth:1120}),
  preset('Olive','Nature','Olive and ochre with warm, grounded surfaces',{primary:'#4d5d24',secondary:'#a16207',background:'#faf9ed',surface:'#edecd5',text:'#30351c',headingFont:'Georgia, serif',radius:6,spacing:28,shadow:'none'}),
  preset('Meadow','Nature','Fresh green, lavender details and friendly rounded cards',{primary:'#15803d',secondary:'#7e22ce',background:'#f0fdf4',surface:'#dcfce7',text:'#14532d',radius:28,spacing:24,maxWidth:1240}),
  preset('Lagoon','Nature','Tropical teal and sunlit cream with open spacing',{primary:'#0f766e',secondary:'#a16207',background:'#f0fdfa',surface:'#ccfbf1',text:'#134e4a',radius:18,spacing:30,shadow:'0 10px 24px #115e5914'}),
  preset('Coral','Vibrant','Coral-red, blush surfaces and confident headlines',{primary:'#be123c',secondary:'#0369a1',background:'#fff7f5',surface:'#ffe4de',text:'#4c0519',radius:18,spacing:24,maxWidth:1240}),
  preset('Cherry','Vibrant','Cherry accents, rose paper and compact editorial blocks',{primary:'#9f1239',secondary:'#6d28d9',background:'#fff1f2',surface:'#ffe4e6',text:'#4c0519',headingFont:'Georgia, serif',radius:8,spacing:20}),
  preset('Marigold','Vibrant','Golden surfaces, dark ink and bold square shapes',{primary:'#92400e',secondary:'#1e40af',background:'#fffbeb',surface:'#fde68a',text:'#451a03',radius:0,spacing:24,shadow:'4px 4px 0 #92400e30',maxWidth:1320}),
  preset('Electric','Vibrant','Electric violet, icy surfaces and sharp technical accents',{primary:'#6d28d9',secondary:'#0369a1',background:'#f5f3ff',surface:'#ede9fe',text:'#2e1065',headingFont:'"Courier New", monospace',radius:4,spacing:24,shadow:'3px 3px 0 #6d28d933',maxWidth:1320}),
  preset('Lime','Vibrant','Lime panels, forest ink and playful pill-like corners',{primary:'#3f6212',secondary:'#0e7490',background:'#f7fee7',surface:'#d9f99d',text:'#1a2e05',radius:32,spacing:28,maxWidth:1240}),
  preset('Sky','Vibrant','Bright blue, airy white and friendly product surfaces',{primary:'#1d4ed8',secondary:'#be185d',background:'#f0f9ff',surface:'#dbeafe',text:'#172554',radius:24,spacing:24,shadow:'0 12px 28px #1d4ed81c',maxWidth:1280}),
  preset('Copper','Editorial','Copper details, paper surfaces and rich serif typography',{primary:'#9a3412',secondary:'#365314',background:'#fff8f1',surface:'#f3e5d6',text:'#431407',font:'Georgia, serif',headingFont:'Georgia, serif',radius:4,spacing:28,maxWidth:1080}),
  preset('Sepia','Editorial','Archival paper, brown ink and a timeless narrow reading column',{primary:'#78350f',secondary:'#57534e',background:'#faf6ed',surface:'#ede3d0',text:'#3d291b',font:'Georgia, serif',headingFont:'Georgia, serif',radius:0,spacing:32,shadow:'none',maxWidth:960}),
  preset('Ink','Editorial','Blue-black ink, pale paper and restrained typography',{primary:'#1e3a5f',secondary:'#9f1239',background:'#fbfcfe',surface:'#e9eef5',text:'#10243b',headingFont:'Georgia, serif',radius:2,spacing:28,shadow:'none',maxWidth:1160}),
  preset('Champagne','Editorial','Cream and muted plum for refined hospitality brands',{primary:'#701a75',secondary:'#854d0e',background:'#fffdf5',surface:'#f2ecd9',text:'#3b253d',headingFont:'Georgia, serif',radius:12,spacing:32,shadow:'0 8px 28px #701a7510',maxWidth:1120}),
  preset('Obsidian','Dark','Deep black with amber accents and minimal surfaces',{primary:'#fcd34d',secondary:'#d4d4d8',background:'#09090b',surface:'#18181b',text:'#fafafa',radius:0,spacing:28,shadow:'none'},'dark'),
  preset('Deep Forest','Dark','Forest night, mint accents and warm pale text',{primary:'#86efac',secondary:'#fde68a',background:'#071c15',surface:'#123126',text:'#ecfdf5',headingFont:'Georgia, serif',radius:14,spacing:28},'dark'),
  preset('Ocean Night','Dark','Deep ocean blue with cyan and lavender highlights',{primary:'#67e8f9',secondary:'#c4b5fd',background:'#082032',surface:'#12354a',text:'#ecfeff',radius:18,spacing:24,maxWidth:1280},'dark'),
  preset('Burgundy','Dark','Wine-colored surfaces, rose gold and editorial headings',{primary:'#fecdd3',secondary:'#fcd34d',background:'#260d1b',surface:'#40172c',text:'#fff1f2',headingFont:'Georgia, serif',radius:8,spacing:28},'dark'),
  preset('Cyberpunk','Dark','Neon cyan and fuchsia over deep violet with geometric type',{primary:'#22d3ee',secondary:'#f0abfc',background:'#100c24',surface:'#211833',text:'#f5f3ff',headingFont:'"Courier New", monospace',radius:0,spacing:20,shadow:'0 0 24px #22d3ee22',maxWidth:1360},'dark'),
  preset('Solarized','Dark','Muted teal night, golden accents and comfortable reading',{primary:'#facc15',secondary:'#2dd4bf',background:'#002b36',surface:'#073642',text:'#eee8d5',font:'Georgia, serif',headingFont:'Georgia, serif',radius:6,spacing:28,shadow:'none',maxWidth:1080},'dark'),
];
export type Starter = { id: string; name: string; theme: string; title: string; subtitle: string; cards: string[]; category?: string; layout?: 'stack'|'grid2'|'grid3'|'feature'; pattern?: string };
export const STARTERS: Starter[] = [
  { id: 'portfolio', name: 'Portfolio', theme: 'Studio', title: 'Thoughtful work. Lasting impact.', subtitle: 'Independent designer & creative partner', cards: ['Brand identity', 'Digital experiences', 'Selected projects'] },
  { id: 'agency', name: 'Agency landing', theme: 'Noir', title: 'Big ideas. Built together.', subtitle: 'A creative studio for ambitious brands', cards: ['Strategy', 'Design', 'Development'] },
  { id: 'cafe', name: 'Restaurant / café', theme: 'Terracotta', title: 'Good food. Great company.', subtitle: 'Seasonal ingredients, made with care', cards: ['Our menu', 'Visit us', 'Book a table'] },
  { id: 'event', name: 'Event page', theme: 'Coastal', title: 'A day of ideas and connection.', subtitle: 'Meet the people shaping what comes next', cards: ['The programme', 'Our speakers', 'Reserve your place'] },
  { id: 'product', name: 'Product launch', theme: 'Studio', title: 'Make room for something better.', subtitle: 'Introducing a simpler way to get things done', cards: ['Meet the product', 'Why it matters', 'Get early access'] },
  { id: 'blog', name: 'Personal blog', theme: 'Editorial', title: 'Notes from a curious mind.', subtitle: 'Stories, ideas and things worth sharing', cards: ['Recent writing', 'Favourite places', 'About the author'] },
  { id: 'community', name: 'Community / nonprofit', theme: 'Botanical', title: 'Small actions. Meaningful change.', subtitle: 'Building a better future, together', cards: ['Our mission', 'Our impact', 'Get involved'] },
  { id: 'consultant', name: 'Consultant', theme: 'Coastal', title: 'Clarity for your next chapter.', subtitle: 'Practical guidance for growing organisations', cards: ['Advisory', 'Workshops', 'Book a conversation'] },
  {id:'photographer',name:'Photography studio',category:'Creative',theme:'Museum',layout:'feature',pattern:'gallery',title:'Stories told in light.',subtitle:'Portraits, places and moments worth keeping',cards:['Portrait sessions','Editorial work','Private commissions']},
  {id:'architect',name:'Architecture practice',category:'Creative',theme:'Nordic',layout:'grid2',pattern:'projects',title:'Spaces made for living.',subtitle:'Considered architecture, from first sketch to final detail',cards:['Residential','Public spaces','Interiors']},
  {id:'saas',name:'SaaS product',category:'Technology',theme:'Sky',layout:'grid3',pattern:'pricing',title:'Your team. One clear workspace.',subtitle:'Organise the work that matters',cards:['Plan together','Share progress','Ship confidently']},
  {id:'developer',name:'Developer portfolio',category:'Technology',theme:'Blueprint',layout:'feature',pattern:'technical',title:'Useful software. Thoughtfully built.',subtitle:'Projects, experiments and practical engineering',cards:['Selected builds','Open source','Technical writing']},
  {id:'bakery',name:'Artisan bakery',category:'Hospitality',theme:'Sandstone',layout:'grid2',pattern:'menu',title:'Slow mornings. Fresh from the oven.',subtitle:'Handmade bread, seasonal pastries and good coffee',cards:['Sourdough','Pastries','Seasonal specials']},
  {id:'hotel',name:'Boutique hotel',category:'Hospitality',theme:'Champagne',layout:'feature',pattern:'stay',title:'Somewhere you will remember.',subtitle:'A considered stay, close to everything you love',cards:['Our rooms','Local discoveries','Plan your stay']},
  {id:'wellness',name:'Wellness studio',category:'Health & learning',theme:'Sage',layout:'grid2',pattern:'schedule',title:'A little space to feel better.',subtitle:'Movement, rest and care at your own pace',cards:['Classes','Private sessions','Our approach']},
  {id:'fitness',name:'Personal trainer',category:'Health & learning',theme:'Obsidian',layout:'grid3',pattern:'programmes',title:'Stronger, one session at a time.',subtitle:'Practical coaching built around your life',cards:['Strength','Conditioning','Personal coaching']},
  {id:'course',name:'Online course',category:'Health & learning',theme:'Lavender',layout:'feature',pattern:'curriculum',title:'Build a skill you can use.',subtitle:'Focused lessons, practical projects and a clear path forward',cards:['Start with the basics','Put it into practice','Build your project']},
  {id:'wedding',name:'Wedding invitation',category:'Events',theme:'Rosewater',layout:'stack',pattern:'celebration',title:'A day to celebrate together.',subtitle:'Join us for a little joy and a lot of love',cards:['The ceremony','The celebration','Travel & stay']},
  {id:'conference',name:'Technology conference',category:'Events',theme:'Cyberpunk',layout:'grid3',pattern:'conference',title:'Meet what comes next.',subtitle:'A gathering for people building a better digital world',cards:['Talks','Workshops','Community']},
  {id:'shop',name:'Independent shop',category:'Commerce',theme:'Coral',layout:'grid3',pattern:'catalog',title:'Objects with a story.',subtitle:'A considered collection for everyday living',cards:['New arrivals','Our favourites','Made with care']},
  {id:'realestate',name:'Property showcase',category:'Business',theme:'Ink',layout:'grid2',pattern:'listings',title:'Find a place to call yours.',subtitle:'Thoughtfully selected spaces and local expertise',cards:['City homes','Country escapes','New developments']},
  {id:'legal',name:'Legal practice',category:'Business',theme:'Porcelain',layout:'stack',pattern:'practice',title:'Clear advice. Steady guidance.',subtitle:'Practical support through important decisions',cards:['Business advice','Private clients','Dispute resolution']},
  {id:'travel',name:'Travel journal',category:'Editorial',theme:'Lagoon',layout:'feature',pattern:'travel',title:'Take the slower road.',subtitle:'Field notes, local stories and places worth exploring',cards:['Recent journeys','Local guides','Travel notes']},
  {id:'newsletter',name:'Newsletter publication',category:'Editorial',theme:'Sepia',layout:'stack',pattern:'publication',title:'Good ideas, delivered thoughtfully.',subtitle:'Independent writing for curious readers',cards:['Recent editions','Reading lists','Behind the scenes']},
];
export function starterLayout(starter: Starter): NonNullable<Starter['layout']> {
  const layouts: Record<string, NonNullable<Starter['layout']>> = {portfolio:'feature',agency:'feature',cafe:'stack',event:'feature',product:'stack',blog:'stack',community:'feature',consultant:'grid2'};
  return starter.layout || layouts[starter.id] || 'stack';
}
export function starterCategory(starter: Starter) {
  return starter.category || ({portfolio:'Creative',agency:'Creative',cafe:'Hospitality',event:'Events',product:'Technology',blog:'Editorial',community:'Community',consultant:'Business'} as Record<string,string>)[starter.id] || 'Business';
}
export function starterProject(id: string) {
  const starter = STARTERS.find(s => s.id === id);
  if (!starter) throw new Error('Unknown starter template.');
  const theme = THEMES.find(t => t.name === starter.theme)!;
  const block = (type: BlockType, props: any = {}): AnyBlock => ({ id: nanoid(10), type, x: 32, y: 32, width: 900, props: { ...defaultProps(type), ...props } }) as AnyBlock;
  const wide = (b: AnyBlock): AnyBlock => ({ ...b, layoutSpan: 'full' });
  const meta = defaultMeta();
  meta.design = { enabled: true, active: theme.mode || 'light', both: true, light: { ...lightTokens, ...(theme.mode === 'dark' ? {} : theme.tokens) }, dark: { ...darkTokens, primary: theme.tokens.primary, headingFont: theme.tokens.headingFont } };
  if (theme.mode === 'dark') meta.design.dark = { ...theme.tokens };
  const homeId = nanoid(10), aboutId = nanoid(10), contactId = nanoid(10);
  const page = (id: string, name: string, blocks: AnyBlock[], layout: 'stack'|'grid2'|'grid3'|'feature' = 'stack') => ({ id, name, blocks, page: { ...defaultPageSettings, layout, layoutGap: theme.tokens.spacing, layoutPadding: 28 } });
  const defaults: Record<string,{layout:Starter['layout'];pattern:string}> = {
    portfolio:{layout:'feature',pattern:'projects'}, agency:{layout:'feature',pattern:'services'}, cafe:{layout:'stack',pattern:'menu'},
    event:{layout:'feature',pattern:'conference'}, product:{layout:'stack',pattern:'pricing'}, blog:{layout:'stack',pattern:'publication'},
    community:{layout:'feature',pattern:'impact'}, consultant:{layout:'grid2',pattern:'practice'},
  };
  const pattern=starter.pattern||defaults[id]?.pattern||'services', layout=starterLayout(starter);
  const cards=starter.cards.map((title,index)=>block('card',{title,text:`Sample ${title.toLowerCase()} details. Replace this with your own story and information.`,buttonLabel:'Explore',buttonUrl:`page:${aboutId}`,imageSrc:widgetArtwork(pattern==='technical'?'screen':'landscape',index)}));
  const heading=(text:string)=>wide(block('sectionTitle',{title:text,text:'Editable sample content — make this section your own.'}));
  const image=()=>wide(block('gallery',{images:[0,1,2].map(i=>({src:widgetArtwork('landscape',i),alt:`Sample artwork ${i+1}`}))}));
  const faq=()=>wide(block('faq',{items:[{question:'How do I get started?',answer:'Replace this sample answer with details about your process.'},{question:'Where can I find more information?',answer:'Use the Contact page to tell visitors how to reach you.'}]}));
  const modules=():AnyBlock[]=>{
    switch(pattern){
      case 'gallery': return [image(),heading('Collections & commissions'),...cards,wide(block('authorBox',{name:'Your name',bio:'Introduce your approach and the stories behind your work.'}))];
      case 'projects': return [heading('Selected projects'),...cards,wide(block('splitSection',{title:'From idea to finished work',text:'Share your process, materials and point of view.',imageSrc:widgetArtwork('screen',0)}))];
      case 'menu': return [wide(block('priceMenu',{title:'A taste of our menu',items:starter.cards.map((name,i)=>({name,description:'Seasonal sample — replace with your actual menu.',price:['€8','€12','€16'][i]}))})),wide(block('splitSection',{title:'Made here, every day',text:starter.subtitle,imageSrc:widgetArtwork('product',1)})),block('businessHours'),block('contactDetails')];
      case 'pricing': return [heading('Everything you need to get started'),...cards,heading('Choose your plan'),...['Starter','Team','Studio'].map((title,i)=>block('pricing',{title,price:['19','49','99'][i],period:'/ month',buttonLabel:'Ask about this plan',buttonUrl:`page:${contactId}`})),faq()];
      case 'technical': return [wide(block('codeBlock',{code:'// Build something useful.\\nconst nextProject = \"Your next idea\";',language:'JavaScript'})),heading('Selected work'),...cards,wide(block('featureList',{items:'Accessible interfaces\\nReliable systems\\nClear documentation'}))];
      case 'stay': return [image(),heading('Rooms & experiences'),...cards,wide(block('businessHours')),faq()];
      case 'schedule': return [wide(block('timeline',{title:'A week at the studio',items:[{title:'Monday · Movement',text:'Replace with your real class schedule.'},{title:'Wednesday · Restore',text:'Share session times and booking details.'},{title:'Saturday · Breathe',text:'Tell visitors what to bring.'}]})),heading('Find your practice'),...cards,wide(block('teamMember',{name:'Your instructor',role:'Studio founder',bio:'Introduce your training and approach.'}))];
      case 'programmes': return [heading('Training that fits your life'),...cards,wide(block('comparisonTable')),wide(block('ctaBanner',{title:'Ready for your first session?',text:'Replace with your real coaching and booking information.',buttonLabel:'Start a conversation',buttonUrl:`page:${contactId}`}))];
      case 'curriculum': return [wide(block('featureList',{items:'Learn at your own pace\\nPractise with focused exercises\\nBuild a final project'})),heading('Your learning path'),...cards,wide(block('timeline',{title:'Course outline',items:starter.cards.map((title,i)=>({title:`Module ${i+1}: ${title}`,text:'Describe the skills, exercises and learning outcomes here.'}))})),faq()];
      case 'celebration': return [wide(block('timeline',{title:'The day',items:[{title:'The ceremony',text:'Add your date, time and venue.'},{title:'Dinner together',text:'Share the schedule and any dietary information.'},{title:'The celebration',text:'Add the details your guests need.'}]})),...cards,wide(block('contactDetails')),faq()];
      case 'conference': return [heading('The programme'),...cards,heading('Meet the speakers'),...['Opening keynote','Design & development','Community stories'].map(name=>block('teamMember',{name:'Sample speaker',role:name,bio:'Replace with a confirmed speaker and biography.'})),wide(block('eventCard',{title:'Plan your visit',date:'Add the confirmed event date',location:'Add your venue',buttonUrl:`page:${contactId}`}))];
      case 'catalog': return [heading('Browse the collection'),...cards,image(),wide(block('featureGrid')),faq()];
      case 'listings': return [heading('Featured properties'),...cards,wide(block('teamMember',{name:'Your local advisor',role:'Property specialist',bio:'Add your professional details and contact information.'})),faq()];
      case 'practice': return [heading('How we can help'),...cards,wide(block('splitSection',{title:'A considered, personal approach',text:'Describe your experience, services and how clients can work with you.',imageSrc:widgetArtwork('portrait',0)})),faq()];
      case 'travel': return [image(),heading('From the journal'),...starter.cards.map(title=>block('blogPostCard',{title,excerpt:'A sample story introduction. Share your own journey, observations and recommendations.',url:`page:${aboutId}`})),wide(block('authorBox',{name:'Your name',bio:'A short introduction to the person behind the stories.'}))];
      case 'publication': return [wide(block('authorBox',{name:'Your name',bio:'Introduce your perspective and what readers can expect.'})),heading('Latest stories'),...starter.cards.map(title=>block('blogPostCard',{title,excerpt:'Replace this sample introduction with an excerpt from your own writing.',url:`page:${aboutId}`})),wide(block('text',{text:'Use the Contact page to ask about subscriptions. Configure a real email service before collecting newsletter signups.'}))];
      case 'impact': return [wide(block('featureList',{items:'Our mission\\nHow we work\\nWays to get involved'})),...cards,wide(block('timeline',{title:'Our next steps',items:starter.cards.map(title=>({title,text:'Describe a real goal or initiative here.'}))}))];
      default: return [wide(block('featureGrid')),heading('Our services'),...cards,wide(block('splitSection',{title:'Built around your goals',text:starter.subtitle,imageSrc:widgetArtwork('screen',1)})),faq()];
    }
  };
  return { version: 2, meta, activePageId: homeId, pages: [
    page(homeId, 'Home', [
      wide(block('navLinks', { autoPages: true })),
      wide(block('hero', { title: starter.title, text: starter.subtitle, buttonLabel: 'Get in touch', buttonUrl: `page:${contactId}` })),
      ...modules(),
      wide(block('footer', { text: starter.name, links: [{ label: 'Contact', url: `page:${contactId}` }] })),
    ],layout),
    page(aboutId, 'About', [wide(block('navLinks', { autoPages: true })),wide(block('heading', { text: 'More of our story', level: 1 })),wide(block('text', { text: 'Introduce yourself, your team, or your project. All of these sections are editable SiteCraft widgets.' })),...starter.cards.map((title,i)=>block('card',{title,text:'Share a detailed example, case study or useful information here.',imageSrc:widgetArtwork('landscape',i)}))],layout==='grid3'?'grid3':'grid2'),
    page(contactId, 'Contact', [block('navLinks', { autoPages: true }), block('contactForm', { title: 'Let’s talk', fields: [{ id: 'name', label: 'Name', type: 'text', required: true }, { id: 'email', label: 'Email', type: 'email', required: true }, { id: 'message', label: 'Message', type: 'textarea', required: true }], endpoint: '', email: '' })]),
  ] };
}
