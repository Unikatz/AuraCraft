// Checks for build 2026.12.15: Help says "Tap Use" on touch screens (approved 11 Dec), compact guide card logic, version label.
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
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
// 1) Help panel: same words on a computer, "Tap Use" on a touch screen
const before=created.length;t.openHelp();const made=created.slice(before);
const help=String(elx('pbody').innerHTML),caps=made.map(e=>typeof e.innerHTML==='string'?e.innerHTML:'').filter(s=>/Glass Rock blocks in the gap/.test(s));
ok(caps.length===1,'Help shows the caption for the door picture');
if(TOUCH){ok(!/[Pp]ress E\b|click to pet/.test(help+caps.join()),'Help has no "Press E" and no "click to pet"');
  ok(help.includes('Tap Use on one of the Isle Folk to see their shop')&&help.includes('<b>Creatures:</b> tap Use on them to pet them for aura.')&&caps[0].endsWith('in the gap. Tap Use to open it.'),'Help says "Tap Use" in the Isle Folk, Creatures and door lines');}
else ok(help.includes('Press E on one of the Isle Folk to see their shop')&&help.includes('<b>Creatures:</b> click to pet them for aura.')&&caps[0].endsWith('in the gap. Press E to open it.'),'Help says exactly the same as before');
t.closePanel();
// 2) the new Help line is true: Use while aimed at a creature pets it (the Use button on touch, E on a computer)
for(const m of t.mobs.slice())t.mobs.splice(t.mobs.indexOf(m),1);
const X0=20,Z0=20,FY=50;for(let z=Z0;z<Z0+10;z++)for(let x=X0;x<X0+10;x++){t.setBlock(x,FY,z,B.CONCRETE,0,false);for(let y=FY+1;y<FY+6;y++)t.setBlock(x,y,z,0,0,false);}
for(const kind of ['sheep','dog']){t.addMob(kind,X0+5.5,FY+1,Z0+4.5);const m=t.mobs[t.mobs.length-1];m.x=X0+5.5;m.y=FY+1;m.z=Z0+4.5;
  P.x=X0+5.5;P.y=FY+1;P.z=Z0+7;cam.x=P.x;cam.y=FY+1.6;cam.z=P.z;const dy=(FY+1.4)-cam.y,dz=m.z-cam.z;P.yaw=0;P.pitch=Math.atan2(dy,Math.abs(dz));
  const a0=t.S.aura;if(TOUCH)btns.find(b=>b.dataset.act==='use')._l.pointerdown({preventDefault(){}});else listeners.win.keydown({code:'KeyE',repeat:false,preventDefault(){}});
  ok(t.S.aura>a0,'Use on a '+m.kind+' pets it (aura '+a0+' -> '+t.S.aura+')');t.mobs.splice(t.mobs.indexOf(m),1);frames(90);}// wait out the 1 second petting pause
// 3) version label is the build date
ok(/^\d{4}\.\d{2}\.\d{2}$/.test(t.VERSION)&&String(elx('ver').textContent)==='Aura Isles '+t.VERSION,'version label is the build date: '+t.VERSION);
// 4) the new card layout applies to touch screens only, phone sizes only
const rules=[...html.matchAll(/@media ([^{]*coarse[^{]*)\{/g)].map(m=>m[1]);
// (22 Dec: the short upright phone rule approved 18 Dec is the only other touch rule; it is checked in tests/dec-22.js)
const side=rules.filter(r=>/orientation:landscape/.test(r));
ok(side.length===2&&side.every(r=>/max-height:500px/.test(r))&&rules.length-side.length===1&&/orientation:portrait/.test(rules.find(r=>!side.includes(r))),'sideways layout is only for touch screens held sideways, up to 500 px high');
