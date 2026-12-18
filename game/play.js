const logo='<span class="brand">evellyn<span>♡</span>game</span>';
const spriteIcon = (key,size=25) => `<img class="icon" width="${size}" height="${size}" src="./assets/${key}.png" alt="" draggable="false">`;
const looks = [
  {hair:6,top:18,outfit:0,shoes:0,shoeColor:10,headwear:1,eyewear:1},
  {hair:6,top:0,outfit:0,shoes:0,shoeColor:0,headwear:1,eyewear:1},
  {hair:3,top:13,outfit:10,bottom:0,bottomColor:13,shoes:1,shoeColor:10},
  {hair:1,top:2,outfit:10,bottom:2,bottomColor:4,shoes:1,shoeColor:0,headwear:2},
  {hair:0,top:19,outfit:4,bottom:1,bottomColor:13,shoes:1,shoeColor:10,eyewear:1},
  {hair:0,top:6,outfit:10,bottom:2,bottomColor:13,shoes:1,shoeColor:10,eyewear:2},
  {hair:0,top:13,outfit:4,bottom:1,bottomColor:4,shoes:1,shoeColor:10},
  {hair:3,top:2,outfit:10,bottom:1,bottomColor:13,shoes:1,shoeColor:4,eyewear:1}
];

function chooseName(){
  if(activity)return;
  const fresh=!playerName();
  let style=fresh?0:state.appearance.style, look=0, skin=fresh?4:state.appearance.skin;
  let color=fresh?1:state.appearance.hairColor;
  const swatches=(key,values,colors,names)=>values.map((v,i)=>
    `<button data-${key}="${v}" style="--color:${colors[v]}" aria-label="${names[i]}" title="${names[i]}"></button>`).join('');
  const entry=`<label for="nameEntry">Seu nome</label><input id="nameEntry" class="mp-input" maxlength="24" autocomplete="off" placeholder="Evellyn">
    <div id="nameError" role="alert"></div>`;
  if(fresh){
    modal('Crie seu personagem',`
      <div id="village">
        <div class="petals">${Array.from({length:14},(_,i)=>`<i style="left:${i*7}%;animation-delay:-${i*2.43}s;animation-duration:${9+i%5}s"></i>`).join('')}</div>
        <button class="music" data-music></button>
        <div id="model">
          <button id="prevLook" aria-label="Visual anterior">‹</button>
          <svg id="namePreview" viewBox="-89 -195 178 212"></svg>
          <button id="nextLook" aria-label="Próximo visual">›</button>
        </div>
        <section id="create">
          ${spriteIcon('characters/accessories/head/big_bow',72)}
          ${logo}
          <h1>Crie seu personagem</h1>
          ${entry}
          <div class="styles">
            <button id="nameFemale">Feminino</button><button id="nameMale">Masculino</button>
          </div>
          <div class="palette"><b>Pele</b>${swatches('skin',[4,0,1,5,2,3],skins,['Clara','Pêssego','Bege','Dourada','Caramelo','Escura'])}</div>
          <div class="palette"><b>Cabelo</b>${swatches('color',[5,1,0,2,3,4],hairColors,['Preto','Castanho','Ruivo','Loiro','Rosa','Lilás'])}</div>
          <button id="confirmName">Entrar na vila <span>➜</span></button>
        </section>
      </div>`);
    $('overlay').classList.add('welcome');
    sound.refresh();
  }else{
    modal('Meu personagem',`<svg id="namePreview" width="130" viewBox="-90 -195 180 210">${avatar()}</svg>${entry}
      <p>Seus amigos verão esse nome durante as visitas.</p><button id="confirmName">Salvar nome</button>`);
  }
  $('close').hidden=fresh;
  $('nameEntry').value=playerName();
  function appearance(){
    return normalizeOwnedAppearance({...STARTER_APPEARANCE,...looks[style*4+look],style,skin,hairColor:color,blush:2});
  }
  function preview(){
    $('namePreview').innerHTML=avatar(appearance());
    for(const b of $('create').querySelectorAll('button:not(#confirmName)')){
      const selected=b.id==='nameFemale'?style===0:b.id==='nameMale'?style===1:
        Number(b.dataset.skin)===skin||Number(b.dataset.color)===color;
      b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
    }
  }
  if(fresh){
    $('village').onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.id==='confirmName'||b.hasAttribute('data-music'))return;
      if(b.id==='prevLook'||b.id==='nextLook')look=(look+(b.id==='prevLook'?3:1))%4;
      if(b.id==='nameFemale'||b.id==='nameMale'){style=Number(b.id==='nameMale');look=0;}
      if(b.dataset.skin)skin=+b.dataset.skin;
      if(b.dataset.color)color=+b.dataset.color;
      preview();
    };
    preview();
  }
  function commit(){
    const name=cleanName($('nameEntry').value)||(fresh?'Evellyn':'');
    if(!name){$('nameError').textContent='Escolha um nome para continuar.';return;}
    state.characterName=name;
    if(fresh)state.appearance=appearance();
    $('close').hidden=false;
    close();changed();sound.play('success');
    toast('Olá, '+name+'! '+(fresh?'Abra o diário para ver as tarefas de hoje.':''));
  }
  $('confirmName').onclick=commit;
  $('nameEntry').onkeydown=e=>{if(e.key==='Enter')commit();};
}

const tasks = {
  dress:['Mude o visual','Escolha outra peça ou cor no guarda-roupa.','characters/accessories/head/big_bow'],
  play:['Hora de brincar','Abrace o ursinho ou use o balanço no quintal.','furniture/teddy'],
  stars:['Colete 5 estrelas','Abra Brincar e pegue cinco estrelas em uma rodada.','ui/needs/fun'],
  cook:['Prepare uma receita','Toque no fogão da cozinha. Compre ingredientes no mercado.','items/cake_slice'],
  bath:['Banho de espuma','Use a banheira do banheiro.','ui/needs/hygiene'],
  job:['Faça uma entrega','Conclua um pedido na cafeteria, floricultura ou depósito.','work/box_crate'],
  sleep:['Tire uma soneca','Toque na cama do quarto e descanse.','furniture/bed'],
  eat:['Faça um lanche','Coma um cupcake ou um prato da cozinha.','items/cupcake']
};
function today(){
  const d=new Date(), key=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
  if(state.diary?.date!==key){
    const rotation=state.diary?d.getDay()%3:0;
    state.diary={date:key,list:[['dress','play','stars'],['bath','cook','sleep'],['job','eat','stars']][rotation],done:[],claimed:false};
  }
  return state.diary;
}
function markTask(id){
  const day=today();
  if(!day.list.includes(id)||day.done.includes(id))return;
  day.done.push(id);history=[];
  burst('✓ '+tasks[id][0]);
  updateJournal();
  save(true);
}
function updateJournal(){
  const day=today(),button=$('journal');
  button.dataset.count=day.claimed?'✓':day.done.length===3?'!':day.done.length+'/3';
  button.classList.toggle('ready',!day.claimed&&day.done.length===3);
}
function journal(){
  if(activity)return;
  const d=today();
  modal('Meu diário',`<div class="journal-head">${spriteIcon('work/gift_box',55)}
      <div><b>Tarefas de hoje</b><br>Complete as três para ganhar 60 moedas e 25 XP.</div></div>
    ${d.list.map(id=>{
      const [title,hint,icon]=tasks[id],done=d.done.includes(id);
      return `<div class="quest ${done?'done':''}">${spriteIcon(icon,42)}<div><b>${title}</b><small>${hint}</small></div>
        <span>${done?'✓':'♡'}</span></div>`;
    }).join('')}
    <button id="claim" ${d.claimed||d.done.length<3?'disabled':''}>${d.claimed?'Presente recebido':d.done.length===3?'Receber presente':'Concluídas · '+d.done.length+'/3'}</button>`);
  $('claim').onclick=()=>{
    if(today()!==d||d.claimed||d.done.length<3)return;
    d.claimed=true; history=[];close();gain([],60,25);sound.play('gift');burst('+60 moedas  ★  +25 XP');
  };
}
function burst(message){
  const el=document.createElement('div');
  el.className='reward';el.textContent=message;
  document.body.append(el);setTimeout(()=>el.remove(),2100);
}
function starGame(){
  if(activity||editing||jobBusy)return;
  modal('Chuva de estrelas',`<p>Toque nas estrelas antes que caiam. Cada uma vale 3 moedas e 2 XP.</p>
    <div class="scores"><b id="time">20 s</b><b id="score">0 estrelas</b><b>Recorde · ${Number(state.starBest)||0}</b></div>
    <div class="starfield" id="field"><button id="start">Começar</button></div>`);
  $('start').onclick=()=>{
    const field=$('field');field.replaceChildren();
    let score=0,elapsed=0,last=performance.now(),next=0;
    function spawn(){
      const star=document.createElement('button');
      star.dataset.star='';star.setAttribute('aria-label','Pegar estrela');
      star.innerHTML=spriteIcon('ui/needs/fun',38);
      star.style.left=(Math.random()*(field.clientWidth-50))+'px';
      star.dataset.at=elapsed;
      star.onclick=()=>{
        if(!star.isConnected)return;
        star.remove();sound.play('star');score++;$('score').textContent=score+(score===1?' estrela':' estrelas');
      };
      field.append(star);
    }
    gameTimer=setInterval(()=>{
      const t=performance.now();
      if(!document.hidden)elapsed+=Math.min(100,t-last);
      last=t;
      if(elapsed>=20000){
        clearInterval(gameTimer);gameTimer=null;
        state.starBest=Math.max(Number(state.starBest)||0,score);
        history=[];gain([0,-4,-5,Math.min(40,score*5),0],score*3,score*2);
        if(score>=5)markTask('stars');
        sound.play('success');
        $('time').textContent='0 s';
        field.innerHTML=`<div>${spriteIcon('work/coins',65)}<h3>+${score*3} moedas e +${score*2} XP</h3>
          <button id="again">Jogar de novo</button> <button id="finish">Voltar</button></div>`;
        $('again').onclick=starGame;$('finish').onclick=close;return;
      }
      $('time').textContent=Math.ceil(20-elapsed/1000)+' s';
      if(elapsed>=next){spawn();next+=800-elapsed*.018;}
      for(const star of field.querySelectorAll('[data-star]')){
        const p=(elapsed-star.dataset.at)/(3000-star.dataset.at*.06);
        star.style.top=(p*field.clientHeight-32)+'px';
        if(p>=1.1)star.remove();
      }
    },33);
  };
}

function decorateHud(){
  renderCounters();
  const level=rankLevel();
  $('profileBtn').innerHTML=spriteIcon('ui/needs/fun',21)+' Nv. '+level;
  $('clock').innerHTML=spriteIcon(timeOfDay()==='day'?'world/props/sun':'furniture/lamp',21)+TIME_LABELS[timeOfDay()].split(' ').slice(1).join(' ');
  const button=(id,key,label)=>{$(id).innerHTML=spriteIcon(key,30)+'<span>'+label+'</span>';};
  button('worldMap','ui/map','Mapa');
  button('mode','ui/decorate',editing?'Terminar':'Decorar');
  button('backpack','ui/backpack','Mochila');
  button('wardrobe','characters/accessories/head/big_bow','Visual');
  button('journal','furniture/book','Diário');
  button('activity','ui/needs/fun','Brincar');
  button('touchInteract','ui/interact','Interagir');
  button('touchStop','ui/stop','Parar');
  button('multiplayer','ui/multiplayer','Multiplayer');
  button('socialBtn','ui/rp',socialIncoming?'Convite!':'Amigos');
  const navIcons={bedroom:isStore()?'world/buildings/home':'furniture/bed',kitchen:'furniture/stove',bathroom:'ui/needs/hygiene',garden:'furniture/plant',
    produce:'items/carrot',grains:'items/rice',meats:'items/beef',dairy:'items/milk',furnitureShop:'ui/decorate',decorShop:'furniture/picture'};
  for(const el of $('roomnav').children){
    const k=el.dataset.room;
    el.innerHTML=spriteIcon(navIcons[k]||'world/buildings/'+k,27)+'<span>'+el.textContent.replace(/^\S+ /,'')+'</span>';
    if(k===state.room)el.setAttribute('aria-current','location');
  }
  $('needs').innerHTML=NEED_LABELS.map((label,i)=>{
    const v=Math.round(state.stats[i]),name=label.replace(/^\S+ /,'');
    return `<button aria-label="${name} ${v}%" title="${name} · ${v}%" class="${v<=15?'low':''}">${needIcon(i,label)}
      <span>${v}%</span><div class="bar"><i style="width:${v}%;background:${NEED_COLORS[i]}"></i></div></button>`;
  }).join('');
  $('propertyBanner').hidden=!visiting()&&activeProperty()==='home';
  for(const id of ['activity','wardrobe','journal'])$(id).hidden=editing;
  $('stopAction').hidden=!(activity||jobBusy);
  $('mode').hidden=isStore()||visiting();
  $('wardrobe').hidden=editing||!canChangeClothes();
  $('activity').disabled=!!activity||!!jobBusy;
  $('journal').disabled=!!activity;
  $('scene').dataset.busy=String(!!jobBusy);
  updateJournal();
  sound.refresh();
}
$('journal').onclick=journal;
$('needs').onclick=openProfile;
$('stopAction').onclick=cancelActivity;
$('activity').onclick=starGame;
$('wardrobe').onclick=()=>{
  if(state.room==='clothesShop')return openDress('fitting');
  const o=state.rooms[state.room].find(o=>defs[o.type][5]==='dress');
  if(o)return interactWardrobe(o);
  const room=roomOrder.find(k=>state.rooms[k].some(o=>defs[o.type][5]==='dress'));
  if(!room)return toast('Coloque um armário ou espelho em casa para trocar de roupa.');
  switchRoom(room,0);
  if(state.room===room)interactWardrobe(state.rooms[room].find(o=>defs[o.type][5]==='dress'));
};
function walkToFloor(point){
  if(!canWalk())return;
  const p=nearestFree(point.x,point.y);
  if(!p)return;
  planApproach(p,'walk');
  if(approach){
    const mark=document.createElementNS(NS,'ellipse');
    for(const [k,v] of Object.entries({cx:p.x,cy:p.y,rx:17,ry:6,class:'target'}))mark.setAttribute(k,v);
    $('scene').append(mark);setTimeout(()=>mark.remove(),610);
  }
}

// Follow the action on tall phones, including when the player sits away from
// the furniture that started it. A full-room view lets players tap distant items.
const portrait=matchMedia('(max-width:740px) and (orientation:portrait)');
let wideRoom=false;
$('scene').insertAdjacentHTML('afterend','<button id="roomZoom" aria-label="Ver cômodo inteiro">⛶</button><div id="counters"></div>');
$('roomZoom').onclick=()=>{
  wideRoom=!wideRoom;
  $('roomZoom').setAttribute('aria-label',wideRoom?'Aproximar personagem':'Ver cômodo inteiro');
  $('roomZoom').textContent=wideRoom?'＋':'⛶';
  updateCamera();
};
function focusPoint(){
  if(activity?.type==='eat')return activity.seat||activity.returnPos;
  return activity?pos(activity.o):state.avatar;
}
function cameraCenter(){
  const view=$('scene').viewBox.baseVal;
  return view.x+view.width/2;
}
function updateCamera(){
  const svg=$('scene'), compact=portrait.matches&&!editing&&!isStore()&&!wideRoom;
  svg.classList.toggle('overview',!compact);
  const ratio=svg.clientHeight?svg.clientWidth/svg.clientHeight:900/480;
  const w=compact?Math.round(clamp(480*ratio,380,900)):900;
  const x=w===900?0:Math.round(clamp(focusPoint().x-w/2,0,900-w));
  const v=x+' 0 '+w+' 480';
  if(svg.getAttribute('viewBox')!==v)svg.setAttribute('viewBox',v);
}
window.addEventListener('resize',updateCamera);

function renderCounters(){
  $('roomZoom').hidden=!!activity||editing||isStore();
  const box=$('counters');
  box.replaceChildren();
  if(!isStore())return;
  if(isJob()){
    const order=orderForRoom(), i=expectedStation();
    box.innerHTML='<p>'+safeText(order.name)+' · '+jobProgress+'/3 · '+order.reward+' moedas</p>'+
      '<button data-counter="job'+i+'">'+(jobBusy?safeText(jobBusy.label)+'…':'Ir até '+workNodes()[i].label)+'</button>';
  }else if(state.room==='clothesShop'){
    box.innerHTML='<button data-counter="catalog">Catálogo</button><button data-counter="fitting">Provador</button>';
  }else{
    const pets=state.room==='petShop';
    box.innerHTML=(pets?Object.keys(SLIMES):STORE_ITEMS[state.room]).map(k=>{
      const p=pets?null:storeProduct(k);
      const label=pets?SLIMES[k].name:p.name+' · '+p.price;
      const art=pets?slimeArt(k):p.art;
      return '<button data-counter="'+k+'"><svg width="30" height="30" viewBox="'+(pets?'-28 -50 56 55':'-60 -84 120 88')+'">'+art+'</svg>'+safeText(label)+'</button>';
    }).join('');
  }
}
$('counters').onclick=e=>{
  const b=e.target.closest('[data-counter]');
  if(b&&isStore()&&!jobBusy)openProduct(b.dataset.counter);
};

let nextPetGreeting=0;
function petSlime(){
  if(!state.pet||!canWalk()||performance.now()<nextPetGreeting)return;
  nextPetGreeting=performance.now()+2300;
  sound.play('pet');
  gain([0,0,0,4,0,0,0,8]);
  const el=$('scene').querySelector('[data-local-pet]');
  if(el){
    el.insertAdjacentHTML('beforeend','<g class="pet-hearts">'+heart(0,-64,.75,'#fa6c9a')+
      heart(-16,-54,.36,'#ff9eb1')+heart(18,-54,.36,'#ff9eb1')+'</g>');
    const hearts=el.lastElementChild;
    setTimeout(()=>hearts.remove(),1700);
  }
  toast('Carinho no slime! +8 de socialização e +4 de diversão.');
}
$('scene').addEventListener('keydown',e=>{
  if(e.target.closest('[data-local-pet]')&&['Enter',' '].includes(e.key)){
    e.preventDefault();petSlime();
  }
});
