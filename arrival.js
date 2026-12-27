"use strict";
// The real camera move presents the future exterior. Progress lives in the floor plan.
const arrival=(()=>{
 const root=$('cinema'),flight=root.querySelector('.flight'),entry=$('entry'),resume=$('resume');
 // Pick a fresh tour at launch. Closing a menu or logging in never re-rolls it.
 const tours=['river','park','palace'],key='hudson27.device.lastTour';
 let last=-1;
 try{last=tours.indexOf(localStorage.getItem(key))}catch{}
 const options=tours.filter((_,i)=>i!==last);
 const film=options[Math.floor(Math.random()*options.length)];
 root.dataset.film=film;openingArt(film);
 try{localStorage.setItem(key,film)}catch{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer=0,movie,chosen=false,started=performance.now(),ready=false;
 function frame(){
  if(root.hidden)return;
  const w=root.clientWidth,h=root.clientHeight;
  if(!w||!h)return;
  const size=Math.max(w/1536,h/1024),t=movie?.currentTime||0;
  function shot(x,y,zoom,offset){
   const z=size*zoom,dx=clamp(w*.5-x*z,w-1536*z,0),dy=clamp(h*.34-y*z,h-1024*z,0);
   return {offset,transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+z+')',easing:'cubic-bezier(.4,0,.34,1)'}
  }
  const route={
   river:[shot(1306,602,1.52,0),shot(770,333,1.02,.54),shot(356,443,1.13,.79),shot(765,325,1,1)],
   park:[shot(1156,273,1.12,0),shot(432,677,1.46,.51),shot(347,310,1.02,.73),shot(1142,310,1,1)],
   palace:[shot(768,380,1.23,0),shot(754,708,1.58,.45),shot(1222,370,1.2,.76),shot(768,309,1,1)]
  }[film];
  const end=route[3];
  movie?.cancel();movie=null;
  flight.style.transform=end.transform;
  const still=reduced.matches||!s.motion;
  root.classList.toggle('still',still);
  if(still||!flight.animate)return;
  movie=flight.animate(route,{duration:12700,fill:'forwards'});
  movie.currentTime=Math.min(12700,t)
 }
 function layout(){
  const controls=entry?.open?entry:resume;
  root.style.setProperty('--controls',Math.max(80,controls.offsetHeight)+'px')
 }
 function gate(){
  clearTimeout(timer);ready=false;resume.hidden=true;
  if(root.hidden){root.hidden=false;started=performance.now();frame()}
  requestAnimationFrame(layout)
 }
 function enter(){
  if(!ready)return;
  ready=false;clearTimeout(timer);root.hidden=true;movie?.cancel();movie=null;game.inert=false;
  introduction();weather()
 }
 function start(){
  ready=true;
  const remaining=6000-(performance.now()-started);
  if(chosen||remaining<350||!s.motion||reduced.matches){enter();return}
  game.inert=true;resume.hidden=false;layout();
  resume.querySelector('i').style.animationDuration=remaining+'ms';
  timer=setTimeout(enter,remaining)
 }
 if(entry){
  entry.addEventListener('click',e=>{if(e.target.closest('#guest,#signin'))chosen=true},true);
  new ResizeObserver(layout).observe(entry)
 }
 root.addEventListener('click',enter);
 window.addEventListener('keydown',e=>{if(ready&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();enter()}},true);
 window.addEventListener('resize',frame);
 reduced.addEventListener('change',frame);
 frame();layout();
 return {gate,start}
})();


// Local SVG scenery in the painting's 1536 x 1024 coordinate space.
// Only the selected scene is built. The wheel, hanging cabins and supports
// have separate pivots, so a cabin hangs upright through a full turn.
function openingArt(film){
 const layer=document.querySelector('.'+film+'Film');
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const defs=`<defs>
  <linearGradient id="metal" x2="1" y2="0"><stop stop-color="#703716"/><stop offset=".2" stop-color="#eeaa4d"/><stop offset=".45" stop-color="#ffffcc"/><stop offset=".7" stop-color="#facc65"/><stop offset="1" stop-color="#88401a"/></linearGradient>
  <linearGradient id="silk"><stop stop-color="#48101b"/><stop offset=".23" stop-color="#941523"/><stop offset=".58" stop-color="#e64130"/><stop offset=".87" stop-color="#8e1319"/><stop offset="1" stop-color="#4a1416"/></linearGradient>
  <linearGradient id="cabinGlass" x1="0" x2=".2" y2="1"><stop stop-color="#451127"/><stop offset=".28" stop-color="#b54119"/><stop offset=".68" stop-color="#ffb33b"/><stop offset="1" stop-color="#fff1a1"/></linearGradient>
  <radialGradient id="warmHub" cx=".35" cy=".35"><stop stop-color="#fffbc6"/><stop offset=".4" stop-color="#f9ca52"/><stop offset=".75" stop-color="#b35d18"/><stop offset="1" stop-color="#54241b"/></radialGradient>
  <radialGradient id="halo"><stop stop-color="#fffde2"/><stop offset=".17" stop-color="#ffdc69" stop-opacity=".74"/><stop offset="1" stop-color="#ff7800" stop-opacity="0"/></radialGradient>
  <g id="lampPearl"><circle r="11" fill="url(#halo)"/><circle r="2" fill="#fffde7"/></g>
 </defs>`;
 if(film==='park'){
  const spokes=repeat(16,i=>`<g transform="rotate(${i*22.5})"><use href="#wheelSector"/></g>`);
  const cars=repeat(16,i=>{
   const a=i*Math.PI/8;
   return `<g transform="translate(${(222*Math.sin(a)).toFixed(2)} ${(-222*Math.cos(a)).toFixed(2)})"><g class="levelCar"><g class="swayCar" style="animation-delay:-${i*.47}s"><use href="#gondola"/></g></g></g>`
  });
  layer.insertAdjacentHTML('beforeend',defs+`<defs>
   <g id="wheelSector">
    <path d="M0 0L-85 -205M0 -221L-61 -147 0 -159 61 -147 0 -221M0 -161L85 -205" fill="none" stroke="#ffc869" stroke-width="1.25"/>
    <path d="M0 -10V-223" stroke="#843e26" stroke-width="5"/><path d="M0 -10V-223" stroke="#ffe5a2" stroke-width="3"/>
    <path d="M0 -37V-207" stroke="#fff9cf" stroke-width="2" stroke-dasharray="2 5"/>
    <path d="M0 -162Q30 -126 62 -150" fill="none" stroke="#ffdd8a" stroke-width="1.4" stroke-dasharray="2.6 2"/>
   </g>
   <g id="gondola" stroke-linejoin="round">
    <path d="M-7 13L0 -3 7 13Z" stroke="#6e3315" stroke-width="2" fill="url(#metal)"/>
    <circle r="4.5" fill="url(#warmHub)" stroke="#fff09a"/>
    <path d="M-26 21L-22 45Q0 57 22 45L26 21Z" fill="url(#silk)" stroke="#591324" stroke-width="2"/>
    <path d="M-22 15V33Q0 36 22 33V15Z" fill="url(#cabinGlass)" stroke="#5e2014" stroke-width="1.5"/>
    <path d="M-14 31v-3q2-5 5-1a3.6 3.6 0 1 1 3 0q4 1 4 6M3 33q0-6 3-6a3 3 0 1 1 2.5 0q4 1 4 6" fill="#602322"/>
    <path d="M-21 15V35M-8 16V49M8 16V49M21 15V35M-24 33Q0 37 24 33M-21 46Q0 55 21 46" fill="none" stroke="#efb54e" stroke-width="1.7"/>
    <path d="M-27 16Q0 -3 27 16L24 19H-24Z" fill="url(#silk)" stroke="#ffcc6e" stroke-width="1.8"/>
    <path d="M-25 17H25" stroke="#fffbd4" stroke-width="2.8" stroke-dasharray="2 4"/>
    <path d="M0 38l4 4-4 5-4-5Z" fill="#ffd961" stroke="#a85313"/>
    <use href="#lampPearl" x="-22" y="17"/><use href="#lampPearl" x="22" y="17"/>
   </g>
   <g id="wheelLeg">
    <path d="M-10 0L-162 287H-131L12 -2Z" fill="#733415" stroke="#662d16" stroke-width="3"/>
    <path d="M-7 0L-159 286H-134L9 -1Z" fill="#f9cc82"/>
    <path d="M-15 23L-153 283M-7 25L-138 283" stroke="#ae551c" stroke-width="4"/>
    <path d="M-9 15L-149 282" stroke="#fff8c2" stroke-width="3.6" stroke-dasharray="3 5"/>
    <path d="M-171 289V278H-124V289Z" fill="url(#metal)" stroke="#692c16"/>
   </g>
  </defs>
  <g transform="translate(1155 247) scale(.954 1)">
   <g transform="translate(-13 -6)" fill="none" stroke="#683021"><circle r="222" stroke-width="6"/><circle r="201" stroke-width="4"/></g>
   <g class="wheelRotor"><g fill="none"><circle r="222" stroke="#642015" stroke-width="9"/><circle r="222" stroke="#ffa733" stroke-width="6"/><circle r="222" stroke="#fffbc3" stroke-width="4" stroke-dasharray="3 5.72"/><circle r="201" stroke="#ffdf7b" stroke-width="3"/><circle r="162" stroke="#ffc378" stroke-dasharray="3 3"/></g>
    ${spokes}${cars}
   </g>
   <use href="#wheelLeg"/><use href="#wheelLeg" transform="scale(-1 1)"/>
   <circle r="32" fill="url(#warmHub)" stroke="#773813" stroke-width="3"/>
   <circle r="28" stroke="#fff5ae" fill="none" stroke-width="4" stroke-dasharray="3 3"/>
   <path d="M0-24L5-5 20 0 5 5 0 24 -5 5 -20 0 -5-5Z" fill="#ffefa7" stroke="#c86718"/>
   <use href="#lampPearl"/>
  </g>`)
 }
 if(film==='palace'){
  // Glass pendants hang from every bobeche. Offset candle rows give the
  // chandelier depth while its mounting plate stays fixed to the ceiling.
  const petals=repeat(14,i=>`<i style="left:${i*37%103}%;animation-duration:${(6+i%6*.86).toFixed(2)}s;animation-delay:-${(i*2.63%7).toFixed(2)}s"></i>`);
  document.querySelector('#cinema .haze').insertAdjacentHTML('beforebegin','<div class="fallingPetals" aria-hidden="true">'+petals+'</div>');
  const arms=repeat(9,i=>{
   const x=20*i-80,y=155+22*Math.sqrt(1-x*x/6400);
   return `<path d="M0 164 Q${x} ${y+45} ${x} ${y}" fill="none" stroke="#8b421a" stroke-width="4"/>
    <path d="M0 163 Q${x} ${y+43} ${x} ${y-1}" fill="none" stroke="#ffd98b" stroke-width="2.4"/>
    <g transform="translate(${x} ${y})"><use href="#sconce"/><use href="#prism" y="9"/></g>`
  });
  const strings=repeat(7,i=>`<path d="M0 65 Q${(i-3)*4} 121 ${(i-3)*24} 143 Q${(i-3)*19} 215 0 223"/>`);
  const drops=repeat(9,i=>`<use href="#prism" x="${(i-4)*8}" y="${212-Math.abs(i-4)*5}"/>`);
  const jets=repeat(7,i=>{
   const x=(i-3)*22,y=i===3?-315:-256+Math.abs(i-3)*48;
   return `<path d="M${x*.22} 0 q${x*.37+5} ${y} ${x*.82+3} -1" style="animation-delay:-${i*.13}s"/>`
  });
  layer.insertAdjacentHTML('beforeend',defs+`<defs>
   <linearGradient id="crystal"><stop stop-color="#fff8be"/><stop offset=".2" stop-color="#fff"/><stop offset=".55" stop-color="#d59743"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#f4dc6a"/></linearGradient>
   <g id="prism"><path d="M0 0V6" stroke="#915125" stroke-width="1.6"/><path d="M0 4L4 13 0 26 -4 13Z" fill="url(#crystal)" stroke="#fdd075" stroke-width=".9"/><circle cy="11" r="1.8" fill="white"/></g>
   <g id="sconce"><path d="M-3 -20H3V-3H-3Z" fill="#fffcdd" stroke="#dc902f"/>
    <path d="M-9 -5Q0 15 9 -5Z" fill="url(#metal)" stroke="#a05219"/><ellipse ry="2.3" rx="9" cy="-5" fill="#fff2b0"/>
    <circle r="24" cy="-24" fill="url(#halo)" opacity=".58"/><path d="M0 -19Q-8 -24 1 -35Q8 -21 0 -19" fill="#fffff5"/></g>
   <g id="armRow">${arms}</g>
  </defs>
  <g transform="translate(768 224)">
   <ellipse cy="3" rx="18" ry="5" fill="url(#metal)"/>
   <g class="pendulum">
    <path d="M0 0V213" stroke="#672b12" stroke-width="5"/><path d="M0 0V213" stroke="#ffdb85" stroke-width="3" stroke-dasharray="5 2"/>
    <circle cy="143" r="139" fill="url(#halo)" class="warmFlare"/>
    <path d="M0 35C24 63 15 65 8 79Q-6 98 17 119Q-12 147 28 170L0 219 -28 170Q12 147 -17 119Q6 98 -8 79C-15 65 -24 63 0 35" fill="url(#metal)" stroke="#9b5818"/>
    <ellipse rx="20" ry="5" cy="65" fill="url(#metal)"/>
    <g fill="none" stroke="#bc782c" stroke-width="3">${strings}</g>
    <g fill="none" stroke="#fffbd5" stroke-dasharray="3 2" stroke-width="3.5">${strings}</g>
    <use href="#armRow" transform="translate(0 19) scale(.61)"/>
    <use href="#armRow" transform="translate(0 -45) scale(1 .97)" opacity=".77"/>
    ${drops}<use href="#armRow"/>
    <ellipse rx="17" ry="6" cy="220" fill="url(#metal)"/><use href="#prism" transform="translate(0 220) scale(1.7)"/>
    <use class="shine" x="-75" y="132" href="#starlet"/><use class="shine third" x="-12" y="106" href="#starlet"/>
    <use class="shine second" x="48" y="140" href="#starlet"/><use class="shine" y="239" href="#starlet"/>
   </g>
  </g>
  <g transform="translate(768 993)" fill="none">
   <g stroke="#d9fcff" stroke-width="3.2" opacity=".58">${jets}</g>
   <g class="spouts" stroke="#fff" stroke-width="2.5" stroke-linecap="round">${jets}</g>
   <ellipse class="spritz" rx="83" ry="8" stroke="#fff" stroke-width="3"/>
  </g>`)
 }
 if(film==='river'){
  const birds=repeat(4,i=>{
   const [x,y,k]=[[110,39,.9],[62,73,1.13],[42,25,.6],[6,57,.79]][i];
   return `<g transform="translate(${x} ${y}) scale(${k})" style="--lag:-${i*.17}s">
    <path class="nearWing" d="M0 0Q-14 -19 -33 -11Q-16 -10 -8 2L1 3Z"/>
    <path class="farWing" d="M-1 1Q16 -16 30 -6Q18 -7 4 4L0 4Z"/>
    <path d="M-7 7L-3 1Q2 -8 6 -1L10 0 5 1Q2 7 -7 7" fill="#fffbe7"/>
   </g>`
  });
  document.querySelector('#cinema .haze').insertAdjacentHTML('beforebegin',`
  <svg class="airship" viewBox="-74 -12 148 206" aria-hidden="true">${defs}
   <defs>
    <linearGradient id="champagne"><stop stop-color="#9e5726"/><stop offset=".22" stop-color="#fed590"/><stop offset=".42" stop-color="#fffbd9"/><stop offset=".75" stop-color="#ffd687"/><stop offset="1" stop-color="#885726"/></linearGradient>
    <radialGradient id="canopyShade" cx=".39" cy=".23" r=".74"><stop stop-color="#ffe097" stop-opacity=".34"/><stop offset=".51" stop-color="#ff8141" stop-opacity="0"/><stop offset="1" stop-color="#32091e" stop-opacity=".79"/></radialGradient>
    <path id="envelope" d="M0 0C-55 -1 -83 48 -52 91Q-34 114 -15 139H15Q34 114 52 91C83 48 55 -1 0 0Z"/>
    <g id="gore"><path d="M0 0C-46 8 -59 59 -38 93L-12 139H-5C-25 75 -26 31 0 0" fill="url(#champagne)"/>
     <path d="M-56 84Q-47 106 -33 86Q-20 113 0 89" fill="none" stroke="#ffc363" stroke-width="3"/>
     <path d="M-55 84L-51 80 -55 76 -59 80Z M-33 95l5 -9 -5 -9 -5 9Z" fill="#fbbe55"/>
    </g>
   </defs>
   <use href="#envelope" fill="url(#silk)" stroke="#64341e"/>
   <use href="#gore"/><use href="#gore" transform="scale(-1 1)"/><use href="#envelope" fill="url(#canopyShade)"/>
   <ellipse cy="2" rx="14" ry="3.5" fill="url(#metal)"/><path d="M0 64L6 84 0 92 -6 84Z" fill="url(#metal)"/>
   <g transform="translate(0 136)"><g class="basket">
    <path d="M-15 -4L-10 34M15 -4L10 34M-10 1L-5 32M10 1L5 32" stroke="#642c21" fill="none" stroke-width="2"/>
    <rect x="-15" y="-3" width="30" height="8" rx="2" fill="url(#metal)"/>
    <circle class="burner" r="32" fill="url(#halo)"/>
    <path d="M-13 27H13L10 45H-10Z" fill="url(#metal)" stroke="#472320" stroke-width="1.6"/>
    <path d="M-13 29H13M-11 40H11" stroke="#883423" stroke-width="3"/>
    <path d="M-3 32L0 38 3 32Z" fill="#fffde4"/>
   </g></g>
  </svg>
  <svg class="flock" viewBox="-30 -20 180 140" fill="#fffde9" stroke="#55464f" stroke-width=".85" aria-hidden="true">${birds}</svg>`)
 }
}
