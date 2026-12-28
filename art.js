"use strict";
const $=id=>document.getElementById(id);
const furnitureRects=[
 [21,55,292,269],[381,55,207,247],[639,37,293,282],[964,12,279,305],
 [90,324,145,328],[321,369,314,257],[654,336,269,300],[975,320,251,327],
 [52,650,264,283],[324,690,322,224],[651,641,286,288],[977,653,247,269],
 [20,968,289,265],[339,971,286,255],[668,942,241,285],[1021,924,164,313]];
// Square viewports in props.webp, including the journal and coin pouch.
const propFrames=[
 [10,17,198],
 [212,18,189],
 [407,15,199],
 [626,17,174],
 [8,214,188],
 [195,211,208],
 [410,211,184],
 [602,208,205],
 [6,409,192],
 [181,390,218],
 [402,396,224],
 [619,397,190]
];
const chaptersArt=["pantry","suite","atelier","canopy","grove","baths","recital","crown"];
const atlas={salon:[1254,1254],bindery:[1254,1254],parts:[1536,1024,6,4],tools:[1448,1086,4,3],nails:[1536,1024,3,2],props:[810,608],furniture:[1261,1247],reverse:[1254,1254],cast:[1536,1024]};
for(const key of chaptersArt){
 atlas[key]=[1254,1254,4];atlas[key+'kit']=[1254,1254,6]
}
function rect(a,i){
 if(atlas[a].length===3){
  const n=atlas[a][2],size=1254/n;
  return [i%n*size+1,Math.floor(i/n)*size+1,size-2,size-2]
 }
 if(a==='salon')return [
 [22,52,274,256],[348,7,237,301],[622,39,324,258],[961,13,284,295],
 [16,347,294,274],[354,314,213,310],[636,325,301,300],[999,315,205,311],
 [69,625,168,315],[316,626,296,311],[624,666,317,243],[946,644,300,279],
 [20,975,289,267],[349,940,247,299],[626,963,301,270],[1001,938,203,310]][i];
 if(a==='bindery'){
  const x=[0,214,418,627,834,1040,1254],y=[0,213,421,626,836,1045,1254],c=i%6,r=Math.floor(i/6);
  return [x[c]+1,y[r]+1,x[c+1]-x[c]-2,y[r+1]-y[r]-2]
 }
 if(a==="props"){const [x,y,size]=propFrames[i];return [x,y,size,size]}
 if(a==='furniture')return furnitureRects[i];
 if(a==='reverse')return [[57,64,525,532],[669,42,529,537],[220,639,217,579],[632,663,606,547]][i];
 if(a==='cast')return [[149,45,236,236],[454,0,243,243],[768,38,238,238],[1110,0,231,231]][i];
 let [w,h,c,r]=atlas[a],x=i%c,y=Math.floor(i/c);
 let xs=a==='parts'?[0,265,521,768,1029,1266,1536]:a==='tools'?[0,380,741,1071,1448]:[0,512,1024,1536];
 let ys=a==='tools'?[0,362,705,1086]:a==='parts'?[0,267,506,763,1024]:[0,512,1024];
 return [xs[x],ys[y],xs[x+1]-xs[x],ys[y+1]-ys[y]];
}
function sprite(a,i,cls=''){
 if(a==='props')cls+=' prop-'+i;
 const [w,h]=atlas[a],[x,y,r,b]=rect(a,i),k=Math.max(r,b);
 return '<span aria-hidden="true" class="sprite '+cls+'"><i class="sheet '+a+'" style="width:'+100*r/k+'%;height:'+100*b/k+'%;background-size:'+100*w/r+'% '+100*h/b+'%;background-position:'+100*x/(w-r)+'% '+100*y/(h-b)+'%"></i></span>'
}
function jobIcon(i,accessory=false){
 if(!accessory&&s.reno?.looks[i])return styleArt(i,s.reno.looks[i]);
 return originalIcon(i,accessory)
}
function originalIcon(i,accessory=false){
 if(i>=100)return !accessory?riverSprite('style0',i-100):i<106?riverSprite('kit',30+i-100):riverSprite('cargo',i-105);
 if(i>=20)return sprite(chaptersArt[Math.floor(i/10)-2]+(accessory?'kit':''),i%10+(accessory?24:0));
 if(i>=10)return accessory?sprite('bindery',24+i-10):sprite('salon',i-10);
 return sprite(accessory?'props':'furniture',i)
}
function piece(t,cls=''){
 t=Math.abs(t);
 if(t>=1411)return riverSprite('kit',(group(t)-41)*6+t%10-1,cls);
 if(t>=141&&t<=144)return riverSprite('kit',24+t-141,cls);
 if(t>1000||t>=109&&t<100+makers.length){
  const k=(t>1000?group(t):t-100)-9;
  return sprite(chaptersArt[Math.floor(k/4)]+'kit',6*(k%4)+(t>1000?t%10-1:4),cls)
 }
 if(t>=105&&t<=108)return sprite('bindery',6*(t-105),cls);
 if(t>=51&&t<90)return sprite('bindery',6*(group(t)-5)+t%10,cls);
 if(maker(t))return t===104?sprite("nails",4,cls):sprite("tools",t-100,cls);
 if(t>=200)return sprite("tools",t-196,cls);
 if(group(t)===4)return sprite("nails",t%10-1,cls);
 return sprite("parts",6*group(t)+t%10-1,cls)
}
const journalIcon=()=>sprite("props",10);
const shopIcon=()=>sprite("props",11);
const bolt=()=>sprite("tools",9,'bolt');
const coin=()=>sprite("tools",8,'coin');
const decorNames=['야자 화분','수국 꽃병','황동 스탠드','가죽 여행 가방'];
const lights=[0,1,2,3];
const vectors={
 gear:'<path d="M9 4l.8-2h4.4l.8 2 2 .9 2.1-.7 2.6 3.7-1.6 1.7v4.8l1.6 1.7-2.6 3.7-2.1-.7-2 .9-.8 2H9.8L9 20l-2-.9-2.1.7-2.6-3.7 1.6-1.7V9.6L2.3 7.9l2.6-3.7 2.1.7Z"/><circle cx="12" cy="12" r="3.7"/>',
 back:'<path d="M20 12H4M11 5l-7 7 7 7"/>',
 close:'<path d="M5 5l14 14M19 5L5 19"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6m-3-3v6"/>',
 help:'<path d="M8 9a4 4 0 1 1 6 3.4c-1 .6-2 1-2 2.6m0 4h.01"/><circle cx="12" cy="12" r="10"/>',
 check:'<path d="M4 12l5 5L20 6"/>',move:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
 undo:'<path d="M8 4L3 9l5 5M3 9h12a6 6 0 0 1 0 12h-3"/>',
 hide:'<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"/>',
 sell:'<path d="M2 3h10l10 10-9 9L2 11Z"/><circle cx="7" cy="8" r="1.3"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 turn:'<path d="M20 11a8.5 8.5 0 1 0-2.4 7M20 4v7h-7"/>',
 spark:'<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="currentColor"/>'};
const svg=(id)=>'<svg aria-hidden="true" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24">'+vectors[id]+'</svg>';
function btn(action,txt,cls='',label=''){
 return '<button type="button" data-action="'+action+'" class="'+cls+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+txt+'</button>'
}
function face(i){return sprite('cast',i,'face')}
function level(t){return '<small class="level">'+Math.abs(t)%10+'</small>'}
