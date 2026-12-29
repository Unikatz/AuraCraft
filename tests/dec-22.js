// Checks for build 2026.12.22 (approved 18 Dec): Help says where the map is on touch screens, the short upright phone layout rule,
// the version label, and the two corrected code comments. Runs the game twice: once as a touch screen, once as a computer.
// The layout itself is checked in a real browser by tests/phone-layout.js (needs Playwright, run by hand).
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
eval(src);
T=40;runTimers();
const grassBtn=created.find(e=>e.id==='world-grass');grassBtn.onclick();T=200;runTimers();
function frames(n){for(let i=0;i<n;i++){T+=16;rafCb(T);runTimers();}}
frames(30);
const t=window.__t;
const tag=TOUCH?'[touch] ':'[computer] ';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+tag+m);if(!c)process.exitCode=1;};
const elx=id=>document.getElementById(id);
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
// 1) Help: where the map is
t.openHelp();const help=String(elx('pbody').innerHTML);t.closePanel();
if(TOUCH)ok(help.includes('<b>Map</b><span>Top left, or above the block bar when you hold the phone sideways. You are the white arrow'),'Help says the map is top left, or above the block bar when the phone is held sideways');
else ok(help.includes('<b>Map</b><span>Top left. You are the white arrow, home is the yellow square')&&!help.includes('sideways'),'Help says exactly the same as before about the map');
// 2) version label is today's build date
// (29 Dec: later builds carry their own date; the exact label is checked in that build's own test)
ok(/^\d{4}\.\d{2}\.\d{2}$/.test(t.VERSION)&&t.VERSION>='2026.12.22'&&String(elx('ver').textContent)==='Aura Isles '+t.VERSION,'version label is a build date from 2026.12.22 on: '+t.VERSION);
// 3) the short upright phone rule: touch screens held upright only, only the sizes where buttons were blocked, layout only
const m=[...html.matchAll(/@media ([^{]*orientation:portrait[^{]*)\{([^}]*(?:\}[^}@]*)*?)\n\}/g)];
ok(m.length===1,'one short upright phone rule');
if(m.length===1){const q=m[0][1].split(',').map(x=>x.trim()),body=m[0][2];
  // 29 Dec: widened by the 25 Dec approval (393 to 430 px wide up to 600 px high, narrow phones up to 664 px high); same strictness
  ok(q.length===3&&q.includes('(pointer:coarse) and (orientation:portrait) and (max-width:430px) and (max-height:600px)')&&q.includes('(pointer:coarse) and (orientation:portrait) and (max-width:351px) and (max-height:636px)')&&q.includes('(pointer:coarse) and (orientation:portrait) and (max-width:338px) and (max-height:664px)'),'rule is only for touch screens held upright, up to 430 x 600 px, 351 x 636 px or 338 x 664 px');
  ok(!/content\s*:|display\s*:\s*none|visibility|font-size|opacity/.test(body),'rule changes no text, hides nothing and keeps every text size');
  ok(/#tbtns button\{height:44px\}/.test(body)&&!/#tbtns button\{[^}]*(min-)?width/.test(body),'touch buttons stay 44 px high or more');}
// 4) code comments no longer say the Wood Door cannot be placed
ok(!/not placeable yet|nobody can place them yet/.test(html),'no code comment says the Wood Door cannot be placed');
