// Original looping scores, written in MIDI notes. Audio starts on a user gesture.
const sound = (() => {
  let ctx, music, effects, next=0, step=0, activeSong;
  const prefs={music:35,effects:62};
  try{
    const saved=JSON.parse(localStorage.getItem('evellyn-audio'));
    for(const k of Object.keys(prefs)) if(Number.isFinite(saved?.[k]))prefs[k]=clamp(saved[k],0,100);
  }catch{}
  const songs={
    day: {tempo:96, bass:[48,43,45,41,50,43,48,43], tune:[
      76,0,79,81,79,0,76,0, 74,0,71,0,67,0,0,0, 72,0,76,79,81,0,84,0, 81,0,79,0,77,0,0,0,
      74,76,77,0,81,0,77,0, 79,0,74,0,71,0,74,0, 76,0,79,0,72,0,0,0, 71,0,74,0,79,0,0,0]},
    night: {tempo:68,bass:[45,41,48,43,45,41,50,43],tune:[
      76,0,0,72,69,0,0,0, 72,0,0,69,65,0,0,0, 67,0,72,0,76,0,74,0, 71,0,0,0,0,0,0,0,
      69,0,72,0,76,0,0,79, 77,0,76,0,72,0,0,0, 69,0,0,72,74,0,0,0, 67,0,0,0,71,0,0,0]},
    town: {tempo:112,bass:[53,55,52,45,50,55,48,48], tune:[
      0,69,72,0,76,0,72,0, 0,71,74,0,79,0,74,0, 0,67,71,0,74,76,0,0, 72,0,69,0,0,0,0,0,
      74,0,77,0,76,74,0,0, 71,0,74,0,72,71,0,0, 67,0,72,0,76,0,79,0, 84,0,79,76,72,0,0,0]}
  };
  const cues={
    tap:[79], open:[72,76], close:[74,67], dress:[76,81,84], place:[60,67], door:[67,72,76],
    buy:[83,88], success:[72,76,79,84], star:[84,91], sleep:[76,72,67], brush:[80,78,80],
    bath:[67,79,74,83], eat:[65,69,72], cook:[79,74,81], play:[72,79,76,84], light:[88,84],
    job:[64,71], pet:[81,86,88], error:[62,60], drop:[67,72], gift:[76,79,84,88,91]
  };
  function tone(bus,note,t,duration,level,shape='sine'){
    if(!note)return;
    const osc=ctx.createOscillator(),vol=ctx.createGain();
    osc.type=shape;
    osc.frequency.value=440*2**((note-69)/12);
    vol.gain.setValueAtTime(0,t);
    vol.gain.linearRampToValueAtTime(level,t+.014);
    vol.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(vol).connect(bus);
    osc.start(t); osc.stop(t+duration+.02);
  }
  function schedule(){
    if(ctx.state!=='running'||document.hidden||!prefs.music)return;
    const key=isStore()?'town':timeOfDay()==='day'?'day':'night';
    const song=songs[key], beat=30/song.tempo;
    if(activeSong!==key){activeSong=key;step=0;}
    next=Math.max(next,ctx.currentTime);
    while(next<ctx.currentTime+.14){
      const bass=song.bass[Math.floor(step/8)],third=[45,50,52].includes(bass)?3:4;
      const n=song.tune[step], j=step%8;
      if(j===0||j===4)tone(music,bass+(j===0?0:7),next,beat*4,.16,'triangle');
      if(j%2)tone(music,bass+[12,12+third,19,12+third][j>>1],next,beat*3,.081);
      if(n){
        tone(music,n,next,beat*4,.14);
        tone(music,n+12,next+.004,beat*1.6,.027);
        tone(music,n+19,next+.006,beat,.011);
      }
      next+=beat;step=(step+1)%song.tune.length;
    }
  }
  function unlock(){
    try {
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio();
        music=ctx.createGain();effects=ctx.createGain();
        music.gain.value=prefs.music/100;effects.gain.value=prefs.effects/100;
        music.connect(ctx.destination);effects.connect(ctx.destination);
        setInterval(schedule,85);
      }
      if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{});
    }catch{/* Play silently if audio is unavailable. */}
  }
  let lastFoot=0;
  function footstep(now){
    if(!ctx||!prefs.effects||now-lastFoot<215)return;
    lastFoot=now;
    tone(effects,49,ctx.currentTime,.075,.051);
    tone(effects,60,ctx.currentTime,.04,.012,"triangle");
  }
  function bubbles(t){
    for(let i=0;i<13;i++){
      const at=t+i*.13+(i%3)*.04, note=320+Math.random()*390;
      const bubble=ctx.createOscillator(),gain=ctx.createGain();
      bubble.frequency.setValueAtTime(note,at);
      bubble.frequency.exponentialRampToValueAtTime(note*1.8,at+.09);
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.075,at+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,at+.10);
      bubble.connect(gain).connect(effects);bubble.start(at);bubble.stop(at+.105);
    }
  }
  function play(kind) {
    if(!ctx||document.hidden||!prefs.effects)return;
    const t=ctx.currentTime;
    if(kind==='bath'||kind==='brush')bubbles(t);
    (cues[kind]||cues.tap).forEach((note,i)=>{
      tone(effects,note,t+i*.082,kind==='tap'?.095:.33,kind==='tap'?.073:.16);
      if(kind!=='tap')tone(effects,note+12,t+i*.082,.19,.024);
    });
  }
  function set(key,value) {
    if(!Object.hasOwn(prefs,key))return;
    prefs[key]=clamp(+value,0,100);
    if(ctx)(key==='music'?music:effects).gain.setTargetAtTime(prefs[key]/100,ctx.currentTime,.02);
    try{localStorage.setItem('evellyn-audio',JSON.stringify(prefs));}catch{}
    refresh();
  }
  function refresh(){
    for(const b of document.querySelectorAll('[data-music]')){
      b.setAttribute('aria-label',prefs.music?'Pausar música':'Tocar música');
      b.setAttribute('aria-pressed',String(!!prefs.music));
      b.title=b.getAttribute('aria-label');
      b.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="M9 5v11.1a4 3 0 1 0 2 2.7V9l9-2v6.1a4 3 0 1 0 2 2.7V2Z"/>'+(prefs.music?'':'<path stroke="#ca4967" stroke-width="3" d="M3 2L22 22"/>')+'</svg>';
    }
  }
  let lastVolume=prefs.music||35;
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});
    else unlock();
  });
  for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlock,true);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.hasAttribute('data-music')){
      if(prefs.music)lastVolume=prefs.music;
      set('music',prefs.music?0:lastVolume);
    }else if(!b.matches('[data-appearance],[data-star],[data-room],[data-world],[data-prep],#close,#confirmName,#adoptPet'))play('tap');
  },true);
  function controls(){
    $('mixer').innerHTML=['music','effects'].map((key,i)=>`<label>${i?'Efeitos':'Música'}
      <input type="range" min="0" max="100" data-volume="${key}" value="${prefs[key]}">
      <output>${prefs[key]}%</output></label>`).join('');
    $('mixer').oninput=e=>{const v=e.target;set(v.dataset.volume,v.value);v.nextElementSibling.textContent=v.value+'%';};
    $('mixer').onchange=()=>play('dress');
  }
  return {play,refresh,controls,step:footstep};
})();
