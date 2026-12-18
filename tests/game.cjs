// Run against a server on localhost. No changes are made to real player saves.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.GAME_URL||'http://localhost:3000/';
const errors=[];
let browser;
async function newPage(width,height){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<740});
  page.setDefaultTimeout(8000);
  page.on('pageerror',err=>errors.push(String(err)));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.addInitScript(()=>{
    window.notes=0;
    window.AudioContext=class extends AudioContext{
      constructor(){super();window.audio=this;}
      createOscillator(){window.notes++;return super.createOscillator();}
    };
  });
  await page.goto(url);
  return page;
}
async function desktop(){
  const p=await newPage(1366,768);
  const click=s=>p.locator(s).first().click();
  const read=expr=>p.evaluate(expr);
  const wait=expr=>p.waitForFunction(expr);
  await click('#nameMale');await click('#nextLook');await click('#nameFemale');
  await click('[data-color="3"]');
  await p.fill('#nameEntry','Lili');
  await click('#confirmName');
  await wait("audio.state==='running'&&notes>10");
  assert.equal(await read('state.appearance.hairColor'),3);
  assert.equal(await read('playerName()'),'Lili');
  await click('.top [data-music]');
  assert.equal(await read("JSON.parse(localStorage.getItem('evellyn-audio')).music"),0);
  await click('.top [data-music]');
  await click('#wardrobe');
  await click('[data-appearance="top:13"]');
  await click('#dressDone');
  assert.equal(await read('state.appearance.top'),13);
  console.log('Character and sound OK');
  await click('#moreMenu');await click('#settings');
  await p.locator('[data-volume=effects]').press('Home');
  assert.equal(await read("JSON.parse(localStorage.getItem('evellyn-audio')).effects"),0);
  await p.locator('[data-volume=effects]').press('End');await click('#close');
  await click('#mode');await click('[data-cat=cover]');await click('[data-cover="wall:2"]');
  assert.equal(await read('state.wall.bedroom===wallColors[2]'),true);
  await click('#undo');await click('#mode');
  console.log('Mixer and decoration OK');
  await click('[data-id="7"] image');
  await wait("activity?.type==='play'");
  await wait('!activity');
  assert.deepEqual(await read('today().done'),['dress','play']);
  console.log('Toy and movement OK');
  await click('[data-room="kitchen"]');
  await click('[data-id="9"] image');
  await click('[data-recipe="pancake"]');
  for(const key of ['egg','milk','flour','butter'])await click('[data-prep="'+key+'"]');
  await click('#prepStart');
  await wait("activity?.type==='cook'");
  await wait('!activity');
  const id=await read("state.rooms.kitchen.find(o=>o.type==='meal_pancake')?.id");
  assert.ok(id);
  await click('[data-id="'+id+'"]');
  await wait("activity?.type==='eat'");
  await wait('!activity');
  assert.equal(await read('state.ingredients.egg'),1);
  assert.equal(await read("state.rooms.kitchen.some(o=>o.type==='meal_pancake')"),false);
  console.log('Cooking and eating OK');
  await click('#worldMap');
  await p.locator('#citySvg [data-world="cafeWork"]').first().press('Enter');
  assert.equal(await read('state.room'),'cafeWork');
  await click('[data-product="job0"]');
  await wait('jobProgress===1');
  await click('[data-product="job1"]');
  await click('[data-recipe-work="Espresso"]');
  await wait('jobProgress===2');
  await click('[data-product="job3"]');
  await wait('state.workCounts?.cafeWork===1');
  console.log('Map and cafe OK');
  await click('[data-room="bedroom"]');
  await click('#journal');await click('#close');
  await click('#activity');await click('#start');
  await p.waitForSelector('[data-star]');
  await p.evaluate(()=>{
    const collect=setInterval(()=>{
      if(!document.getElementById('field')||document.getElementById('finish'))clearInterval(collect);
      document.querySelectorAll('[data-star]').forEach(b=>b.click());
    },200);
  });
  await p.waitForSelector('#finish',{timeout:32000});
  await click('#finish');
  assert.ok(await read('state.starBest>=5'));
  await click('#journal');
  const before=await read('state.coins');
  await click('#claim');
  assert.equal(await read('state.coins'),before+60);
  await click('#journal');
  assert.ok(await p.isDisabled('#claim'));
  await click('#close');
  console.log('Stars, diary and reward OK');
  assert.ok(await read('!!validAvatar(avatarPacket())&&!!safeHouse(housePacket())'));
  await wait('navigator.serviceWorker.controller!==null');
  await p.context().setOffline(true);
  await p.reload();
  await p.waitForSelector('[data-avatar]');
  assert.equal(await read('playerName()'),'Lili');
  assert.equal(await read('state.appearance.top'),13);
  assert.ok(await read('today().claimed'));
  await click('[data-room="garden"]');
  await p.waitForSelector('[data-id="17"] image');
  console.log('Save, network packet validation and offline reload OK');
}
async function phone(){
  const p=await newPage(390,844);
  const tap=s=>p.locator(s).first().tap();
  await tap('#confirmName');
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  await tap('#roomZoom');
  await tap('[data-id="2"] image');
  await p.waitForFunction("activity?.type==='sleep'");
  await tap('#touchStop');
  await tap('[data-room="bathroom"]');
  await tap('[data-id="12"]');
  await p.waitForFunction("activity?.type==='bath'");
  await p.waitForFunction('!activity');
  await tap('#worldMap');
  await p.locator('#citySvg [data-world="petShop"]').first().press('Enter');
  await tap('[data-counter="star"]');
  await tap('#adoptPet');
  assert.equal(await p.evaluate('state.pet'),'star');
  await tap('[data-room="bedroom"]');
  const social=await p.evaluate('state.stats[7]');
  await tap('[data-local-pet]');
  assert.equal(await p.evaluate('state.stats[7]'),social+8);
  console.log('Touch, room view, sleep, bath and adoption OK');
}
(async()=>{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    await Promise.all([desktop(),phone()]);
    assert.deepEqual(errors,[]);
  }catch(err){console.error(errors.slice(0,10));throw err;}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
