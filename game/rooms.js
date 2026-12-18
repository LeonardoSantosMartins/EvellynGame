// All rooms share a 900 × 480 stage. Decorative layers never catch taps on furniture.
const prop=(name,x,y,w,h)=>artSprite('world/props/'+name,x,y,w,h);
const decor=(name,x,y,w,h)=>artSprite('furniture/'+name,x,y,w,h);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

function prettyWindow(room) {
  const [sky,h1,h2]=skyPalette(), dark=timeOfDay()==='night';
  return `<defs><clipPath id="windowClip"><rect x="347" y="42" width="206" height="145" rx="11"/></clipPath></defs>
    ${dr(335,30,230,172,19,'#ffe4c0')}${dr(345,40,210,150,12,sky)}
    <g clip-path="url(#windowClip)">
      ${dark?skyStars(350,50,200,130):prop('cloud_large',365,56,74,31)+prop('cloud_small',472,91,68,24)}
      ${ellipse(410,180,105,63,h1,false)+ellipse(510,179,105,50,h2,false)}
      ${prop('tree_pink',365,74,82,101)+prop('bush_tall',467,132,105,53)+prop('flowers',383,145,95,43)}
      ${skyOrb(482,timeOfDay()==='sunset'?96:73,18)}
    </g>
    ${dr(446,40,8,151,2,'#ffebcc',1.8)+dr(344,110,212,8,2,'#ffebcc',1.8)}
    ${dr(325,191,250,14,6,'#ffe6bf',2)+curtainArt(room)}`;
}

function fairyLights(){
  const lights=['#fff4b8','#ffadc0','#fff7d4','#f9b19b'];
  const half=dl('M0 7Q155 104 328 14','#976b55',2)+repeat(10,i=>{
    const t=(i+.5)/10, x=310*t+18*t*t, y=7+194*t-187*t*t;
    return group('translate('+x+' '+y+')',dl('M0 0V6','#976b55',2)+
      '<g class="bulb" style="animation-delay:-'+(i*.62)+'s">'+de(0,10,14,14,'#fff3ae50',0)+de(0,10,4.7,6.2,lights[i%4],1.45)+de(-1,8,1.5,2,'#ffffffb0',0)+'</g>');
  });
  return half+group('translate(900 0) scale(-1 1)',half);
}
function houseRoom(r,wall,floor){
  const bath=r==='bathroom', kitchen=r==='kitchen';
  let out=`<defs>
    <linearGradient id="wallLight" x2="0" y2="1"><stop stop-color="#ffe6db" stop-opacity=".23"/>
      <stop offset=".6" stop-color="#fffbed" stop-opacity=".6"/><stop offset="1" stop-color="#e2a09a" stop-opacity=".3"/></linearGradient>
    <linearGradient id="boards" x2="0" y2="1"><stop stop-color="#b77f69" stop-opacity=".20"/>
      <stop offset=".25" stop-color="#ffdfd2" stop-opacity=".3"/><stop offset="1" stop-color="#fff1da" stop-opacity=".48"/></linearGradient>
    <pattern id="paper" patternUnits="userSpaceOnUse" width="60" height="68">
      ${bath||kitchen?dl('M0 68V0H60','#fff9ebaa',4):rect(0,0,30,68,0,'#fff4f05e',false)+heart(15,26,.28,'#e795a957')+heart(45,57,.28,'#e795a957')}
    </pattern></defs>`;
  out+=rect(0,0,900,283,0,wall,false)+rect(0,0,900,283,0,'url(#paper)',false)+rect(0,0,900,283,0,'url(#wallLight)',false);
  if(!bath)out+=dr(-5,216,910,64,0,'#ffebcf',1.7)+repeat(23,i=>dl('M'+i*42+' 222v52','#dfb294',1.2))+
    dr(-4,213,908,8,3,'#fff6e6',1.5);
  out+=rect(0,278,900,202,0,floor,false)+rect(0,278,900,202,0,'url(#boards)',false);
  let y=281;
  for(let i=0;i<6;i++){
    let h=24+i*5;
    out+=dl('M0 '+y+'h900','#b6887955',1.7)+dl('M0 '+(y+2)+'h900','#fff5df66',2)+
      repeat(bath?10:5,k=>{
        const x=bath?95*k:225*k+(i%3)*73;
        return dl('M'+x+' '+y+'l'+((x-450)*.045)+' '+h,'#bb857855',1.45);
      });
    y+=h;
  }
  out+=dr(-6,266,912,14,2,'#fff2de',2)+rect(0,281,900,6,0,'#9d635022',false)+dr(-6,-8,912,18,1,'#fff2de',1.8);
  if(!bath)out+=prettyWindow(r);
  if(!kitchen&&!bath){
    out+='<g pointer-events="none">'+fairyLights()+prop('planter_pot',8,218,59,73)+prop('planter_pot',827,193,76,102)+
      decor('shelf',190,76,125,92)+decor('book',615,102,36,42)+
      dr(588,142,110,7,3,'#ffc9aa',1.6)+prop('planter_pot',659,98,34,45)+'</g>';
  }else if(kitchen){
    out+=decor('shelf',691,66,168,124)+dl('M183 93H305','#99634f',6)+
      repeat(3,i=>group('translate('+(205+39*i)+' 95)',dr(-3,0,6,43,3,'#c88662',1.8)+de(0,44,13,18,'#ffdb9d',2)))+
      prop('planter_box',701,217,128,80);
  }else{
    out+=decor('shelf',78,48,142,100)+dr(396,84,127,9,4,'#e5b891',2)+dr(413,87,82,104,5,'#ffa9b3',2)+
      dl('M415 177h78 M415 168h78','#fff2de',4)+decor('rug',326,353,240,96);
  }
  return out;
}
function backGarden(wall,floor){
  let out=gardenSky(wall)+path('M0 206Q190 72 382 203Q646 80 900 174V480H0Z','#a4c591',false);
  out+=repeat(9,i=>prop(i%3===1?'tree_pink':'tree_round',i*115-48,62+(i%3)*22,142,173));
  out+=rect(0,229,900,251,0,floor,false)+repeat(10,i=>prop('fence',i*94-12,178,102,83))+
    repeat(8,i=>prop(i%2?'flowers':'bush_flower',i*140-30,202,106,78))+
    path('M400 245Q390 337 244 483H611Q460 330 500 245Z','#fbe1b4',false)+
    repeat(13,i=>prop('grass',(i*293+40)%860,302+(i*43)%156,38,25))+
    prop('flowers',-23,358,180,126)+prop('flowers',709,359,200,119);
  return out;
}
function bg(){
  if(isStore())return storeScene()+'<g pointer-events="none">'+
    dr(-4,-5,908,11,1,'#fff2de',2)+prop('planter_pot',4,367,68,99)+prop('planter_pot',824,367,68,99)+'</g>';
  const r=state.room,key=activeProperty();
  if(key!=='home')return r==='garden'?propertyGarden(key):propertyInterior(key,r);
  const wall=state.wall[r]||roomDefs[r][1], floor=state.floor[r]||roomDefs[r][2];
  return r==='garden'?backGarden(wall,floor):houseRoom(r,wall,floor);
}
function bedroomShadow(k,w){
  if(['picture','mirror','rug'].includes(k))return '';
  return ellipse(0,-1,w*.50,Math.min(11,w*.095),'#985a4928',false);
}
function cozyFurniture(k,o,moving,vector){
  const [,kind,w,h]=defs[k];
  if(moving&&k==='swing')return dr(-43,-175,86,10,5,'#edbd90')+pair(()=>dl('M39 -168L88 -3',dollInk,12)+dl('M39 -168L88 -3','#f0be91',7));
  const shadow=bedroomShadow(k,w);
  const size={rug:[270,94],table:[142,96],wardrobe:[149,174],shelf:[172,130],book:[42,49],bed:[208,146],fridge:[120,176],toybox:[118,87],sink:[123,138]}[k]||[w,h];
  const [width,height]=size;
  return shadow+artSprite('furniture/'+k,-width/2,k==='rug'?-height/2:-height,width,height,vector,'none');
}

function cafeCustomer(i,node,o,active){
  const a=normalizeAppearance({skin:[4,2,0][i-3],hair:[3,0,5][i-3],hairColor:[0,5,4][i-3],eyes:active?1:0,
    top:13,outfit:i,eyewear:i===4?2:0,blush:2});
  const tag=o.table===i?dr(-84,-162,168,31,14,active?'#fff2b7':'#fffaf0',1.8)+
    '<text y="-142" text-anchor="middle" font-size="13" font-weight="bold">'+safeText(o.name)+'</text>':'';
  return group('translate('+node.x+' '+node.y+')',group('translate(-18 -30) scale(.55)',avatar(a,{seated:true}))+
    decor('table',-53,-65,110,76)+tag+dr(-38,0,76,22,9,active?'#ffe5a9':'#fff6ee',1.5)+
    '<text y="15" text-anchor="middle" font-size="13" font-weight="bold">'+node.label+'</text>',
    'data-product="job'+i+'" role="button" tabindex="0" aria-label="'+node.label+'"');
}
