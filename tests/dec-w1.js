const fs=require('fs');
const path=require('path'),{execFileSync,spawnSync}=require('child_process');
// "glass" mode: run the Glass Rock door checks on any game file and print the results (used to compare with build 2026.11-w4)
const GLASS_MODE=process.argv[2]==='glass';
function gameSrc(html,hook){const i=html.indexOf("\n(()=>{\n'use strict';"),j=html.indexOf('</script>',i);if(i<0||j<0)throw new Error('no game script');const s=html.slice(i,j),k=s.lastIndexOf('})();');return s.slice(0,k)+hook+s.slice(k);}
const src=GLASS_MODE?gameSrc(fs.readFileSync(process.argv[3],'utf8'),"window.__t={P,get,setBlock,doUse,mobs,camera,B,S};\n"):fs.readFileSync(path.join(__dirname,'.harness.js'),'utf8');
function stub(name='stub'){const store={};const f=function(){};return new Proxy(f,{
  get(t,p){if(p===Symbol.toPrimitive)return()=>0;if(p==='then')return undefined;if(p in store)return store[p];if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};const s=stub(name+'.'+String(p));store[p]=s;return s;},
  set(t,p,v){store[p]=v;return true;},apply(){return stub(name+'()');},construct(){return stub('new '+name);}});}
const created=[];const listeners={win:{},doc:{},cv:{}};const els={};
function ctx2d(){const c=stub('ctx');c.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});c.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)});c.measureText=()=>({width:50});c.createRadialGradient=()=>stub();c.createLinearGradient=()=>stub();return c;}
function el(id){const e=stub('el#'+id);e.getContext=()=>ctx2d();e.toDataURL=()=>'data:x';e.classList=stub();e.style=stub();e.addEventListener=(t,fn)=>{(e._l||(e._l={}))[t]=fn;};e.querySelector=()=>el('q');e.getBoundingClientRect=()=>({left:0,top:0,width:124,height:124});e.firstElementChild=stub();e.dataset={};return e;}
const btns=['break','place','jump','use','aura','run','67','bag','look'].map(a=>{const b=el('btn-'+a);b.dataset={act:a};return b;});
global.document={getElementById:id=>els[id]||(els[id]=el(id)),createElement:t=>{const e=el('new-'+t);created.push(e);return e;},querySelectorAll:()=>btns,querySelector:()=>null,addEventListener:(t,fn)=>{listeners.doc[t]=fn;},pointerLockElement:null,hidden:false,exitPointerLock(){}};
global.window={devicePixelRatio:1,innerWidth:1200,innerHeight:800,matchMedia:()=>({matches:false}),addEventListener:(t,fn)=>{listeners.win[t]=fn;}};
global.innerWidth=1200;global.innerHeight=800;
const store={};global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);if(k==='aura-isles-save-v1')global.saved=v;}};
global.THREE=stub('THREE');
let rafCb=null;global.requestAnimationFrame=cb=>{rafCb=cb;};
global.performance={now:()=>T};let T=0;
const timers=[];global.setTimeout=(fn,ms)=>{timers.push([T+ms,fn]);return timers.length;};global.clearTimeout=()=>{};
function runTimers(){for(const t of timers.slice()){if(t[0]<=T){timers.splice(timers.indexOf(t),1);t[1]();}}}
const t0=Date.now();
eval(src);
console.log('init ok',Date.now()-t0,'ms');
T=40;runTimers();console.log('preview world loaded',Date.now()-t0,'ms');
const grassBtn=created.find(e=>e.id==='world-grass');grassBtn.onclick();T=200;runTimers();console.log('started grass',Date.now()-t0,'ms');
function frames(n){for(let i=0;i<n;i++){T+=16;rafCb(T);runTimers();}}
frames(30);
const t=window.__t,P=t.P,B=t.B;const cam={x:0,y:0,z:0,set(a,b,c){},copy(){}};t.camera.position=cam;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
const toastTxt=()=>String(document.getElementById('toast').textContent);const clr=()=>{document.getElementById('toast').textContent='';};
for(const m of t.mobs.slice())if(m.kind==='zombie'||m.kind==='fizzler')t.mobs.splice(t.mobs.indexOf(m),1);
const X0=20,Z0=20,FY=50;for(let z=Z0;z<Z0+30;z++)for(let x=X0;x<X0+30;x++){t.setBlock(x,FY,z,B.CONCRETE,0,false);for(let y=FY+1;y<FY+7;y++)t.setBlock(x,y,z,0,0,false);}
frames(1);
const aim=(ex,ey,ez,tx,ty,tz)=>{cam.x=ex;cam.y=ey;cam.z=ez;const dx=tx-ex,dy=ty-ey,dz=tz-ez;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));};
for(const m of t.mobs){m.x=2.5;m.z=2.5;m.y=80;}
// the same 2-high door checks, for any pair of closed/open block ids
function doorRun(C,O){const gx=X0+5,gz=Z0+22,res=[];
  const col=()=>[1,2,3].map(k=>t.get(gx,FY+k,gz)===C?'C':t.get(gx,FY+k,gz)===O?'O':t.get(gx,FY+k,gz)?'x':'-').join('');
  const setCol=ids=>{for(let k=1;k<=3;k++)t.setBlock(gx,FY+k,gz,ids[k-1]||0,0,true);};
  const use=y=>{P.x=gx+.5;P.z=gz+4.5;P.y=FY+1;clr();aim(gx+.5,FY+1.6,gz+3.5,gx+.5,y+.5,gz+1);t.doUse();res.push(col()+' '+toastTxt());};
  const tryClose=(py,y)=>{P.x=gx+.5;P.z=gz+.5;P.y=py;clr();aim(gx+.5,FY+1.6,gz+3.5,gx+.5,y+.5,gz+1);t.doUse();res.push(col()+' '+toastTxt());};
  setCol([C,C]);use(FY+1);use(FY+2);setCol([O,C]);use(FY+2);setCol([C,O]);use(FY+2);setCol([O,C]);use(FY+1);
  setCol([O,O]);tryClose(FY+1,FY+2);tryClose(FY+2.5,FY+1);tryClose(FY+1-P.h+.5,FY+2);
  setCol([C,C,C]);use(FY+1);setCol([C,C,C]);use(FY+2);setCol([C,C,C]);use(FY+3);setCol([C]);use(FY+1);setCol([]);
  return res;}
if(GLASS_MODE){console.log(JSON.stringify(doorRun(B.GLASS,B.GLASS_OPEN)));process.exit(0);}

// Checks for build 2026.12-w1: Wood Door step 1 (feedback issue 2), H2 evening note, H3 daily play total, "Tell us" sends no device.
// 1) Wood Door: two new ids at the end of the list, not placeable, toggle like the glass door
ok(B.WOOD_DOOR===65&&B.WOOD_DOOR_OPEN===66&&Math.max(...Object.values(B))===66,'Wood Door ids 65 and 66 are the last two ids');
// step 2 (Approver, 11 Dec; built early on the owner's request, 14 Dec): the Wood Door can now be placed; the Open Wood Door still cannot
ok(!t.DEF[B.WOOD_DOOR].noplace&&t.DEF[B.WOOD_DOOR].free===true&&t.DEF[B.WOOD_DOOR_OPEN].noplace===true,'Wood Door can be placed, Open Wood Door cannot');
ok(t.BAG_ORDER.includes(B.WOOD_DOOR)&&!t.BAG_ORDER.includes(B.WOOD_DOOR_OPEN),'Wood Door is in the block bag, Open Wood Door is not');
const wood=doorRun(B.WOOD_DOOR,B.WOOD_DOOR_OPEN),glass=doorRun(B.GLASS,B.GLASS_OPEN);
const want=['OO-','CC-','OO-','CC-','CC-','OO-','OO-','OO-','OOC','OOC','COO','O--'];
const st=r=>r.map(s=>s.slice(0,3));
ok(st(wood).join()===want.join(),'Wood Door pair: one press opens or closes both, mixed pairs end the same, a third block never moves: '+st(wood).join(' '));
ok(wood.slice(5,8).every(s=>/Step out of the doorway first/.test(s)),'Wood Door: player in the doorway cannot close it');
ok(/Wood door opened/.test(wood[0])&&/Wood door closed/.test(wood[1]),'Wood Door messages say Wood door');
// 2) the Glass Rock door works exactly as in build 2026.11-w4 (same results, same messages)
let w4html=null;try{w4html=execFileSync('git',['show','7af2c62:index.html'],{cwd:path.join(__dirname,'..'),encoding:'utf8',stdio:['ignore','pipe','ignore'],maxBuffer:64e6});}catch(e){}
if(!w4html)ok(false,'could not read build 2026.11-w4 (commit 7af2c62) for the glass door comparison');
else{const os=require('os'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'w4-'));fs.writeFileSync(path.join(tmp,'w4.html'),w4html);
  const run=f=>{const r=spawnSync(process.execPath,[__filename,'glass',f],{encoding:'utf8',timeout:170000});const l=(r.stdout||'').trim().split('\n').pop();try{return JSON.parse(l);}catch(e){return null;}};
  const a=run(path.join(tmp,'w4.html')),b=run(path.join(__dirname,'..','index.html'));fs.rmSync(tmp,{recursive:true,force:true});
  ok(!!a&&!!b&&a.length===12&&JSON.stringify(a)===JSON.stringify(b)&&JSON.stringify(b)===JSON.stringify(glass),'Glass Rock door opens and closes exactly as in build 2026.11-w4 (12 cases, blocks and messages)');}

// 3) "Tell us" sends only the pick, the preset reason, the game version and the isle
const sent=[];globalThis.fetch=(u,o)=>{sent.push(o&&o.body);return Promise.resolve({});};
t.sendFeedback('bug','A block won\'t place');const msg=JSON.parse(sent[0]);
ok(Object.keys(msg).sort().join()==='details,kind,name,product,title','"Tell us" message has only product, kind, title, details and an empty name: '+Object.keys(msg).join(','));
ok(!('device' in msg)&&msg.name===''&&msg.product==='aura-isles'&&msg.kind==='bug'&&msg.title==='Bug: A block won\'t place','no device field, no name; the title is the pick and the preset reason');
ok(/^\d{4}\.\d{2}(-w\d|\.\d{2})$/.test(t.VERSION)&&new RegExp(`^Sent from the game's Tell us button\\. Version ${t.VERSION.replace(/\./g,'\\.')}\\. Isle: [^.]+\\.$`).test(msg.details),'details hold only the game version and the isle: "'+msg.details+'"');
ok(!/Touch screen|Computer/.test(sent[0]),'nothing about the device anywhere in the message');

// 4) H2 evening note and H3 daily play total (device-only key, today only)
const PLAY=t.PLAY,BRK=t.BRK,DK='aura-isles-day';let now=new Date(2026,11,1,19,59,0);PLAY.now=()=>now;
const day=()=>JSON.parse(store[DK]||'null');
const reset=()=>{delete store[DK];PLAY.rec=null;PLAY.dirty=0;BRK.play=0;};
P.x=X0+2.5;P.z=Z0+25.5;P.y=FY+1;P.vy=0;
reset();clr();frames(20);ok(!/getting late/.test(toastTxt())&&!(day()&&day().eve),'19:59: no evening note');
now=new Date(2026,11,1,20,1,0);clr();frames(5);ok(/It's getting late\. Time to tuck Doggy and Mew into bed soon/.test(toastTxt())&&day().eve===true&&day().d==='2026-12-01','20:01: evening note shows, "shown today" kept on the device');
clr();frames(20);ok(!/getting late/.test(toastTxt()),'not shown twice in the same evening');
PLAY.rec=null;clr();frames(20);ok(!/getting late/.test(toastTxt()),'after a reload the same evening: no second note');
now=new Date(2026,11,2,20,5,0);clr();frames(5);ok(/getting late/.test(toastTxt())&&day().d==='2026-12-02','the next evening it shows again');
// evening note waits while the stretch break is on screen
now=new Date(2026,11,3,20,0,0);reset();BRK.play=1799.99;clr();frames(3)
ok(BRK.on&&!/getting late/.test(toastTxt()),'8 pm during the stretch break: the note waits');
frames(1300);t.closePanel();clr();frames(3);ok(!BRK.on&&/getting late/.test(toastTxt()),'the note shows once the break is closed');
// H3: counts play, not paused time; wrap-up once at 60 minutes, Keep playing right away
now=new Date(2026,11,4,10,0,0);reset();frames(60);const m1=PLAY.rec.m;ok(m1>0.9&&m1<1.1,'play time counts while playing ('+m1.toFixed(2)+' s)');
t.openBag();frames(120);ok(Math.abs(PLAY.rec.m-m1)<1e-9,'time with a panel open (paused) is not counted');t.closePanel();
BRK.play=0;PLAY.rec.m=3540;frames(30);ok(t.paused===false,'59 minutes: no wrap-up');
PLAY.rec.m=3599.99;frames(5);const title=String(document.getElementById('ptitle').textContent),wb=String(document.getElementById('pbody').innerHTML);
ok(t.paused&&title==='Great building today!'&&/Time for a real-world adventure/.test(wb)&&/Keep playing/.test(wb)&&!/disabled/.test(wb),'60 minutes: wrap-up shows with Keep playing ready at once');
ok(day().wrap===true,'wrap-up "shown today" kept on the device');
t.closePanel();frames(5);ok(!t.paused,'Keep playing closes it right away');
PLAY.rec.m=4000;frames(30);ok(!t.paused,'wrap-up not shown twice in a day');
PLAY.rec=null;frames(10);ok(!t.paused&&day().wrap===true,'after a reload the same day: no second wrap-up');
// break and wrap-up never on screen together: both due at the same moment, the break comes first, the wrap-up after
now=new Date(2026,11,5,10,0,0);reset();PLAY.rec=null;frames(1);PLAY.rec.m=3599.99;BRK.play=1799.99;frames(3);
ok(BRK.on&&String(document.getElementById('ptitle').textContent)==='Stretch break'&&!PLAY.rec.wrap,'30 and 60 minutes together: the stretch break shows first, the wrap-up waits');
frames(1300);t.closePanel();frames(3);ok(!BRK.on&&String(document.getElementById('ptitle').textContent)==='Great building today!'&&t.paused,'the wrap-up shows after the break is closed');t.closePanel();
// date change resets, and only today's record is kept (no history)
now=new Date(2026,11,6,9,0,0);frames(5);const d6=day()||{};PLAY.dirty=30;frames(1);const rec=day();
ok(rec.d==='2026-12-06'&&rec.m<5&&rec.wrap===false,'a new day starts from 0');
ok(Object.keys(rec).sort().join()==='d,eve,m,wrap','the device record holds only today: date, minutes, two shown-today marks');
ok(Object.keys(store).sort().join()===['aura-isles-day','aura-isles-save-v1'].filter(k=>k in store).join()&&!/2026-12-0[1-5]/.test(store[DK]),'no past days are stored');
// the world save is untouched by H2/H3
t.persist();const s=JSON.parse(global.saved);ok(!JSON.stringify(s).includes('aura-isles-day')&&!('m' in s)&&!('eve' in s)&&!('wrap' in s)&&!('play' in s),'the world save holds nothing from H2 or H3');
// a broken or foreign device record never breaks the game
store[DK]='{oops';PLAY.rec=null;frames(5);ok(PLAY.rec&&PLAY.rec.d==='2026-12-06','a broken device record is replaced, the game keeps running');
store[DK]=JSON.stringify({coins:5,worlds:{}});PLAY.rec=null;frames(5);ok(PLAY.rec&&typeof PLAY.rec.m==='number'&&PLAY.rec.d==='2026-12-06','a record of the wrong shape is ignored');
