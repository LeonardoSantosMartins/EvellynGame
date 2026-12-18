// Build the game's textures from the eight original sheets. Run from the repo root with pngjs 7.
const {PNG} = require('pngjs');
const fs = require('node:fs');
const manifest = require('../assets/manifest.json');
const sprites = [];
let source, sheet;
// Garments on the clothing sheet sit on a dress form. Keep the coordinate box
// unchanged for the rig, clearing the form at the collar, cuffs and hem.
const seams={
  basic_tee:[[28,0,30,16,40,19,52,16,55,0],[0,41,15,49,17,68,43,71,68,68,67,49,83,41]],
  cardigan:[[35,0,37,16,48,19,58,17,61,0],[0,65,20,77,45,82,75,80,93,66]],
  hoodie:[[34,0,37,13,46,18,57,12,57,0],[0,63,19,78,45,81,73,79,90,64]],
  blouse:[[29,0,31,14,42,20,51,14,54,0],[0,47,20,56,20,63,41,65,65,62,65,55,82,47]],
  collared_shirt:[[30,0,32,13,42,20,53,12,55,0],[0,71,26,78,45,79,68,76,84,70]],
  knit_sweater:[[35,0,38,16,50,16,60,16,63,0],[0,74,32,80,50,81,79,79,97,73]],
  overalls_top:[[31,0,33,19,45,22,54,19,58,0],[0,72,22,79,45,80,65,79,88,74]],
  striped_tee:[[29,0,32,15,44,19,56,16,57,0],[0,70,25,77,44,78,67,76,87,69]],
  bow_blouse:[[30,0,32,13,44,18,54,14,57,0],[0,44,17,55,18,73,43,75,68,74,69,55,88,45]],
  cute_jacket:[[31,0,34,16,45,25,53,16,56,0],[0,70,23,76,45,78,72,75,89,70]],
  shorts:[null,[0,51,22,58,46,59,71,58,93,51]],
  simple_skirt:[null,[0,51,23,57,47,59,75,57,95,50]],
  pleated_skirt:[null,[0,53,23,58,49,60,75,58,98,52]],
  male_front:[null,[0,191,120,191]]
};
function trimForm(png,name){
  const paths=seams[name];
  if(!paths)return;
  paths.forEach((path,bottom)=>{
    if(!path)return;
    for(let i=2;i<path.length;i+=2){
      const x1=path[i-2],y1=path[i-1],x2=path[i],y2=path[i+1];
      for(let x=x1;x<x2;x++){
        const edge=y1+(y2-y1)*(x-x1+.5)/(x2-x1);
        for(let y=0;y<png.height;y++){
          const coverage=Math.max(0,Math.min(1,bottom?edge-y:y+1-edge));
          png.data[(y*png.width+x)*4+3]*=coverage;
        }
      }
    }
  });
}

function read(name) {
  source = 'assets/references/' + name + '_sheet.png';
  sheet = PNG.sync.read(fs.readFileSync(source));
}

// Rectangles are absolute left, top, right, bottom on the art sheet (exclusive at right/bottom).
function row(dir, names, rects) {
  names.split(' ').forEach((name,i) => {
    const [x,y,r,b] = rects[i];
    const path = 'assets/'+dir+'/'+name+'.png';
    const png = new PNG({width:r-x,height:b-y});
    PNG.bitblt(sheet,png,x,y,r-x,b-y,0,0);
    if (dir.startsWith('characters/appearance/')) {
      // Previews end at the collar. Close the hem before tracing the silhouette.
      const a=png.data, w=png.width, h=png.height;
      let start=-1,end=-1;
      for(let j=h-1;j>=h-6;j--){
        for(let i=0;i<w;i++) if(a[(j*w+i)*4]<137){
          if(start===-1) start=i;
          end=i;
        }
        if(end-start>14){
          for(let i=start;i<=end;i++) a[(j*w+i)*4+1]=206;
          break;
        }
        start=-1;
      }
    }
    const frame = extract(png, name);
    trimForm(frame,name);
    fs.writeFileSync(path, PNG.sync.write(frame));
    sprites.push({path,source,width:frame.width,height:frame.height,type:'extracted_sprite'});
  });
}
function strip(dir,names,top,bottom,edges) {
  row(dir,names,edges.slice(1).map((end,i)=>[edges[i],top,end,bottom]));
}

read('furniture');
row('furniture','bed sofa bench chair gamerChair table counter sink',[
  [253,131,435,263],[435,148,633,252],[633,177,758,250],[760,142,843,249],
  [850,106,960,243],[986,152,1119,248],[1124,155,1303,245],[1309,119,1428,250]]);
row('furniture','shelf wardrobe fridge stove lamp mirror picture',[
  [283,355,451,471],[485,341,623,488],[663,337,773,485],[811,373,937,484],
  [1005,365,1099,480],[1140,350,1249,481],[1286,346,1409,467]]);
strip('furniture','rug teddy book toybox',580,694,[260,423,517,608,722]);
strip('furniture','plant tree swing curtain window',571,697,[752,852,976,1111,1291,1423]);

read('world');
strip('world/buildings','home beach farm country apartment party',94,244,[245,447,628,824,1027,1236,1433]);
strip('world/buildings','cafeWork flowerWork produce furnitureShop clothesShop petShop marketWork',288,442,[244,416,582,743,912,1090,1259,1438]);
strip('world/props','tree_round tree_pink tree_tall palm apple_tree',539,632,[244,327,417,479,557,634]);
strip('world/props','bush_small bush_flower bush_tall flower_patch hedge rock',667,712,[249,314,381,448,511,572,629]);
strip('world/props','street_lamp banner signpost notice_board trash_bin mailbox',537,619,[665,717,789,864,947,1006,1062]);
strip('world/props','bench planter_box planter_pot fence hedge_fence bicycle',650,710,[654,735,801,857,928,997,1072]);
strip('world/props','cloud_small cloud_large sun',543,600,[1104,1199,1342,1412]);
strip('world/props','shrub flowers grass sign_board',630,697,[1086,1180,1269,1341,1429]);

read('items');
strip('items','coffee_beans milk chocolate flour egg butter bread rice beans',127,224,[287,417,530,659,783,912,1040,1172,1296,1421]);
strip('items','fish beef chicken carrot tomato lettuce cheese',269,361,[288,445,603,768,914,1057,1230,1370]);
strip('items','espresso cappuccino hot_chocolate cupcake cake_slice croissant',459,561,[275,368,465,560,640,729,826]);
strip('items','bouquet flower_bundle',458,574,[856,976,1073]);
strip('pets','slime_classic slime_blossom slime_star',468,562,[1108,1212,1320,1429]);
strip('work','box_crate clipboard cashier_tray backpack shopping_bag coins gift_box work_basket',665,774,[287,427,550,704,851,995,1124,1262,1408]);

read('characters');
strip('characters/turnarounds','male_front male_three_quarter male_side male_back',165,368,[314,456,605,741,879]);
strip('characters/turnarounds','female_front female_three_quarter female_side female_back',506,714,[295,459,609,750,895]);
strip('characters/expressions','happy neutral surprised sleepy',166,266,[935,1054,1177,1301,1420]);
strip('characters/expressions','sad excited angry shy',321,421,[935,1054,1177,1301,1420]);

read('appearance');
const face='characters/appearance/';
strip(face+'hair_previews','short bob long_straight long_wavy twin_buns side_ponytail',156,273,[480,582,694,799,921,1026,1130]);
strip(face+'hair_previews','high_ponytail low_ponytail braids curly_medium fluffy_short layered_long',325,448,[477,588,690,790,911,1019,1127]);
const heads=[19,95,166,237,307,377,450];
strip(face+'skin','pale light beige tan caramel deep',224,313,heads);
strip(face+'eyes','round oval upturned downturned smiling sparkle',416,506,heads);
strip(face+'mouth','neutral small_smile open_smile surprised flat wavy',615,705,heads);
strip(face+'blush','none light normal wide freckle heart',823,917,heads);
strip('characters/presets','casual_student cozy_home garden_helper rainy_day trendy_pink soft_minimal',748,923,[480,583,701,822,929,1047,1155]);

read('clothing');
strip('characters/presets','school_casual home_cozy cafe_worker flower_helper',154,361,[517,651,789,922,1060]);
strip('characters/presets','rainy_outfit beach_day party_outfit elegant_premium',420,638,[515,642,786,921,1051]);
strip('characters/clothing/tops','basic_tee cardigan hoodie blouse collared_shirt',151,241,[32,122,221,316,406,497]);
strip('characters/clothing/tops','knit_sweater overalls_top striped_tee bow_blouse cute_jacket',286,376,[17,123,218,313,406,500]);
strip('characters/clothing/bottoms','shorts simple_skirt pleated_skirt jeans',505,586,[31,142,260,382,485]);
strip('characters/clothing/bottoms','wide_pants pajama_pants overalls_bottom rain_pants',629,722,[35,140,259,380,483]);
strip('characters/clothing/shoes','sneakers flats boots rain_boots',827,892,[31,142,258,371,476]);
strip('characters/clothing/shoes','sandals house_slippers loafers platform_shoes',926,982,[30,139,253,368,480]);

read('accessories');
const acc='characters/accessories/';
strip(acc+'head','big_bow mini_bow beret straw_hat rain_hood',131,236,[42,178,294,435,583,714]);
strip(acc+'head','flower_crown headband cat_ear_headset hair_clip beanie',270,367,[25,178,308,450,578,709]);
strip(acc+'face','glasses_round glasses_square glasses_oversized blush_sticker',144,210,[767,917,1085,1263,1409]);
strip(acc+'face','star_cheeks freckles heart_bandage face_mask',280,349,[793,910,1081,1249,1415]);
strip(acc+'bags','backpack mini_backpack tote heart_crossbody picnic_basket market_basket satchel work_apron',475,577,[16,112,194,275,362,452,542,630,706]);
strip(acc+'extras','bracelet necklace charm_pin brooch ribbon_tie flower_pin socks gloves',486,578,[731,819,901,985,1069,1157,1239,1343,1435]);
strip('work','work_badge keyring shopping_bag_cart gift_box_bow phone trade_pouch',693,791,[44,133,240,344,452,533,652]);

read('ui');
row('ui','map decorate backpack interact stop multiplayer rp',[
  [312,449,365,500],[412,453,477,496],[515,445,578,499],[627,454,677,497],
  [734,455,778,496],[830,454,890,497],[931,453,997,501]]);
strip('ui/needs','life hunger energy fun',318,365,[1058,1140,1240,1331,1418]);
strip('ui/needs','hygiene thirst bathroom social',410,461,[1066,1140,1240,1331,1418]);
strip('ui/map_pins','home shop restaurant minigame social event',870,936,[281,336,391,446,501,556,611]);

// Flood only the paper touching the outside. Cream and white fills stay opaque.
// Remove disconnected type, highlights and sheet registration marks before packing.
function extract({data,width:w,height:h}, name) {
  const n=w*h, seen=new Uint8Array(n);
  const paper=i=>{
    const j=i*4, r=data[j], g=data[j+1], b=data[j+2];
    return r>227 && g>209 && b>198 && Math.max(r,g,b)-Math.min(r,g,b)<55;
  };
  function flood(start,accept) {
    const list=[];
    function visit(i){
      if(i>=0 && i<n && !seen[i] && accept(i)){seen[i]=1;list.push(i);}
    }
    visit(start);
    for(let k=0;k<list.length;k++){
      const i=list[k];
      if(i%w) visit(i-1);
      if(i%w<w-1) visit(i+1);
      visit(i+w);visit(i-w);
    }
    return list;
  }
  for(let i=0;i<n;i++){
    if(i<w||i>=n-w||i%w===0||i%w===w-1||name.startsWith('glasses_')||['bracelet','necklace','heart_crossbody','swing','fence'].includes(name)) {
      flood(i, name==='interact' ? j=>data[4*j]>228 && data[4*j+1]>162 : paper);
    }
  }
  // The face opening is gold on the flat sample, but transparent when worn.
  if(name==='rain_hood')flood(65+66*w,i=>data[i*4]>142&&data[i*4+1]>104);
  const parts=[];
  for(let i=0;i<n;i++) if(!seen[i]) parts.push(flood(i,()=>true));
  const largest=Math.max(...parts.map(p=>p.length));
  if(!largest) throw Error('Empty texture '+name);
  const multiple=['coins','gloves','socks','star_cheeks','fence','freckles','blush_sticker'];
  const pixels=parts.filter(p=>(name!=='blush_sticker'||p[0]/w>10)&&p.length>=largest*(multiple.includes(name)?.075:.13)).flat();
  let x0=w,y0=h,x1=0,y1=0;
  for(const i of pixels) {
    const x=i%w,y=Math.floor(i/w);
    x0=Math.min(x,x0); y0=Math.min(y,y0); x1=Math.max(x,x1); y1=Math.max(y,y1);
  }
  const out=new PNG({width:x1-x0+1,height:y1-y0+1});
  for(const i of pixels){
    const dest=i%w-x0+(Math.floor(i/w)-y0)*out.width;
    data.copy(out.data,dest*4,i*4,i*4+4);
    if(name.startsWith('glasses_')){
      // Remove the pale paper matte from antialiased edges over darker skin.
      const alpha=Math.min(1,Math.max(0,(236-data[i*4+1])/165));
      if(alpha<1)out.data.set([88,57,45,Math.round(alpha*255)],dest*4);
    }
  }
  return out;
}
const refs=manifest.assets.filter(a=>a.path.startsWith('assets/references/'));
manifest.assets=[...sprites,...refs];
manifest.missing=[];
manifest.notes='Game sprites compiled from the original sheets by tools/sprites.cjs. Room and location mockups are for reference only.';
fs.writeFileSync('assets/manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(sprites.length+' sprites, '+refs.length+' mockups');
