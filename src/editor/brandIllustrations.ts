import type { Tokens } from './designTokens';
const esc=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

/** Purpose-drawn, subject-specific SVG plates, never presented as photographs.
 * The motif is selected per brand; index changes the drawing, not only colour. */
export function brandIllustration(motif:string,t:Tokens,index:number,name:string):string {
  const p=t.primary,s=t.secondary,ink=t.text,paper=t.background,surface=t.surface;
  const v=Math.abs(index)%3;
  const stroke=`fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const line=(d:string)=>`<path d="${d}" ${stroke}/>`;
  const disc=(x:number,y:number,r:number,color=p)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const rect=(x:number,y:number,w:number,h:number,color=p,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${rx}"/>`;
  const leaves=(x:number,y:number)=>`<g transform="translate(${x} ${y})">${line('M0 180V-120')}<path d="M0 90C-150 90-150-70 0-30C150-90 160 60 0 90ZM0-50C-100-50-110-170 0-120C120-180 110-50 0-50" fill="${p}"/></g>`;
  let drawing='';
  switch(motif){
    case 'lamp':
      drawing=`${rect(235,410,330,24,ink,12)}${line('M400 410V145')}<path fill="${p}" d="M170 230Q400-120 630 230Z"/>${disc(400,265,30,s)}`;
      break;
    case 'tray':
      drawing=`<g transform="rotate(-15 400 250)">${rect(100,100,600,300,p,88)}${rect(120,120,560,260,paper,70)}${disc(260,240,85,s)}${line('M410 180h180M410 220h180M410 260h90')}</g>`;
      break;
    case 'tools':
      drawing=`<g transform="rotate(35 400 250)">${rect(375,90,50,365,p,12)}${rect(255,60,290,90,ink,8)}</g><g transform="rotate(-40 400 250)">${rect(380,60,40,325,ink)}${rect(360,250,80,205,s,26)}</g>`;
      break;
    case 'backpack':
      drawing=`${line('M335 95V40H465V95')}${rect(235,70,330,380,p,85)}${rect(260,245,280,170,s,32)}${line('M270 290h260M270 174h260M400 174v35')}`;
      break;
    case 'track':
      drawing=Array.from({length:6},(_,i)=>`<rect x="${65+i*20}" y="${55+i*20}" width="${670-i*40}" height="${390-i*40}" rx="${195-i*20}" fill="none" stroke="${i%2?p:s}" stroke-width="12"/>`).join('')+line('M400 40v135');
      break;
    case 'hands':
      drawing=`<path d="M220 280L150 160Q160 120 195 150L265 220V80Q285 50 305 80V190V50Q325 20 345 50V180V65Q365 35 385 65V190V105Q405 80 425 105V260Q330 430 220 280" fill="${p}"/><path d="M390 320L520 200Q550 200 535 235L495 290L650 220Q690 235 650 260L560 310L665 280Q700 300 650 320L530 390Q410 445 390 320" fill="${s}"/>`;
      break;
    case 'coffee': case 'breakfast': case 'bread': case 'table':
      drawing=motif==='bread'
        ? `<ellipse cx="400" cy="400" rx="245" ry="25" fill="${ink}" opacity=".08"/><path d="M155 335Q155 140 400 145T645 335Q640 400 400 400T155 335" fill="${p}"/>${line('M260 320q15-100 70-110M365 335q10-105 60-120M470 330q5-100 55-110')}<g opacity=".18">${rect(150,90,90,12,s)}${rect(560,100,100,12,s)}</g>`
        : `<ellipse cx="405" cy="370" rx="245" ry="110" fill="${s}" opacity=".22"/><ellipse cx="405" cy="370" rx="170" ry="65" fill="${paper}"/><path d="M265 170H515V300Q515 380 390 380T265 300Z" fill="${p}"/><path d="M515 195q125-25 112 55t-112 60" fill="none" stroke="${p}" stroke-width="28"/><ellipse cx="390" cy="170" rx="125" ry="30" fill="${ink}"/><path d="M340 100q-35-35 0-65M400 100q-35-35 0-65M460 100q-35-35 0-65" ${stroke}/>${motif==='breakfast'?`<ellipse cx="170" cy="335" rx="75" ry="45" fill="${s}"/>`:''}`;
      break;
    case 'flowers':case 'garden':case 'botanical':case 'olive':case 'seeds':
      drawing=motif==='seeds'
        ? [0,1,2].map((n)=>`<g transform="translate(${130+n*180} ${105+(n%2)*30}) rotate(${(n-1)*8} 90 140)">${rect(0,0,145,250,surface,5)}<rect width="145" height="250" ${stroke}/>${leaves(72,75)}<path d="M25 218h95" ${stroke}/></g>`).join('')
        : `${leaves(400,220)}${motif==='flowers'?[[-100,-70],[0,-160],[100,-80]].map(([x,y])=>`<g transform="translate(${400+x} ${225+y})">${[0,60,120,180,240,300].map(a=>`<ellipse cy="-23" rx="15" ry="32" fill="${s}" transform="rotate(${a})"/>`).join('')}${disc(0,0,13,paper)}</g>`).join(''):''}<path d="M280 355h240l-35 110H315Z" fill="${s}"/>`;
      break;
    case 'architecture':case 'floorplan':case 'doorway':
      drawing=motif==='floorplan'
        ? `<g ${stroke}><path d="M130 90h540v320H130Z M360 90v320 M130 250h230 M490 90v180h180"/><path d="M360 250h75q0 75-75 75M490 270v70q-70 0-70-70" stroke="${p}" stroke-width="5"/><path d="M145 430h510M110 100v300" stroke-width="1"/><path d="M160 75v30M640 75v30M145 415v30M655 415v30" stroke-width="2"/></g>`
        : `<path d="M135 405V200L400 75 665 200V405Z" fill="${surface}" stroke="${ink}" stroke-width="3"/>${rect(175,235,130,170,p)}${rect(355,165,110,240,s)}${rect(515,235,110,170,p)}${line('M90 405h620M155 200h490')}${motif==='doorway'?`<path d="M270 405V195a130 130 0 0 1 260 0v210" ${stroke}/>`:''}`;
      break;
    case 'camera':case 'contactsheet':case 'frames':
      drawing=motif==='contactsheet'
        ? [0,1,2,3,4,5].map(n=>`<g transform="translate(${110+n%3*200} ${65+Math.floor(n/3)*205})">${rect(0,0,180,180,ink)}${rect(8,8,164,164,paper)}<path d="M8 145L${50+n*7} 35l90 95 32-40v82H8" fill="${n%2?p:s}"/><text x="12" y="165" fill="${ink}" font-family="monospace" font-size="12">FRAME / 0${n+1}</text></g>`).join('')
        : `${rect(140,120,520,300,ink,18)}${rect(275,70,200,70,ink,10)}${disc(400,265,118,paper)}${disc(400,265,86,p)}${disc(400,265,49,ink)}${rect(565,155,60,28,s,4)}${line('M175 95h95')}`;
      break;
    case 'code':case 'dashboard':case 'wireframe':case 'phone':
      drawing=motif==='phone'
        ? `${rect(280,40,240,420,ink,28)}${rect(292,70,216,355,paper,12)}${rect(315,108,170,135,p,12)}${rect(315,265,130,10,ink)}${rect(315,293,170,8,s)}${rect(315,320,155,8,s)}${rect(315,362,170,38,p,19)}${disc(400,443,7,paper)}`
        : `${rect(90,65,620,370,ink,8)}${rect(102,103,596,320,paper)}${[120,140,160].map(x=>disc(x,84,5,s)).join('')}${motif==='code'?`${[0,1,2,3,4,5,6].map(n=>`${rect(135+(n%3)*20,140+n*35,70+(n*31%230),8,n%2?p:s)}`).join('')}${line('M555 160l-45 65 45 65M600 160l45 65-45 65')}`:`${rect(120,120,130,280,surface)}${rect(270,120,400,110,p)}${[0,1,2].map(n=>rect(270+n*135,250,115,130,n%2?s:surface,4)).join('')}`}`;
      break;
    case 'books':case 'newspaper':case 'notebook':case 'ledger':
      drawing=motif==='books'
        ? `${[0,1,2,3,4,5].map(n=>`<g transform="translate(${120+n*90} ${100+(n%3)*20}) rotate(${n===4?-8:0} 40 170)">${rect(0,0,76,290-(n%3)*20,n%2?p:s,3)}${line('M14 25h48M14 40h48M14 245h48')}<text x="38" y="125" text-anchor="middle" fill="${paper}" font-family="Georgia,serif" font-size="40">${String.fromCharCode(65+n)}</text></g>`).join('')}${line('M80 420h650')}`
        : `<g transform="rotate(${v===1?-6:4} 400 250)">${rect(170,35,460,430,paper)}<rect x="170" y="35" width="460" height="430" ${stroke}/>${motif==='ledger'?`${[0,1,2,3,4,5,6].map(n=>line(`M195 ${125+n*44}h410`)).join('')}${line('M380 105v330M510 105v330')}`:`${rect(205,80,390,95,p)}${[0,1,2,3,4,5,6].map(n=>rect(205,210+n*28,390-(n%3)*45,5,ink)).join('')}`}</g>`;
      break;
    case 'vessels':case 'chocolate':case 'jewellery':case 'chair':
      if(motif==='chair')drawing=`${line('M230 410V230h330v180M255 410V265M535 410V265')}<path d="M230 230V100q165-70 330 0v130Z" fill="${p}"/>${rect(205,230,380,35,s,4)}${line('M265 100v100M330 90v110M400 85v115M465 90v110M530 100v100')}`;
      else if(motif==='jewellery')drawing=`<ellipse cx="400" cy="260" rx="195" ry="135" fill="none" stroke="${p}" stroke-width="28" transform="rotate(-25 400 260)"/><ellipse cx="405" cy="270" rx="145" ry="95" fill="none" stroke="${s}" stroke-width="10" transform="rotate(25 400 260)"/>${disc(570,165,30,ink)}`;
      else if(motif==='chocolate')drawing=`<g transform="rotate(-12 400 250)">${rect(190,70,420,360,ink,8)}${[0,1,2,3,4,5,6,7,8,9,10,11].map(n=>rect(207+n%4*98,85+Math.floor(n/4)*112,86,100,p,5)).join('')}<path d="M180 320l450-50v175H180Z" fill="${s}"/></g>`;
      else drawing=`<ellipse cx="400" cy="435" rx="240" ry="22" fill="${ink}" opacity=".08"/><path d="M210 155Q210 110 290 110T370 155L350 400Q290 430 230 400Z" fill="${p}"/><path d="M435 220h170l-20 190q-60 35-130 0Z" fill="${s}"/><path d="M605 250q110-15 80 75t-90 40" fill="none" stroke="${s}" stroke-width="18"/>${line('M225 175h130M450 245h140')}`;
      break;
    case 'textile':case 'woodwork':case 'shelves':case 'craft':
      drawing=motif==='textile'
        ? `<g transform="rotate(-8 400 250)">${rect(140,65,520,370,surface)}${Array.from({length:15},(_,n)=>`<path d="M${160+n*33} 65v370" stroke="${n%2?p:s}" stroke-width="${n%3?7:15}" opacity=".6"/>`).join('')}${Array.from({length:10},(_,n)=>`<path d="M140 ${85+n*35}h520" stroke="${n%2?s:p}" stroke-width="8" opacity=".5"/>`).join('')}</g>`
        : `${rect(130,100,540,320,surface,8)}${line('M150 140h500M150 230h500M150 320h500M150 410h500')}${[0,1,2,3,4,5].map(n=>`<path d="M${180+n*80} 125q45 50 0 110t0 150" fill="none" stroke="${n%2?p:s}" stroke-width="12"/>`).join('')}`;
      break;
    case 'letterpress':case 'type':case 'letters':case 'stationery':
      drawing=`<g transform="rotate(${v===0?-5:v===1?4:-2} 400 250)">${rect(140,65,520,365,surface)}${rect(140,65,520,18,p)}<text x="180" y="280" fill="${ink}" font-family="${motif==='letters'?'Arial':'Georgia'},serif" font-size="180" font-weight="${motif==='type'?900:400}">${esc(motif==='letterpress'?'Aa':motif==='stationery'?'&':name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').slice(0,2))}</text>${line('M180 330h440M180 355h250')}<text x="180" y="400" fill="${p}" font-family="monospace" font-size="14">FORM / LETTER / SPACE</text></g>`;
      break;
    case 'map':case 'mountains':case 'river':case 'islands':case 'waves':case 'tent':
      drawing=motif==='waves'||motif==='river'||motif==='islands'
        ? `${Array.from({length:8},(_,n)=>`<path d="M-20 ${90+n*45}Q180 ${n*45-20} 400 ${90+n*45}T820 ${90+n*45}" fill="none" stroke="${n%2?p:s}" stroke-width="${n%3===0?18:3}"/>`).join('')}${motif==='islands'?`<ellipse cx="480" cy="230" rx="110" ry="60" fill="${paper}" stroke="${ink}" stroke-width="3"/><path d="M440 235l35-75 35 75" fill="${s}"/>`:''}`
        : motif==='map'
        ? `<g fill="none" stroke="${p}" stroke-width="2">${[0,1,2,3,4,5,6].map(n=>`<ellipse cx="${350+v*20}" cy="260" rx="${70+n*35}" ry="${30+n*27}" transform="rotate(-25 350 260)"/>`).join('')}</g><path d="M130 390Q290 210 430 245T680 100" fill="none" stroke="${ink}" stroke-width="4" stroke-dasharray="9 9"/>${disc(130,390,9,s)}${disc(680,100,9,s)}`
        : `<path d="M40 435L265 80l130 185 90-140 270 310Z" fill="${p}"/><path d="M175 220l90-140 95 135-70-35-35 30-40-35Z" fill="${paper}"/><path d="M250 435L470 240l270 195Z" fill="${s}"/>${motif==='tent'?`<path d="M280 440l120-175 140 175Z" fill="${paper}" stroke="${ink}" stroke-width="3"/><path d="M400 265v175l70-30Z" fill="${ink}"/>`:''}`;
      break;
    case 'stars':case 'moon':case 'orbit':
      drawing=`${[0,1,2,3,4,5,6,7,8,9].map(n=>disc(95+n*63,80+(n*n*37%340),n%3===0?4:2,ink)).join('')}${motif==='moon'?`${disc(430,240,130,p)}${disc(480,205,125,paper)}`:`<ellipse cx="400" cy="250" rx="275" ry="85" fill="none" stroke="${p}" stroke-width="3" transform="rotate(-25 400 250)"/>${disc(400,250,100,s)}${disc(620,130,28,p)}${line('M370 245h60M400 215v60')}`}`;
      break;
    case 'bicycle':
      drawing=`<g fill="none" stroke="${ink}" stroke-width="9">${[225,585].map(x=>`<circle cx="${x}" cy="325" r="115"/>`).join('')}<path d="M225 325l120-185 110 185H225l65-120h230l65 120M455 325l65-185 45-10M300 140h90"/></g>${disc(455,325,20,p)}<path d="M130 470h550" stroke="${s}" stroke-width="4"/>`;
      break;
    case 'circuit':case 'chart':case 'blueprint':
      drawing=motif==='chart'
        ? `<g stroke="${ink}" stroke-width="2"><path d="M120 80v340h570"/></g>${[0,1,2,3,4].map(n=>rect(165+n*100,360-(n*53+v*31)%220,60,60+(n*53+v*31)%220,n%2?p:s)).join('')}<path d="M150 240l110 40 100-120 110 30 130-100" fill="none" stroke="${ink}" stroke-width="4"/>`
        : `${rect(290,140,220,220,p,8)}<rect x="320" y="170" width="160" height="160" ${stroke}/>${[0,1,2,3].map(n=>`<path d="M${325+n*50} 140V${65+n%2*30}M${325+n*50} 360v70M290 ${175+n*50}H${140-n%2*40}M510 ${175+n*50}h150" fill="none" stroke="${s}" stroke-width="8"/>`).join('')}<text x="400" y="265" text-anchor="middle" font-family="monospace" font-size="35" fill="${paper}">01 / 10</text>`;
      break;
    case 'paint':case 'cutpaper':case 'toys':case 'paw':case 'scissors':case 'skyline':
      if(motif==='paw')drawing=`${disc(400,315,95,p)}${[[265,170],[355,110],[465,110],[555,175]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="40" ry="58" fill="${s}"/>`).join('')}`;
      else if(motif==='scissors')drawing=`<g fill="none" stroke="${p}" stroke-width="14"><circle cx="260" cy="335" r="58"/><circle cx="430" cy="345" r="58"/><path d="M290 280L520 75M405 285L300 75"/></g>${disc(350,230,12,ink)}`;
      else if(motif==='skyline')drawing=`${[0,1,2,3,4,5,6].map(n=>`${rect(85+n*90,160-(n%3)*35,75,260+(n%3)*35,n%2?p:s)}${[0,1,2,3].map(j=>rect(100+n*90,180+j*55-(n%3)*20,35,20,paper)).join('')}`).join('')}${line('M65 425h680')}`;
      else drawing=`${rect(130,160,230,230,p,v*12)}${disc(525,220,120,s)}<path d="M350 435L570 285 680 435Z" fill="${ink}"/>${[0,1,2].map(n=>`<path d="M${120+n*25} 90l80 20" stroke="${s}" stroke-width="12" transform="rotate(${v*7} 180 90)"/>`).join('')}`;
      break;
    default:drawing=`${rect(130,110,260,300,p,8)}${disc(540,230,125,s)}${line('M150 440h520')}`;
  }
  const texture=motif==='map'||motif==='blueprint'||motif==='floorplan'
    ? `<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="${ink}" stroke-opacity=".08"/></pattern><rect width="800" height="500" fill="url(#grid)"/>`:'';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${paper}"/>${texture}<g transform="translate(${v===2?12:0} 0)">${drawing}</g></svg>`);
}
