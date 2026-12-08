// Checks for build 2026.12-w2: tips and messages say "Tap Use" instead of "Press E" on touch screens (approved 4 Dec).
// Runs the game twice: once as a touch screen, once as a computer.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const MODE=process.argv[2];
if(!MODE){let code=0;for(const m of ['touch','mouse']){const r=spawnSync(process.execPath,[__filename,m],{encoding:'utf8',timeout:170000});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');if(r.status!==0)code=1;}process.exit(code);}
const TOUCH=MODE==='touch';
const src=fs.readFileSync(path.join(__dirname,'.harness.js'),'utf8');
function stub(name='stub'){const store={};const f=function(){};return new Proxy(f,{
  get(t,p){if(p===Symbol.toPrimitive)return()=>0;if(p==='then')return undefined;if(p in store)return store[p];if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};const s=stub(name+'.'+String(p));store[p]=s;return s;},
  set(t,p,v){store[p]=v;return true;},apply(){return stub(name+'()');},construct(){return stub('new '+name);}});}
const created=[];const listeners={win:{},doc:{},cv:{}};const els={};
function ctx2d(){const c=stub('ctx');c.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});c.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)});c.measureText=()=>({width:50});c.createRadialGradient=()=>stub();c.createLinearGradient=()=>stub();return c;}
function el(id){const e=stub('el#'+id);e.getContext=()=>ctx2d();e.toDataURL=()=>'data:x';e.classList=stub();e.style=stub();e.addEventListener=(t,fn)=>{(e._l||(e._l={}))[t]=fn;};e.querySelector=()=>el('q');e.getBoundingClientRect=()=>({left:0,top:0,width:124,height:124});e.firstElementChild=stub();e.dataset={};return e;}
const btns=['break','place','jump','use','aura','run','67','bag','look'].map(a=>{const b=el('btn-'+a);b.dataset={act:a};return b;});
global.document={getElementById:id=>els[id]||(els[id]=el(id)),createElement:t=>{const e=el('new-'+t);created.push(e);return e;},querySelectorAll:()=>btns,querySelector:()=>null,addEventListener:(t,fn)=>{listeners.doc[t]=fn;},pointerLockElement:null,hidden:false,exitPointerLock(){}};
global.window={devicePixelRatio:1,innerWidth:1200,innerHeight:800,matchMedia:q=>({matches:TOUCH&&/coarse/.test(q)}),addEventListener:(t,fn)=>{listeners.win[t]=fn;}};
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
const t=window.__t,P=t.P,B=t.B,DEF=t.DEF;const cam={x:0,y:0,z:0,set(a,b,c){},copy(){}};t.camera.position=cam;
const tag=TOUCH?'[touch] ':'[computer] ';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+tag+m);if(!c)process.exitCode=1;};
const elx=id=>document.getElementById(id);
const hasE=s=>/[Pp]ress E\b/.test(String(s));
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
// block definitions are unchanged: the tips still hold today's words, swapped only when shown
const tipIds=Object.keys(DEF).map(Number).filter(id=>DEF[id]&&DEF[id].tip&&hasE(DEF[id].tip));
ok(tipIds.length===10,'10 block tips say "Press E" in the definitions (unchanged): '+tipIds.map(i=>DEF[i].name).join(', '));
// 1) name under the hotbar
const bad=[],same=[];
for(const id of Object.keys(DEF).map(Number).filter(i=>DEF[i]&&DEF[i].tip)){t.S.hotbar[0]=id;t.selectSlot(0);const shown=String(elx('itemName').innerHTML),want=`${DEF[id].name}<small>${DEF[id].tip}</small>`;
  if(hasE(shown))bad.push(DEF[id].name);if(shown===want)same.push(id);
  if(TOUCH&&hasE(DEF[id].tip)&&!/[Tt]ap Use/.test(shown))bad.push(DEF[id].name+' (no Tap Use)');}
const withTip=Object.keys(DEF).map(Number).filter(i=>DEF[i]&&DEF[i].tip).length;
if(TOUCH){ok(bad.length===0,'hotbar name: no "Press E", "Tap Use" instead ('+tipIds.length+' tips) '+bad.join(', '));
  ok(same.length===withTip-tipIds.length,'hotbar name: tips without "Press E" are shown exactly as before');}
else ok(same.length===withTip,'hotbar name: every tip shown exactly as today ('+withTip+' tips)');
// 2) the Blocks bag (hover titles)
const before=created.length;t.openBag();const items=created.slice(before).filter(e=>e.className==='item');
const titles=items.map(e=>String(e.title));
ok(items.length>0,'Blocks bag lists '+items.length+' blocks');
if(TOUCH)ok(!titles.some(hasE)&&titles.some(s=>/Tap Use/.test(s)),'Blocks bag: no "Press E" in any block title');
else ok(titles.some(hasE)&&titles.every(s=>tipIds.some(i=>s===DEF[i].tip)||!hasE(s)),'Blocks bag: titles exactly as today');
t.closePanel();
// 3) toasts: every message written in the game file with "press E", and the real Use path on a chair
const lits=[...html.matchAll(/toast\('([^']*[Pp]ress E[^']*)'\)/g)].map(m=>m[1]);
ok(lits.length===2,'2 Use messages in the game file say "press E": '+lits.join(' | '));
for(const s of lits){t.toast(s);const shown=String(elx('toast').textContent);
  ok(TOUCH?(!hasE(shown)&&/tap Use/.test(shown)):shown===s,'toast "'+s+'" shows as "'+shown+'"');}
for(const id of tipIds){t.toast(DEF[id].tip);const shown=String(elx('toast').textContent);if(TOUCH?hasE(shown):shown!==DEF[id].tip){ok(false,'toast for '+DEF[id].name+': '+shown);}}
ok(true,'toast on Use for all 10 block tips checked');
for(const m of t.mobs.slice())t.mobs.splice(t.mobs.indexOf(m),1);
const X0=20,Z0=20,FY=50;for(let z=Z0;z<Z0+10;z++)for(let x=X0;x<X0+10;x++){t.setBlock(x,FY,z,B.CONCRETE,0,false);for(let y=FY+1;y<FY+5;y++)t.setBlock(x,y,z,0,0,false);}
t.setBlock(X0+5,FY+1,Z0+3,B.CHAIR_R,0,true);frames(1);
P.x=X0+5.5;P.z=Z0+6.5;P.y=FY+1;cam.x=X0+5.5;cam.y=FY+1.6;cam.z=Z0+6.5;const dx=0,dy=(FY+1.4)-(FY+1.6),dz=(Z0+3.5)-(Z0+6.5);P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));
elx('toast').textContent='';t.doUse();const sat=String(elx('toast').textContent);
ok(TOUCH?sat==='Sitting down. Move or tap Use to stand up':sat==='Sitting down. Move or press E to stand up','sitting on a chair says: "'+sat+'"');
// 4) other text is left alone
t.toast('Press Enter to go');ok(String(elx('toast').textContent)==='Press Enter to go','other words are not changed ("Press Enter" stays)');
