const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const base=process.env.GAME_URL||'http://localhost:3000/';
 const errors=[];
 const pages=await Promise.all([0,1].map(async()=>{
   const p=await browser.newPage({serviceWorkers:'block',viewport:{width:1224,height:790}});
   p.on('pageerror',ex=>errors.push(String(ex)));p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errors.push(m.text().slice(0,130));});
   p.setDefaultTimeout(7000);return p;
 }));
 const [a,b]=pages;
 await a.route(base,r=>r.fulfill({body:require('node:child_process').execFileSync('git',['show','cf52437:index.html']),contentType:'text/html'}));
 await a.goto(base);
 const legacy=await a.evaluate(()=>{
   if(GAME_VERSION!=='0.27')throw Error('old version');
   state.characterName='Léo';state.coins=974;state.pet='purple';
   state.rooms.bedroom.find(o=>o.type==='teddy').x=644;
   state.cosmetics.push('top:11','eyewear:2','headwear:4','hair:6');
   Object.assign(state.appearance,{top:11,hair:6,eyewear:2,headwear:4});save(true);
   return JSON.parse(localStorage.getItem('evellyn-demo-v1'));
 });
 await a.unroute(base);
 await a.reload();
 const now=await a.evaluate(()=>JSON.parse(localStorage.getItem('evellyn-demo-v1')));
 for(const key of ['appearance','characterName','rooms','coins','pet','cosmetics','stats','inventory','ingredients','xp','ownedProperties'])assert.deepEqual(now[key],legacy[key],key);
 console.log('Existing 0.27 save preserved');
 await b.goto(base);
 await b.fill('#nameEntry','Bia');await b.click('#confirmName');
 // Two browser contexts, each with its own origin storage and game state.
 // Exchange packets locally through the same listeners PeerJS normally calls.
 for(const [i,p] of pages.entries()){
   await p.exposeFunction('relay',d=>pages[1-i].evaluate(msg=>window.events.data(msg),d).catch(()=>{}));
   await p.evaluate(host=>{
     mp.role=host?'host':'joining';mp.creator=host;
     window.events={};
     bindConnection({open:false,send:d=>relay(d),on:(k,f)=>window.events[k]=f,close(){}},host?'host':'guest');
   },i===0);
 }
 await Promise.all(pages.map(p=>p.evaluate(()=>{mp.conn.open=true;window.events.open();})));
 await b.waitForFunction("mp.role==='guest'&&visiting()&&!!mp.remote");
 await a.waitForFunction("mp.remote?.name==='Bia'&&!!document.querySelector('[data-online-avatar]')");
 await b.waitForSelector('[data-online-avatar] [data-art-key="characters/accessories/head/straw_hat"]');
 assert.equal(await b.evaluate('mp.remote.appearance.top'),11);
 assert.equal(await a.evaluate('mp.remote.appearance.top'),18);
 assert.equal(await b.evaluate("state.rooms.bedroom.find(o=>o.type==='teddy').x"),644);
 await a.keyboard.down('d');await a.waitForTimeout(260);await a.keyboard.up('d');
 await b.waitForFunction('mp.remote.x>480');
 await b.evaluate('mpLeave()');
 await a.evaluate('mpLeave()');
 assert.equal(await b.evaluate("state.rooms.bedroom.find(o=>o.type==='teddy').x"),313);
 assert.equal(await b.evaluate('state.coins'),180);
 console.log('Two local clients, simulated PeerJS transport, join, movement, outfit, exit OK');
 assert.deepEqual(errors.filter(e=>!e.includes('Service Worker registration blocked by Playwright')),[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
