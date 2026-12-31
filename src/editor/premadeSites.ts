import { nanoid } from 'nanoid';
import { defaultProps } from './blockRegistry';
import { defaultMeta } from './projectMeta';
import { THEMES } from './starters';
import { defaultPageSettings } from '../store/editorStore';
import { widgetArtwork } from './widgetFoundation';
import type { AnyBlock, BlockType } from '../types/blocks';
import { SITE_SEEDS, type SiteSeed } from './siteCatalogue';
import { seedComposition, siteArtwork, type SiteComposition } from './siteCompositions';

type Section = { title: string; text: string };
export type SiteDefinition = {
  id: string; name: string; category: string; theme: string; layout: 'stack'|'grid2'|'grid3'|'feature';
  tagline: string; intro: string; action: string; detailPage: string; detailIntro: string;
  sections: Section[]; details: Section[]; about: string; contact: string;
  composition?: SiteComposition;
  family?: SiteSeed['family'];
  motif?: string;
  artworkOffset?: number;
};
const ORIGINAL_SITES: SiteDefinition[] = [
  {
    id:'juniper',name:'Juniper & Rye',category:'Café & bakery',theme:'Terracotta',layout:'grid2',
    tagline:'A slower start to a better day.',
    intro:'Bread with a deep, golden crust. Coffee brewed with care. A neighbourhood table where there is always room for one more.',
    action:'Explore the menu',detailPage:'Menu',detailIntro:'A small menu, made well. Our demo menu celebrates familiar favourites and the pleasure of a good breakfast.',
    sections:[{title:'Bread, made slowly',text:'Long fermentation brings out the flavour in every loaf. Our house sourdough is crisp outside, soft inside, and equally at home beside soup or under a generous layer of butter.'},{title:'Coffee with character',text:'From a short espresso to a long, unhurried filter, every cup starts with thoughtfully roasted beans and a little attention to detail.'},{title:'Something seasonal',text:'A changing counter of pastries and simple plates keeps the menu close to the season. Think citrus in winter, berries in summer, and comfort all year round.'}],
    details:[{title:'Morning favourites',text:'House sourdough & cultured butter — €5\nRoasted tomato toast — €9\nYoghurt, fruit & oat crumble — €7'},{title:'From the pastry counter',text:'Butter croissant — €3.50\nCinnamon morning bun — €4\nSeasonal fruit cake — €5'},{title:'Coffee & tea',text:'Espresso — €2.50\nFlat white — €3.50\nBatch brew — €3\nLoose-leaf tea — €3'}],
    about:'Juniper & Rye is a fictional neighbourhood bakery built around a simple idea: everyday food deserves care. This demo brings together warm colours, clear menus, and space to tell the story behind the counter.',
    contact:'For a real café, add your address, opening hours and booking details here. Menu items and prices on this demo are illustrative; confirm ingredients, allergens and availability before publishing.',
  },
  {
    id:'northline',name:'Northline Studio',category:'Design agency',theme:'Noir',layout:'feature',
    tagline:'Clear ideas. Distinctive identities.',
    intro:'We help ambitious teams turn complex ideas into brands and digital experiences that feel simple, confident and unmistakably theirs.',
    action:'See our approach',detailPage:'Services',detailIntro:'Good design starts with understanding. We connect strategy, identity and digital craft so every part of your brand tells the same story.',
    sections:[{title:'Brand foundations',text:'A shared direction before a single pixel is drawn. Positioning, audience understanding and a clear point of view give the creative work something solid to stand on.'},{title:'Visual identity',text:'Recognisable systems, not isolated logos. Colour, typography, imagery and practical guidelines help a brand show up consistently across every touchpoint.'},{title:'Digital experiences',text:'Useful websites with a clear path through the content. We balance character with accessibility, performance and the everyday needs of the people using them.'}],
    details:[{title:'01 · Discover',text:'We begin with a focused conversation about your organisation, your audience and what needs to change. The result is a concise brief and a shared definition of success.'},{title:'02 · Develop',text:'Ideas become tangible through a small number of considered directions. We test the system in real situations, refine the details and keep the reasoning visible.'},{title:'03 · Deliver',text:'A confident handover includes the assets, guidance and context your team needs. The goal is work that stays useful long after launch.'}],
    about:'Northline is a fictional independent design practice for teams who value clarity over noise. Its demonstration site uses dark surfaces, restrained accents and a straightforward service-led structure.',
    contact:'Have a project in mind? Start with your goals, your audience and your ideal timeline. Replace this demo contact information with your studio’s real details before going live.',
  },
  {
    id:'fieldnotes',name:'Field Notes',category:'Travel & editorial',theme:'Editorial',layout:'stack',
    tagline:'Look closer. Travel slower.',
    intro:'A journal about the small details that make a place memorable: a quiet side street, a family-run kitchen, a path that does not appear on the postcard.',
    action:'Read the journal',detailPage:'Journal',detailIntro:'Three short reads about noticing more and doing less. These original demo articles are ready to edit, expand or replace with your own field notes.',
    sections:[{title:'The art of arriving slowly',text:'Leave a little room in the first afternoon. Walk without a destination, find somewhere to sit, and let the rhythm of a place introduce itself before you start making plans.'},{title:'A table by the window',text:'Some of the best travel memories begin with an ordinary meal. A warm bowl, the sound of the street, a conversation that outlasts the coffee. Pay attention to where you feel welcome.'},{title:'What to leave behind',text:'A lighter bag is not only easier to carry. Fewer choices can mean more attention for what is around you. Pack for the days you will actually have, not every possible version of the trip.'}],
    details:[{title:'The art of arriving slowly',text:'The temptation is to fill every hour. Instead, leave the first afternoon open. Learn the route from your door to the nearest square. Notice when the shops close and where people linger.\n\nA place becomes easier to understand when you stop asking it to perform. Return to the same café twice. Take the longer route home. Give yourself permission to find nothing in particular.'},{title:'A table by the window',text:'The menu does not need to be long, and the room does not need to be famous. Look for a place that knows what it does well. Order something simple and make time to enjoy it.\n\nFood can be a generous introduction to a neighbourhood. Ask a thoughtful question, learn the name of an ingredient, and remember that a good guest listens as much as they photograph.'},{title:'What to leave behind',text:'Choose a few useful things and make them work together. Comfortable shoes, layers for the weather and a notebook are often worth more than a bag full of possibilities.\n\nLeave space for an unexpected book or a small object with a story. More importantly, leave space in the schedule. The best detours rarely arrive on time.'}],
    about:'Field Notes is a fictional independent travel journal about curiosity, attention and a gentler pace. The articles in this site are original demonstration copy rather than destination advice or sponsored recommendations.',
    contact:'For editorial enquiries, collaborations or a note from the road, add your publication’s real contact details. This demo does not collect subscriptions or send email.',
  },
  {
    id:'morrow',name:'Morrow Objects',category:'Product catalogue',theme:'Sandstone',layout:'grid3',
    tagline:'Everyday things, thoughtfully chosen.',
    intro:'A small collection of useful objects with simple forms and lasting appeal. Made for the corners, rituals and quiet moments of everyday life.',
    action:'Browse the collection',detailPage:'Collection',detailIntro:'A demonstration catalogue of three considered objects. This is a product showcase, not a connected checkout or live inventory system.',
    sections:[{title:'The morning cup',text:'A rounded form, a comfortable handle and room for your favourite brew. A small invitation to begin the day without rushing.'},{title:'The desk tray',text:'A home for the little things: keys, a pen, the note you want to keep. Clean lines bring a little order without making a room feel formal.'},{title:'The reading light',text:'A focused pool of warm light for a page, a sketch or one last chapter. A quiet shape that feels at home beside the things you already love.'}],
    details:[{title:'The morning cup · €24',text:'Demo specification: 300 ml capacity, matte glazed finish, rounded handle.\nCare: add the actual manufacturer’s care instructions before selling.\nAvailability: illustrative product only.'},{title:'The desk tray · €32',text:'Demo specification: shallow oval profile, natural finish, soft-edged form.\nDimensions: replace with verified product measurements.\nAvailability: illustrative product only.'},{title:'The reading light · €89',text:'Demo specification: compact base, adjustable shade, warm light.\nSafety: publish verified electrical specifications and certification for any real product.\nAvailability: illustrative product only.'}],
    about:'Morrow Objects is a fictional shop concept that values usefulness, proportion and calm. Its demo catalogue pairs warm neutrals with generous space, giving each product room to tell its story.',
    contact:'To turn this catalogue into a real shop, add verified product details, delivery and returns policies, and a secure commerce provider. The demo has no payment collection or order processing.',
  },
  {
    id:'stillwater',name:'Stillwater Practice',category:'Wellness studio',theme:'Sage',layout:'grid2',
    tagline:'Make a little room for yourself.',
    intro:'Gentle movement, breathing space and time away from the rush. A welcoming studio concept for people who want a calmer way to reconnect with their day.',
    action:'Find your practice',detailPage:'Classes',detailIntro:'A fictional weekly programme with a choice of pace and focus. Adapt every class description and schedule to your actual services and qualifications.',
    sections:[{title:'Move with ease',text:'A gentle session built around comfortable, unhurried movement. Take breaks, adjust the pace and make room for the way you feel today.'},{title:'Pause & breathe',text:'A quieter practice with time to settle, notice and reset. No complicated routines—just a little space between the demands of the day.'},{title:'Build a routine',text:'Small, repeatable habits can make a practice easier to return to. Choose a session that fits your week and let consistency matter more than intensity.'}],
    details:[{title:'Monday · Gentle movement',text:'Demo session: 09:00–09:45.\nA slow introduction to the week with accessible movement and time to settle.\nBring comfortable clothing and water.'},{title:'Wednesday · Evening pause',text:'Demo session: 18:00–18:40.\nA quieter end to the day with a relaxed pace and space for reflection.\nAdapt the session to your comfort.'},{title:'Saturday · A fresh start',text:'Demo session: 10:00–10:50.\nA balanced morning practice with room for movement, rest and a slower weekend rhythm.\nBooking is not connected in this demo.'}],
    about:'Stillwater is a fictional wellness-studio demonstration, not a healthcare service. Its site puts clear class information, a welcoming tone and accessible content ahead of exaggerated promises.',
    contact:'Add your actual studio address, instructor qualifications and booking method. People with health concerns should consult an appropriately qualified professional before starting a new activity.',
  },
  {
    id:'atlas',name:'Atlas Digital',category:'Developer portfolio',theme:'Blueprint',layout:'feature',
    tagline:'Useful websites. Built with care.',
    intro:'A portfolio concept for an independent developer focused on clear interfaces, accessible content and websites that are easy to keep working.',
    action:'Explore the work',detailPage:'Projects',detailIntro:'Three fictional project stories that show how to explain a problem, a design decision and an outcome without inventing client testimonials or performance numbers.',
    sections:[{title:'Neighbourhood directory',text:'A compact guide that helps people find local places by category. The focus is a clear information structure, readable cards and navigation that works on a small screen.'},{title:'Independent publication',text:'A reading-first website for long-form stories. Careful typography, uncluttered page templates and predictable navigation keep attention on the writing.'},{title:'Studio service site',text:'A practical home for a small creative team. Clear service pages and a straightforward contact path make it easier for visitors to understand what the studio offers.'}],
    details:[{title:'Neighbourhood directory',text:'The brief: make a collection of local information easier to browse.\nThe approach: group content by purpose, use descriptive labels and keep each entry concise.\nThe takeaway: a useful directory starts with trustworthy content and a predictable structure.'},{title:'Independent publication',text:'The brief: give articles room to breathe across desktop and mobile.\nThe approach: a restrained type system, comfortable line lengths and consistent navigation.\nThe takeaway: good reading experiences rely on small decisions repeated well.'},{title:'Studio service site',text:'The brief: help visitors understand a studio without a long introduction.\nThe approach: lead with a clear offer, explain the process and keep the next action visible.\nThe takeaway: a simple site can do a lot when every section has a purpose.'}],
    about:'Atlas Digital is a fictional developer-portfolio concept. It demonstrates how to present work clearly without adding fake client logos, unverifiable achievements or placeholder reviews.',
    contact:'For a real portfolio, add your name, location or time zone, availability and preferred contact method. Include links to repositories or deployed work you are authorised to share.',
  },
];

function siteFromSeed(seed: SiteSeed,index:number): SiteDefinition {
  const composition=seedComposition(seed,index);
  const sections=seed.offerings.map(value=>{
    const [title,text]=value.split('|');
    return {title,text};
  });
  const detailNames:Record<SiteSeed['family'],string>={business:'Services',creative:'Work',hospitality:'Discover',shop:'Collection',learning:'Programme',events:'Programme',community:'Take part',outdoors:'Explore',technology:'What we do',editorial:'Journal',special:'Discover'};
  const context:Record<SiteSeed['family'],string[]>={
    business:['Begin with the situation you want to understand and the decisions ahead. A short, specific brief is a useful starting point.','A considered process makes scope, responsibilities and expectations visible from the beginning.','The next conversation should leave everyone with a clear view of what is understood and what still needs exploring.'],
    creative:['The first step is looking closely: at the subject, the setting and the purpose of the work.','Material, proportion and presentation work best when each decision supports the same underlying idea.','The finished piece is part of a larger story. Context helps a viewer understand the choices behind it.'],
    hospitality:['A welcoming experience begins before arrival, with information that is easy to understand and useful to keep nearby.','Seasonality and local context offer a reason to return, while familiar details help people feel at ease.','For a real visit, confirm current availability, dietary or access needs and arrangements with the venue.'],
    shop:['Consider where an object will live, how often it will be used and which details matter in everyday life.','Clear descriptions of materials, dimensions and care are more useful than exaggerated promises.','This demonstration is a catalogue only. It does not accept orders or payments, and no stock availability is implied.'],
    learning:['A useful session starts with a clear question and an understanding of what participants already know.','Trying something small creates a shared reference point for discussion, adjustment and another attempt.','Everyone arrives with a different context. Real sessions should explain participation, access and the support available.'],
    events:['A good programme makes the shape of the day understandable without filling every moment with activity.','Participation is easier when visitors know what to expect, what to bring and where they can ask a question.','This is a fictional event concept: no dates, tickets, venue access or attendance are being offered.'],
    community:['A shared activity works best when the purpose, expectations and different ways to participate are clear.','Good information makes room for experience, questions and the perspectives that have not yet been heard.','This demo does not represent an active organisation. Any real participation or collection of personal information needs an accountable local contact.'],
    outdoors:['A useful description explains the setting without promising that conditions will remain the same.','Weather, access, individual ability and local rules can change a plan. Check current, qualified local information.','These pages are a fictional editorial concept, not navigational instructions, safety guidance or an offer of guided activities.'],
    technology:['Start with the task and the person doing it. A clear problem statement gives the discussion a useful boundary.','A modest example can reveal assumptions and trade-offs more clearly than a broad list of features.','This site describes a fictional concept. It provides no live accounts, infrastructure, integrations or service guarantees.'],
    editorial:['Begin with one detail worth noticing. Describe it carefully before asking what larger question it opens.','A clear distinction between observation and interpretation helps a reader follow the path of a thought.','A thoughtful piece can end with a better question rather than pretending to settle every part of a subject.'],
    special:['An introduction should make the options and the next conversation easy to understand.','The useful details are often personal: preferences, context and the way an offering fits into everyday life.','This fictional demo has no connected bookings or services. Replace operational information with verified details before publishing.'],
  };
  const theme=THEMES.find(t=>t.name===seed.theme)!;
  return {
    id:seed.id,name:seed.name,category:seed.category,theme:seed.theme,layout:composition.layout as SiteDefinition['layout'],
    tagline:seed.tagline,intro:seed.intro,action:seed.family==='technology'?'See what we do':seed.family==='community'?'Find out how to take part':detailNames[seed.family]==='Discover'?'Discover more':`Explore our ${detailNames[seed.family].toLowerCase()}`,detailPage:detailNames[seed.family],
    detailIntro:`${seed.name} brings together ${sections.map(s=>s.title.toLowerCase()).join(', ')}. ${seed.story}`,
    sections,details:sections.map((s,i)=>({title:s.title,text:`${s.text}\n\n${context[seed.family][i]}\n\n${seed.story}`})),
    about:`${seed.intro} ${seed.story}\n\n${seed.name} is a fictional demonstration brand. The words and illustrations are original demo material, not client endorsements or claims of an operating service.`,
    contact:`Interested in the ideas behind ${seed.name}? This site is a fictional demonstration, so there is no active business contact, booking desk or customer account. To use it for your own work, publish your verified contact details and explain how you handle enquiries.${['learning','outdoors'].includes(seed.family)?' Consult qualified professionals for any real health, instruction or safety needs.':''}`,
    composition,family:seed.family,motif:seed.family==='technology'?'technical':seed.family==='shop'?'product':['community','learning'].includes(seed.family)?'botanical':seed.family==='editorial'?'editorial':seed.family==='creative'||theme.mode==='dark'?'geometric':'landscape',artworkOffset:index,
  };
}
export const PREMADE_SITES: SiteDefinition[]=[...ORIGINAL_SITES,...SITE_SEEDS.map(siteFromSeed)];
export function compositionLabel(site:SiteDefinition) {
  return site.composition?.label||({stack:'Editorial column',grid2:'Two-column story',grid3:'Three-column catalogue',feature:'Hero & feature cards'} as const)[site.layout];
}

export function premadeProject(id: string) {
  const site=PREMADE_SITES.find(s=>s.id===id);
  if(!site)throw new Error('Unknown premade site.');
  const theme=THEMES.find(t=>t.name===site.theme)!;
  const artwork=(index:number)=>site.composition?siteArtwork(theme.tokens,index+(site.artworkOffset||0),site.motif||'landscape'):widgetArtwork(site.id==='atlas'?'screen':site.id==='morrow'?'product':'landscape',index);
  const meta=defaultMeta(), mode=theme.mode||'light';
  meta.design={...meta.design,enabled:true,active:mode,[mode]:{...theme.tokens}};
  meta.seo={...meta.seo,title:site.name,description:site.intro};
  const ids={home:nanoid(10),detail:nanoid(10),about:nanoid(10),contact:nanoid(10)};
  const block=(type:BlockType,props:any,full=false):AnyBlock=>({
    id:nanoid(10),type,x:24,y:24,width:900,props:{...defaultProps(type),...props},
    ...(full?{layoutSpan:'full' as const}:{}),
  } as AnyBlock);
  const nav=()=>block('navLinks',{autoPages:true},true);
  const footer=()=>block('footer',{text:`${site.name} · Fictional demonstration website`,links:[{label:'About',url:`page:${ids.about}`},{label:'Contact',url:`page:${ids.contact}`}]},true);
  const title=(text:string)=>block('heading',{text,level:1,color:theme.tokens.text},true);
  const text=(value:string)=>block('text',{text:value,fontSize:18,color:theme.tokens.text},true);
  const card=(section:Section,index:number,link=true)=>block('card',{
    title:section.title,text:section.text,imageSrc:artwork(index),
    imageAlt:`Decorative illustration for ${section.title}`,imageFileName:'',
    buttonLabel:link?'Read more':'',buttonUrl:`page:${ids.detail}`,url:`page:${ids.detail}`,
  });
  const page=(id:string,name:string,blocks:AnyBlock[],layout:'stack'|'grid2'|'grid3'|'feature'='stack')=>({
    id,name,blocks,page:{...defaultPageSettings,layout,layoutGap:24,layoutPadding:28,seoTitle:`${name==='Home'?site.name:name+' | '+site.name}`},
  });
  const intro=()=>text(site.intro);
  const picture=(index:number)=>block('image',{src:artwork(index),fileName:'',alt:`Original ${site.name} decorative illustration`},true);
  const sectionHeading=(value:string)=>block('heading',{text:value,level:2},true);
  const hero=()=>{
    switch(site.composition?.hero){
      case 'type':return [title(site.tagline),intro(),block('button',{text:site.action,label:site.action,url:`page:${ids.detail}`,bgColor:theme.tokens.primary,textColor:theme.tokens.text},true)];
      case 'image':return [picture(0),title(site.tagline),intro()];
      case 'split':return [block('splitSection',{title:site.tagline,text:site.intro,subtitle:site.name,imageSrc:artwork(0),imageFileName:'',imageAlt:`${site.name} decorative illustration`,buttonLabel:site.action,buttonUrl:`page:${ids.detail}`},true)];
      default:return [block('hero',{title:site.tagline,subtitle:site.intro,text:site.intro,buttonLabel:site.action,buttonUrl:`page:${ids.detail}`,imageSrc:artwork(0),imageAlt:'Decorative illustration'},true)];
    }
  };
  const sectionModules=()=>{
    if(!site.composition)return [...site.sections.map((s,i)=>card(s,i)),text(site.about),block('ctaBanner',{title:'Get to know '+site.name,text:'Discover the story behind this demo website.',buttonLabel:'About us',buttonUrl:`page:${ids.about}`},true)];
    return site.composition.sections.flatMap((kind):AnyBlock[]=>{
      switch(kind){
        case 'intro':return [sectionHeading(site.detailPage),intro()];
        case 'cards':return site.sections.map((s,i)=>card(s,i));
        case 'feature':return [block('splitSection',{title:site.sections[0].title,text:site.sections[0].text,imageSrc:artwork(3),imageFileName:'',imageAlt:'Original thematic illustration',buttonLabel:'Read the story',buttonUrl:`page:${ids.about}`},true)];
        case 'gallery':return [sectionHeading('A closer look'),block('gallery',{columns:3,images:[0,1,2].map(i=>({src:artwork(i+2),fileName:'',alt:`${site.name} illustrative study ${i+1}`}))},true)];
        case 'steps':return [sectionHeading('A considered approach'),block('timeline',{title:'From curiosity to a clearer idea',items:site.sections.map((s,i)=>({title:`0${i+1} · ${s.title}`,text:s.text,date:['Explore','Consider','Continue'][i]}))},true)];
        case 'faq':return [sectionHeading('Before you begin'),block('faq',{items:[{q:`What is ${site.name}?`,a:site.about},{q:'Can I book or purchase through this site?',a:'No. This is a fictional demonstration with no connected service, checkout or booking system.'},{q:'Can I adapt this website?',a:'Yes. Edit the widgets, replace the demonstration brand and verify your own operational details before publishing.'}]},true)];
        case 'statement':return [block('callout',{title:'Our point of view',text:site.about.split('\n\n')[0],bgColor:theme.tokens.surface,textColor:theme.tokens.text,buttonLabel:'About '+site.name,buttonUrl:`page:${ids.about}`},true)];
        case 'index':return [sectionHeading('Explore the details'),block('navLinks',{autoPages:false,items:site.sections.map((s,i)=>({label:s.title,url:`page:${ids.detail}#section-${i+1}`})),align:'left'},true)];
        case 'spotlight':return [block('spotlightCard',{title:site.name,subtitle:site.category,text:site.intro,buttonLabel:'Meet the idea',buttonUrl:`page:${ids.about}`,bgColor:theme.tokens.surface,textColor:theme.tokens.text,accentColor:theme.tokens.primary},true)];
      }
    });
  };
  const details=site.details.flatMap((s,i)=>{
    const heading=block('heading',{text:s.title,level:2},true);
    heading.id=`section-${i+1}`;
    if(site.family==='shop')return [heading,card(s,i,false)];
    return [heading,...(site.composition?.hero==='image'?[picture(i+1)]:[]),text(s.text)];
  });
  return {version:2,meta,activePageId:ids.home,pages:[
    page(ids.home,'Home',[
      nav(),...hero(),...sectionModules(),footer(),
    ],site.layout),
    page(ids.detail,site.detailPage,[
      nav(),title(site.detailPage),text(site.detailIntro),
      ...(site.composition?details:site.details.flatMap((s,i)=>site.id==='morrow'?[card(s,i,false)]:[block('heading',{text:s.title,level:2},true),text(s.text)])),footer(),
    ],site.id==='morrow'?'grid3':'stack'),
    page(ids.about,'About',[nav(),title('The story behind '+site.name),text(site.about),picture(1),text('This is a fictional demonstration website. Its copy, illustrations, colours and layout are editable. Replace the brand and operational details with your own before publishing.'),footer()]),
    page(ids.contact,'Contact',[nav(),title('Let’s start a conversation'),text(site.contact),block('heading',{text:'Make this site yours',level:2},true),text('Choose your real contact method before publishing: add an email button, telephone link or a contact form with a configured endpoint. No messages, bookings, payments or subscriptions are collected by this demo.'),footer()]),
  ]};
}
