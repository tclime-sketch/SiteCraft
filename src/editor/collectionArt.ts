/** Small self-contained editorial prints for the two demonstration archives. */
export function collectionArt(index:number,mono:boolean){
  const palettes=[
    ['#f3dbb3','#e3734e','#922f48','#40273d'],
    ['#d7f0dc','#82b69e','#337473','#14363b'],
    ['#acc8ed','#eddb99','#596c9e','#242545'],
    ['#ffccaf','#bc7272','#9a425a','#412543'],
    ['#e1e4ce','#8bb7b5','#485e68','#202d42'],
    ['#f8e394','#e6a650','#986043','#393436'],
  ];
  const [sky,sun,mid,ink]=mono?['#eeeae1','#fffdf8','#94958c','#202321']:palettes[index];
  const x=[355,130,220,85,382,296][index];
  const scene=mono&&index===2
    ? `<path fill="${ink}" d="M0 0H500V360H0Z"/><path fill="${sky}" d="M0 0H500L310 200H190Z"/><path fill="${mid}" d="M0 360L190 200H310L500 360Z"/>
       ${[0,1,2,3].map(n=>`<path d="M${24+n*44} ${48+n*37}v${270-n*67}M${476-n*44} ${48+n*37}v${270-n*67}" stroke="${sky}" stroke-width="14"/>`).join('')}`
    : mono&&index===4
    ? `<path fill="${ink}" d="M0 0H340L480 360H0Z"/>${Array.from({length:15},(_,i)=>`<rect x="${18+i%5*61}" y="${16+Math.floor(i/5)*110}" width="38" height="90" fill="${i===8?sky:mid}"/>`).join('')}`
    : index===1||index===5
    ? `<path fill="${mid}" d="M0 176Q126 46 278 143T500 110V360H0Z"/><path fill="${ink}" d="M0 208Q200 246 500 174V360H0Z"/>
       ${Array.from({length:18},(_,i)=>`<path d="M${x-50-i*6} ${212+i*9}h${100+i*9}" stroke="${i%2?sky:sun}" stroke-width="${i%4+1}"/>`).join('')}
       <path fill="${ink}" d="M0 136Q${x} 334 500 295V360H0Z"/>`
    : mono&&index===0
    ? `<path fill="${mid}" d="M0 70L${x} 125V360H0Z"/><path fill="${ink}" d="M${x} 125L500 40V360H${x}Z"/>
       <path fill="${sky}" d="M45 326V216a65 65 0 0 1 130 0V326Z"/>
       <path fill="${sun}" d="M45 327L0 360H230L175 327Z"/>
       ${[0,1,2].map(n=>`<rect x="${x+15+n*34}" y="${146-n*5}" width="17" height="88" fill="${sun}"/>`).join('')}`
    : `<path fill="${mid}" d="M0 210L${x-185} 108L${x} 202L${x+130} 90L500 170V360H0Z"/>
       <path fill="${ink}" d="M0 180Q${x} 330 500 164V360H0Z"/>
       <path fill="${sky}" d="M${x} 235q-125 24-19 53T${x-73} 360h115Q${x+110} 305 ${x} 277T${x} 235Z"/>
       ${Array.from({length:24},(_,n)=>`<path fill="${ink}" d="M${n*23} ${205+Math.round(30*Math.sin(n/7))}l13 -${28+(n*17+index*15)%68} 13 101h-26Z"/>`).join('')}`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="360" viewBox="0 0 500 360"><rect width="500" height="360" fill="${sky}"/><circle cx="${x}" cy="${72+index*10}" r="${38+index*7}" fill="${sun}"/>${scene}</svg>`);
}
