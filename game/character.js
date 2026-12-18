// Joint positions use the same ground origin as furniture, held props and network avatars.
const group = (transform, body, attrs='') => `<g transform="${transform}" ${attrs}>${body}</g>`;
const pair = fn => [-1,1].map(sign => group('scale('+sign+' 1)',fn(sign))).join('');
const accessoryTexture = (key,i,x,y,w,h) => artSprite(cosmeticArtPath(key,i),x,y,w,h,'','none');

// Each pair in the catalogue is a single drawing. Isolate the front shoe at
// the seam in that drawing, then attach it to the ankle so both feet can move.
const shoeCuts=[
  [86,49,'M55 0L46 12L40 17L37 30L37 49',49,20],
  [90,51,'M57 0L52 14L43 21Q33 28 34 51',56,21],
  [82,65,'M48 0L46 29Q34 37 34 65',48,30],
  [91,50,'M57 0L57 11L47 21L37 28L35 50',56,18],
  null,
  [90,50,'M52 0L46 14L42 19L41 50',49,23],
  [89,49,'M58 0L52 16L43 24L37 49',52,19],
  [95,50,'M59 0L56 14L45 23L38 50',57,23],
  [84,59,'M47 0L46 31Q34 39 33 59',51,28]
];
shoeCuts[4]=shoeCuts[1];
function dollShoe(a){
  const [w,h,,span,height]=shoeCuts[a.shoes];
  const art=fabric('shoes',a.shoes,0,0,w,h,a.shoeColor);
  return group('translate(-14 5) scale('+(-33/span)+' '+(height/h)+') translate('+(-w)+' '+(-h)+')',
    '<g clip-path="url(#toe'+a.shoes+')">'+art+'</g>');
}
function installPalette() {
  const marks = (colors,prefix) => colors.map((c,i) => `
    <linearGradient id="${prefix}${i}" x2="0%" y2="100%">
      <stop stop-color="${cityTint(c,18)}"/><stop offset=".55" stop-color="${c}"/>
      <stop offset="1" stop-color="${cityTint(c,-19)}"/>
    </linearGradient>`).join('');
  // Blend fabric colour into the midtones, keeping the original seams and outlines.
  const dyes = outfits.map((c,i) => {
    const channels = c.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
    return `<filter id="dye${i}" color-interpolation-filters="sRGB">
      <feComponentTransfer>${channels.map((k,j)=>`<feFunc${'RGB'[j]} type="table"
        tableValues="0 .21 .36 ${.20+.44*k} ${.14+.72*k} ${.16+.84*k}"/>`).join('')}</feComponentTransfer>
    </filter>`;
  }).join('');
  document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>${shoeCuts.map(([w,h,cut],i)=>'<clipPath id="toe'+i+'"><path d="'+cut+'H'+w+'V0Z"/></clipPath>').join('')}
    ${marks(skins,'skin')}${marks(hairColors,'hair')}${marks(outfits,'cloth')}${dyes}
    <radialGradient id="cheek"><stop stop-color="#ff7e8a" stop-opacity=".72"/>
    <stop offset="1" stop-color="#ff8c88" stop-opacity="0"/></radialGradient>
    <clipPath id="leg-left"><rect x="-35" y="-54" width="35.4" height="57"/></clipPath>
    <clipPath id="leg-right"><rect x="-.4" y="-54" width="35.4" height="57"/></clipPath>
    <clipPath id="shortSleeve"><path d="M-40 -87H40V-62L23 -57V-41H-23V-57L-40 -62Z"/></clipPath>
    <clipPath id="longSleeve"><path d="M-40 -87H40V-47L23 -49V-40H-23V-49L-40 -47Z"/></clipPath>
    </defs></svg>`);
}

function dollHair(a) {
  const h=a.hair, c='url(#hair'+a.hairColor+')', dark=cityTint(hairColors[a.hairColor],-20);
  let back=de(0,-130,51,42,c), sides='';
  const bangs=[
    'Q31 -120 23 -141Q6 -124 -18 -134Q-26 -123 -49 -118',
    'Q31 -120 16 -143Q6 -122 -13 -136Q-26 -118 -49 -118',
    'Q25 -122 9 -146Q-8 -123 -32 -130L-49 -118',
    'Q24 -119 10 -142Q-6 -128 -22 -135Q-33 -119 -49 -118',
    'Q19 -121 0 -146Q-19 -121 -49 -118',
    'Q22 -116 13 -144Q-7 -119 -26 -132L-49 -118',
    'Q25 -120 16 -141C19 -125 -9 -123 -11 -144Q-27 -119 -49 -118',
    'L36 -136L31 -126L15 -128L12 -143L8 -128L-14 -128L-18 -143L-23 -127L-36 -127L-39 -136L-49 -118',
    'Q32 -114 17 -140Q13 -129 -7 -129L-6 -137Q-20 -118 -49 -118',
    'Q26 -116 8 -144Q-7 -123 -26 -131L-49 -118',
    'C33 -141 24 -123 19 -141Q15 -149 4 -145C-8 -116 -37 -144 -36 -120L-49 -118',
    'Q23 -119 -9 -151Q-13 -124 -49 -118'
  ];
  if(h===6||h===10||h===11){
    const waves='M-47 -138C-53 -116 -77 -110 -63 -91Q-73 -63 -51 -53Q-24 -39 -11 -55Q6 -43 25 -55Q50 -40 61 -63Q76 -76 62 -92Q75 -103 58 -118L45 -144Z';
    back=group('translate(0 -127) scale(1 '+(h===10?.77:1)+') translate(0 127)',dp(waves,c)+
      pair(()=>dl('M45 -116C42 -95 63 -92 51 -78Q41 -67 50 -62',dark,3)));
  }else if(h===1) back=dp('M-49 -132Q-57 -97 -57 -54Q-49 -48 -27 -52H44Q58 -50 56 -61L49 -135Z',c);
  else if(h===3) back=dp('M-46 -139L-58 -96Q-62 -76 -36 -81Q-21 -67 -7 -79H36Q65 -75 56 -101L46 -141Z',c);
  else if(h===2||h===5) back=(h===2?de(0,-166,25,20,c):pair(()=>de(42,-158,18,18,c)+dl('M38 -171Q47 -167 48 -161','#ffffff30',3)))+back;
  else if(h===4) sides=pair(()=>[0,1,2,3].map(i=>de(44+Math.sin(i)*3,-94+12*i,10-i*.8,10,c,2.3)).join('')+dr(37,-54,14,6,3,'#f9a3b2',2));
  else if(h===9) back=dp('M32 -150Q45 -190 66 -160C83 -138 57 -96 77 -92Q54 -74 50 -107L39 -143Z',c)+back;
  const cap=h===8?'M-49 -118Q-62 -128 -53 -147L-61 -155Q-44 -152 -31 -166Q-12 -182 10 -172Q29 -167 42 -177Q45 -164 40 -160Q61 -146 49 -118':
    h===0?'M-49 -118Q-54 -131 -51 -141Q-57 -137 -58 -155Q-46 -152 -32 -160C-7 -182 20 -174 32 -158Q56 -152 49 -118':
    'M-49 -118C-53 -146 -29 -174 -2 -174Q40 -174 49 -130L49 -118';
  const front=dp(cap+bangs[h]+'Z',c)+dl('M-34 -148Q-27 -157 -18 -159 M-12 -161L-9 -162','#fff4e626',4);
  return {back:back+sides,front,reverse:de(0,-129,51,45,c)+dl('M-35 -150Q-26 -160 -19 -160','#ffffff24',4)};
}

function dollFace(a,sleeping) {
  const e=sleeping?3:a.eyes;
  const eyes=pair(sign=>{
    if(e===1||e===2&&sign<0) return dl('M11 -111Q19 -124 27 -111',dollInk,3.4);
    if(e===3) return dl('M12 -114Q19 -107 27 -114',dollInk,3.1);
    if(e===4) return heart(19,-109,.55,'#e05f7e');
    const wide=e===5, r=wide?6.2:4.6;
    return de(19,-114,r,wide?7.6:6,dollInk,0)+de(18,-117,1.35,1.35,'#fff4e6',0)+
      (a.style===0?dl('M22 -117L25 -119',dollInk,1.6):'');
  });
  const cheek=pair(()=>de(29,-104,a.blush===3?17:13,7,'url(#cheek)',0));
  let smile=dl('M-5 -101Q0 -95 5 -101',dollInk,2.25);
  if([1,4].includes(e)) smile=dp('M-6 -102Q0 -101 6 -102Q6 -93 0 -93Q-6 -93 -6 -102Z','#ed9195',2);
  if(e===5||e===3) smile=de(0,-99,3,3.6,'#ea9092',1.8);
  if(e===6||e===7) smile=dl('M-5 -98Q0 -103 5 -98');
  if(e===8) smile=dl('M-6 -100Q-2 -96 0 -100Q2 -96 6 -100');
  return pair(()=>dl(e===7?'M11 -123L26 -128':e===6?'M12 -128L26 -124':'M12 -124Q18 -128 25 -125',dollInk,2))+
    '<g class="lashes">'+eyes+'</g>'+dl('M-2 -107Q0 -109 2 -107','#a25f50',1.9)+
    '<g opacity="'+[.36,.54,.82,.99,.68,.64][a.blush]+'">'+cheek+'</g>'+
    (a.blush===5?pair(()=>heart(31,-102,.26,'#ec7083')):'')+
    (e===9||a.blush===4?pair(()=>de(28,-105,1,1,'#ac6a53',0)+de(32,-102,1,1,'#ac6a53',0)+de(36,-105,1,1,'#ac6a53',0)):'')+smile;
}

// Older saves use a single accessory slot. New slots can be mixed and take priority.
function clothesLayers(a) {
  const h=a.headwear||({1:1,4:8,7:3,9:6}[a.accessory]||0);
  const b=a.bagwear||({2:4,10:1}[a.accessory]||0);
  const e=a.eyewear||(a.accessory===3?2:0);
  const j=a.jewelry||({5:2,8:1}[a.accessory]||0);
  const hatBoxes=[null,[19,-176,49,39],[24,-159,35,23],[-46,-185,94,44],[-65,-190,130,51],
    [-72,-187,144,131],[-58,-178,116,51],[-52,-178,104,55],[-67,-185,134,92],[21,-154,30,16],[-48,-192,104,55]];
  let hat=h?accessoryTexture('headwear',h,...hatBoxes[h]):(a.accessory===6?dollAccessory(a):'');
  const glasses=e?accessoryTexture('eyewear',e,...(e===4?[-39,-109,78,27]:e===2?[-44,-125,88,23]:[-45,-127,90,27])):'';
  const necklace=j?accessoryTexture('jewelry',j,...[[],[-44,-44,16,15],[-18,-84,36,28],[8,-72,14,17],[-16,-84,32,33]][j]):'';
  let bag='',pack='';
  if(b===1||b===2){
    pack=accessoryTexture('bagwear',b,5,-78,43,53);
    bag=pair(()=>dl('M20 -80L26 -54','#68423a',5)+dl('M20 -80L26 -54','#f5bcae',2.5));
  }else if(b) bag=dl('M20 -79L-26 -37','#674238',5)+dl('M20 -79L-26 -37','#ffcfbf',2.6)+accessoryTexture('bagwear',b,-43,-58,36,39);
  return {hat,glasses,necklace,bag,pack};
}

function fabric(key,i,x,y,w,h,color) {
  const sprite=accessoryTexture(key,i,x,y,w,h);
  return color===10?sprite:`<g filter="url(#dye${color})">${sprite}</g>`;
}
function fittedTop(a) {
  const t=a.top;
  if(!ART_PATHS.top[t]||t===1||t===10) return dollTop(a);
  const short=[2,5,6,11,13].includes(t);
  return `<g clip-path="url(#${short?'short':'long'}Sleeve)">`+
    fabric('top',t,-36,-91,72,56,a.outfit)+'</g>';
}
function fittedSkirt(a) {
  if(dressCovers(a)||![0,4,8].includes(a.bottom))return '';
  return fabric('bottom',a.bottom,-34,-48,68,a.bottom===8?29:33,a.bottomColor);
}

function avatar(input=state.appearance,pose={}) {
  const a=normalizeAppearance(input), hair=dollHair(a), sk='url(#skin'+a.skin+')', wear=clothesLayers(a);
  const arm=(side,d)=>{
    if(d)return posedArm(side,d,sk);
    return `<g data-arm="${side}">`+group('scale('+(side==='left'?-1:1)+' 1)',
      dp('M19 -80Q31 -80 35 -68L43 -48C49 -32 31 -29 27 -41L17 -63Z',sk)+
      dp('M18 -81Q29 -82 35 -69L38 -63L23 -56L17 -63Z','url(#cloth'+a.outfit+')',2.4))+'</g>';
  };
  const head=pair(()=>de(44,-109,8,10,sk))+dp('M-44 -123Q-43 -159 0 -160Q43 -159 44 -123C46 -91 28 -86 0 -86C-28 -86 -46 -91 -44 -123Z',sk)+
    '<g class="face-features">'+dollFace(a,pose.asleep)+wear.glasses+'</g>'+hair.front;
  const torso=dr(-9,-96,18,23,7,sk)+(!pose.left?arm('left'):'')+(!pose.right?arm('right'):'')+
    fittedSkirt(a)+fittedTop(a)+wear.necklace+wear.bag;
  const front=group('translate(0 0)',head,'class="front-view"')+
    group('translate(0 0)',hair.reverse,'class="back-view"')+wear.hat;
  const action=(pose.prop||'')+(pose.left?arm('left',pose.left):'')+(pose.right?arm('right',pose.right):'');
  return (pose.seated?'':de(0,3,46,7,'#79484235',0))+
    '<g class="doll"><g class="breath"><g class="locks">'+hair.back+'</g>'+wear.pack+
    (!dressCovers(a)?dr(-22,-52,44,21,6,outfits[a.bottomColor],2):'')+
    dollLeg(a,'left',pose.seated)+dollLeg(a,'right',pose.seated)+
    '<g class="upper-body">'+torso+'<g class="head">'+front+'</g>'+action+'</g></g></g>';
}
function applyGait(el,direction,phase,moving) {
  const doll=el.querySelector('.doll');
  if(!doll)return;
  const dir=moving?direction:'front';
  if(doll.dataset.direction!==dir)doll.dataset.direction=dir;
  const beat=Math.sin(phase*14), bounce=Math.abs(beat);
  doll.setAttribute('transform',moving?`translate(0 ${-bounce*4}) rotate(${beat*2} 0 -50)`:'');
  for(const side of ['left','right']){
    const s=side==='left'?-1:1;
    const leg=doll.querySelector('[data-leg="'+side+'"]');
    leg?.setAttribute('transform',gaitTransform(direction,phase,side,moving));
    doll.querySelector('[data-arm="'+side+'"]')?.setAttribute('transform',moving?`rotate(${beat*14*s} ${s*22} -72)`:'');
  }
}

// The two starter outfits follow the front views on the character sheet.
function villageUniform(a){
  const dress=a.top===18, ink=dress?'#a36e56':'#866552';
  const pocket=dress?'#ffe9d3':'#fff7e8';
  return dp('M-24 -77Q0 -86 24 -77L25 -46H-25Z','url(#cloth'+a.outfit+')')+
    dl('M-10 -79Q0 -71 10 -79','#fff1dc',2.6)+
    pair(()=>dp('M11 -82L18 -81L18 -56H11Z',pocket,2))+
    dp(dress?'M-20 -64H20L30 -28Q0 -23 -30 -28Z':'M-20 -64H20L24 -40Q0 -38 -24 -40Z',pocket,2.4)+
    pair(()=>de(14,-62,2.7,2.7,'#fac572',1.7))+
    dr(-10,-57,20,12,3,dress?'#ffe1c2':'#f6e9dc',1.3)+
    dl(dress?'M-25 -36Q0 -33 25 -36':'M-23 -43Q0 -41 23 -43',ink,1.6);
}

function dollLeg(a,side,seated){
  const sign=side==='left'?-1:1, x=sign*14, t=a.bottom;
  const skin='url(#skin'+a.skin+')', color=outfits[a.bottomColor];
  let leg=group('translate('+x+' 0)',seated?
    dp('M-8 -39Q-16 -27 -13 -13L-10 -6H10L9 -18L12 -39Z',skin):
    dp('M-9 -45H9V-8Q0 -4 -9 -8Z',skin));
  if(!dressCovers(a)){
    if([1,3,6].includes(t)){
      const w=t===3?62:55;
      leg='<g clip-path="url(#leg-'+side+')">'+fabric('bottom',t,-w/2,-49,w,41,a.bottomColor)+'</g>';
    }
    if(t===7)leg=group('translate('+x+' 0)',dr(-9,-45,18,38,4,color)+dl('M-5 -32L-5 -11','#fff4dc66',1.6));
    if([2,5,9].includes(t)){
      leg+='<g clip-path="url(#leg-'+side+')">'+fabric('bottom',t,-29,-48,58,33,a.bottomColor)+'</g>';
      if(t===5&&sign===1)leg+=accessoryTexture('headwear',2,-9,-41,18,12);
      if(t===9)leg+=dl('M'+sign*22+' -38l'+sign*4+' 11','#fff3e1',2.2);
    }
  }
  if(a.top===18)leg+=dr(x-10,-18,20,14,2,'#fff5eb',1.8);
  const shoe=group('translate('+(x+sign*2)+' -2) scale('+sign+' 1)',dollShoe(a));
  return '<g data-leg="'+side+'">'+leg+shoe+'</g>';
}
