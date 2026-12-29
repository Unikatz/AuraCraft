// Checks for build 2026.12.29: the background music (owner, 29 Dec): one quiet looping tune that follows the Sound button, starts with the
// tap that opens an isle, stops while the page is hidden, and saves nothing new; the version label; the widened short upright phone rule
// (Approver, 25 Dec; the layout itself is checked in a real browser by tests/phone-layout.js). Runs the game as a touch screen and as a computer.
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
const plays=[];global.Audio=class{constructor(src){this.src=src;this.paused=true;this.loop=false;this.volume=1;plays.push(this);}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};
eval(src);
T=40;runTimers();
const t=window.__t;
const tag=TOUCH?'[touch] ':'[computer] ';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+tag+m);if(!c)process.exitCode=1;};
const elx=id=>document.getElementById(id);
const before=JSON.stringify(Object.keys(t.S).sort());
// 1) no music on the title screen
ok(!plays.length||plays.every(a=>a.paused),'no music before an isle is opened');
// 2) the tap that opens an isle starts it, once, quietly, on a loop
const grassBtn=created.find(e=>e.id==='world-grass');grassBtn.onclick();T=200;runTimers();
function frames(n){for(let i=0;i<n;i++){T+=16;rafCb(T);runTimers();}}
frames(30);
const a=t.MUS;
ok(plays.length===1&&a&&!a.paused&&a.loop===true,'music starts with the tap that opens an isle and loops');
ok(a&&a.src==='music/aura-isles-theme.mp3'&&fs.existsSync(path.join(__dirname,'..','music','aura-isles-theme.mp3')),'music file is music/aura-isles-theme.mp3 and is in the repo');
ok(a&&a.volume>0&&a.volume<=.3,'music is quiet (volume '+(a&&a.volume)+')');
// 3) Sound off stops it, Sound on starts it again, no second player
elx('bSound').onclick();ok(t.S.muted===true&&a.paused,'Sound off stops the music');
elx('bSound').onclick();ok(t.S.muted===false&&!a.paused&&plays.length===1,'Sound on starts it again (same player)');
// 4) hidden page stops it, back again starts it
document.hidden=true;listeners.doc.visibilitychange();ok(a.paused,'music stops while the page is hidden');
document.hidden=false;listeners.doc.visibilitychange();ok(!a.paused,'music comes back when the page is shown again');
// 5) if the browser refused, the next tap tries again
a.paused=true;listeners.doc.pointerdown({});ok(!a.paused,'the next tap tries again if the browser stopped it');
// 6) muted players never hear it, also on a fresh start
t.S.muted=true;t.music();ok(a.paused,'muted: no music');t.S.muted=false;t.music();
// 7) nothing new saved
ok(JSON.stringify(Object.keys(t.S).sort())===before,'no new saved setting (it uses the existing Sound on/off)');
// 8) build 2026.12.29: the version label is today's build date
ok(t.VERSION==='2026.12.29'&&String(elx('ver').textContent)==='Aura Isles 2026.12.29','version label is 2026.12.29');
// 9) the short upright phone rule, widened (Approver, 25 Dec): covers the blocked sizes, leaves the sizes that work alone
{const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const m=html.match(/@media ([^{]*orientation:portrait[^{]*)\{/);
  const cl=m?m[1].split(',').map(c=>({w:+(c.match(/max-width:(\d+)px/)||[])[1],h:+(c.match(/max-height:(\d+)px/)||[])[1],ok:/\(pointer:coarse\) and \(orientation:portrait\)/.test(c)})):[];
  const hits=(w,h)=>cl.some(c=>c.ok&&w<=c.w&&h<=c.h);
  const need=[[393,580],[412,560],[412,600],[414,600],[430,600],[320,621],[320,640],[320,664],[338,664],[351,636],[360,560],[375,553],[390,580],[320,568]];
  const keep=[[431,600],[412,601],[430,620],[351,637],[339,664],[340,640],[320,665],[390,664],[360,640],[412,915],[430,932]];
  ok(cl.length===3&&need.every(([w,h])=>hits(w,h)),'rule covers every blocked size: '+need.filter(([w,h])=>!hits(w,h)).map(z=>z.join(' x ')).join(', '));
  ok(keep.every(([w,h])=>!hits(w,h)),'rule leaves the sizes where every button already works: '+keep.filter(([w,h])=>hits(w,h)).map(z=>z.join(' x ')).join(', '));}
