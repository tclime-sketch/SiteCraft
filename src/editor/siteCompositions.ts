import type { PageLayout } from './widgetDesign';
import type { SiteFamily, SiteSeed } from './siteCatalogue';

export type SiteComposition = {
  id: string; label: string; layout: PageLayout;
  hero: 'hero'|'split'|'type'|'image';
  sections: ('intro'|'cards'|'feature'|'gallery'|'steps'|'faq'|'statement'|'index'|'spotlight')[];
};
export const SITE_COMPOSITIONS: SiteComposition[] = [
  {id:'editorial-column',label:'Editorial column',layout:'stack',hero:'type',sections:['intro','index','cards','statement']},
  {id:'split-story',label:'Split story',layout:'grid2',hero:'split',sections:['cards','feature','statement']},
  {id:'three-up',label:'Three-column showcase',layout:'grid3',hero:'hero',sections:['cards','statement','gallery']},
  {id:'feature-led',label:'Hero & feature cards',layout:'feature',hero:'hero',sections:['cards','feature','faq']},
  {id:'gallery-first',label:'Gallery first',layout:'grid2',hero:'image',sections:['intro','gallery','cards']},
  {id:'quiet-journal',label:'Quiet journal',layout:'stack',hero:'type',sections:['statement','cards','feature']},
  {id:'process-led',label:'Process-led studio',layout:'grid3',hero:'split',sections:['intro','steps','cards','statement']},
  {id:'bold-manifesto',label:'Bold manifesto',layout:'feature',hero:'type',sections:['statement','cards','spotlight']},
  {id:'wide-showcase',label:'Wide visual showcase',layout:'stack',hero:'image',sections:['gallery','feature','cards']},
  {id:'service-grid',label:'Service grid',layout:'grid2',hero:'hero',sections:['intro','cards','steps','faq']},
  {id:'catalogue',label:'Product catalogue',layout:'grid3',hero:'type',sections:['cards','gallery','feature']},
  {id:'story-panels',label:'Story panels',layout:'grid2',hero:'split',sections:['statement','feature','cards','index']},
  {id:'reading-room',label:'Reading room',layout:'stack',hero:'type',sections:['index','statement','cards','faq']},
  {id:'community-board',label:'Community board',layout:'grid3',hero:'hero',sections:['intro','cards','index','steps']},
  {id:'immersive',label:'Immersive feature',layout:'feature',hero:'image',sections:['spotlight','cards','statement','gallery']},
  {id:'compact-directory',label:'Compact directory',layout:'grid2',hero:'type',sections:['index','cards','faq','statement']},
  {id:'longform',label:'Long-form narrative',layout:'stack',hero:'split',sections:['intro','statement','feature','cards','steps']},
  {id:'workshop',label:'Workshop programme',layout:'grid2',hero:'hero',sections:['steps','cards','feature','faq']},
  {id:'gallery-grid',label:'Gallery grid',layout:'grid3',hero:'image',sections:['gallery','cards','index']},
  {id:'open-house',label:'Open house',layout:'feature',hero:'split',sections:['intro','cards','gallery','faq','statement']},
];
const FAMILY_RECIPES: Record<SiteFamily,number[]> = {
  business:[9,15,6,11,3],creative:[4,7,18,14,1],hospitality:[19,1,8,11,9],
  shop:[10,2,18,4,19],learning:[17,6,9,13,16],events:[13,14,3,17,7],
  community:[13,15,19,6,9],outdoors:[8,14,4,16,19],technology:[6,7,3,10,9],
  editorial:[0,5,12,16,11],special:[1,9,11,19],
};
export function seedComposition(seed: SiteSeed, index: number) {
  const choices=FAMILY_RECIPES[seed.family];
  return SITE_COMPOSITIONS[choices[index%choices.length]];
}

/** Offline geometric illustrations use the site's own palette, not remote
 * stock images. Variation is deterministic so previews and exports agree. */
export function siteArtwork(tokens: { background:string;surface:string;primary:string;secondary:string;text:string }, variant: number, motif: string) {
  const {background,surface,primary,secondary,text}=tokens;
  const n=Math.abs(variant)%6;
  const shapes = motif==='product'
    ? `<ellipse cx="400" cy="425" rx="200" ry="23" fill="${text}" opacity=".12"/><rect x="${270+n*4}" y="90" width="${240-n*8}" height="310" rx="${20+n*8}" fill="${primary}"/><path d="M310 140h180M310 170h140" stroke="${background}" stroke-width="8" opacity=".55"/><circle cx="400" cy="280" r="${52+n*4}" fill="${secondary}"/>`
    : motif==='technical'
    ? `<rect x="95" y="65" width="610" height="370" rx="16" fill="${text}"/><rect x="110" y="105" width="580" height="310" rx="4" fill="${surface}"/><circle cx="120" cy="85" r="5" fill="${primary}"/><circle cx="140" cy="85" r="5" fill="${secondary}"/><rect x="130" y="125" width="140" height="270" rx="6" fill="${primary}"/><rect x="290" y="125" width="380" height="110" rx="6" fill="${secondary}"/><path d="M300 270h300M300 310h340M300 350h240" stroke="${text}" stroke-width="10" opacity=".35"/>`
    : motif==='botanical'
    ? `<path d="M400 440V130M400 290Q160 270 230 130Q410 130 400 290M400 350Q650 320 590 180Q400 200 400 350" stroke="${primary}" stroke-width="10" fill="${secondary}"/><circle cx="${160+n*14}" cy="100" r="45" fill="${primary}" opacity=".2"/><path d="M100 450h600" stroke="${text}" stroke-width="3" opacity=".2"/>`
    : motif==='editorial'
    ? `<rect x="180" y="45" width="440" height="410" rx="4" fill="${surface}" stroke="${text}" stroke-opacity=".2"/><rect x="220" y="90" width="360" height="140" fill="${primary}"/><circle cx="${280+n*22}" cy="160" r="50" fill="${secondary}"/><path d="M220 280h360M220 310h310M220 340h360M220 370h260" stroke="${text}" stroke-width="9" opacity=".4"/>`
    : motif==='geometric'
    ? `<circle cx="${240+n*15}" cy="240" r="150" fill="${primary}"/><rect x="360" y="90" width="240" height="300" rx="${n*12}" fill="${secondary}" transform="rotate(${n*8-20} 480 240)"/><circle cx="620" cy="110" r="52" fill="${text}" opacity=".15"/><path d="M80 420h640" stroke="${text}" stroke-width="3" opacity=".25"/>`
    : `<circle cx="${570-n*20}" cy="120" r="62" fill="${secondary}"/><path d="M0 400L${170+n*15} 150 420 410 620 230 800 390V500H0" fill="${primary}" opacity=".75"/><path d="M0 450L280 300 500 450 700 340 800 410V500H0" fill="${secondary}"/><path d="M0 480Q300 350 800 475V500H0" fill="${primary}"/>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${background}"/>${shapes}</svg>`);
}
