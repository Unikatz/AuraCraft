const fs=require('fs');
const path=require('path'),{execFileSync,spawnSync}=require('child_process');
// Checks for the Wood Door new look (owner E4 a and E5 a, Approver 25 Dec): new pictures at the end of the list, the right picture for a
// single door, a stacked pair, an open door and stacks of 3 or 4, also after opening, closing or breaking one half; the outline is skipped
// only on the edge the door halves share; ids, name, saves and how the door works unchanged. (Set-up copied from tests/dec-w3.js.)
const GLASS_MODE=false;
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
const gx=X0+8,gz=Z0+10;

const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const TILE=t.TILE,NEW=['door_w1','door_wtop','door_wmid','door_wbot','door_wo1','door_wotop','door_womid','door_wobot'];
// 1) new pictures at the end of the picture list; no other block uses them; old pictures keep their place
const idx=NEW.map(n=>TILE[n]),maxOld=Math.max(...Object.keys(TILE).filter(n=>!NEW.includes(n)).map(n=>TILE[n]));
ok(idx.every(i=>i>maxOld)&&idx.join()===NEW.map((n,k)=>maxOld+1+k).join()&&maxOld+1+NEW.length<=256,'the 8 new door pictures come after every old picture ('+idx.join(',')+'), atlas not full');
ok(TILE.door_wood===maxOld-1&&TILE.door_wood_open===maxOld,'the old door pictures keep their place at the end of the old list');
ok(t.DEF.every((d,id)=>id===B.WOOD_DOOR||id===B.WOOD_DOOR_OPEN||!d.tt.some(x=>idx.includes(x))),'no other block uses the new pictures');
ok(t.DEF[B.WOOD_DOOR].name==='Wood Door'&&t.DEF[B.WOOD_DOOR_OPEN].name==='Open Wood Door'&&B.WOOD_DOOR===65&&B.WOOD_DOOR_OPEN===66&&Math.max(...Object.values(B))===66,'ids 65 and 66 and the names unchanged, no new ids');
ok(t.DEF[B.WOOD_DOOR].tt.join()===[TILE.door_wood,TILE.door_w1,TILE.door_wood].join()&&t.DEF[B.WOOD_DOOR_OPEN].tt.join()===[TILE.door_wood_open,TILE.door_wo1,TILE.door_wood_open].join(),'icon and sides use the new single-door picture; top and bottom keep the old one');
// 2) which picture each door block shows
const C=B.WOOD_DOOR,O=B.WOOD_DOOR_OPEN,nm=i=>Object.keys(TILE).find(n=>TILE[n]===i);
const setCol=ids=>{for(let k=1;k<=5;k++)t.setBlock(gx,FY+k,gz,ids[k-1]||0,0,true);};const pics=n=>[...Array(n)].map((_,k)=>nm(t.doorSide(t.get(gx,FY+1+k,gz),gx,FY+1+k,gz))).join(' ');
const cases=[[[C],'door_w1'],[[C,C],'door_wbot door_wtop'],[[O,O],'door_wobot door_wotop'],[[O],'door_wo1'],[[C,C,C],'door_wbot door_wmid door_wtop'],[[C,C,C,C],'door_wbot door_wmid door_wmid door_wtop'],
  [[O,C],'door_wo1 door_w1'],[[C,O],'door_w1 door_wo1'],[[O,O,C],'door_wobot door_wotop door_w1'],[[B.WOOD,C,B.GLASS],'x door_w1 x']];
for(const [ids,want] of cases){setCol(ids);const got=ids.map((id,k)=>id===C||id===O?nm(t.doorSide(id,gx,FY+1+k,gz)):'x').join(' ');ok(got===want,'pictures for '+ids.map(i=>i===C?'C':i===O?'O':'x').join('')+' (bottom first): '+got);}
// 3) after opening, closing and breaking one half
const use=y=>{P.x=gx+.5;P.z=gz+4.5;P.y=FY+1;clr();aim(gx+.5,FY+1.6,gz+3.5,gx+.5,y+.5,gz+1);t.doUse();};
setCol([C,C]);use(FY+1);ok(pics(2)==='door_wobot door_wotop','after opening a pair: the open frame runs through both');
use(FY+2);ok(pics(2)==='door_wbot door_wtop','after closing it again: one tall door');
t.setBlock(gx,FY+2,gz,0,0,true);ok(pics(1)==='door_w1','after breaking the top half: the bottom one is a small single door');
setCol([C,C]);t.setBlock(gx,FY+1,gz,0,0,true);ok(nm(t.doorSide(C,gx,FY+2,gz))==='door_w1','after breaking the bottom half: the top one is a small single door');
setCol([C,C,C]);use(FY+1);ok(pics(3)==='door_wobot door_wotop door_w1','stack of 3, bottom pair opened: open pair plus a small door on top');setCol([]);
// 4) the outline: the shader skips the dark line only for the door half pictures, only on the shared edge; nothing else in it changed
const J=t.DOOR_JOIN,nums=[...J.matchAll(/ti==(\d+)\.0/g)].map(m=>+m[1]);
const topN=[...J.split('}else{')[0].matchAll(/ti==(\d+)\.0/g)].map(m=>+m[1]).sort((a,b)=>a-b),botN=[...J.split('}else{')[1].matchAll(/ti==(\d+)\.0/g)].map(m=>+m[1]).sort((a,b)=>a-b);
ok(topN.join()===['door_wmid','door_wbot','door_womid','door_wobot'].map(n=>TILE[n]).sort((a,b)=>a-b).join()&&botN.join()===['door_wtop','door_wmid','door_wotop','door_womid'].map(n=>TILE[n]).sort((a,b)=>a-b).join(),'the line is skipped at the top edge only for the middle and bottom parts, at the bottom edge only for the top and middle parts');
ok(nums.every(n=>idx.includes(n)&&n!==TILE.door_w1&&n!==TILE.door_wo1),'only door half pictures are named, never a single door or any other picture');
// the same sum the shader does, for every pixel of every other picture: the line is drawn exactly as before
{let same=true;for(let ti=0;ti<256;ti++){if(nums.includes(ti))continue;const r=Math.floor(ti/16),c=ti%16;for(let py=0;py<16&&same;py++)for(let px=0;px<16;px++){const u=(c+(px+.5)/16)/16,v=(15-r+(py+.5)/16)/16;
  const t2=(15-Math.floor(v*16))*16+Math.floor(u*16);if(nums.includes(t2)){same=false;break;}}}
  ok(same,'no pixel of any other picture can take the door branch (all 256 atlas places, 16 x 16 pixels each)');}
const fsLine=(html.match(/\nvec2 lt=fract\(vUv\*16\.0\);vec2 q=abs\(lt-0\.5\)-vec2\(0\.5-0\.22\);([^\n]*)/)||[])[1]||'';
ok(fsLine.startsWith('${DOOR_JOIN}float sd=length(max(q,0.0))+min(max(q.x,q.y),0.0)-0.22;float ink=smoothstep(-0.075,-0.045,sd)*uInk*(1.0-smoothstep(20.0,44.0,vDist));')&&(html.match(/\$\{DOOR_JOIN\}/g)||[]).length===1,'the outline sum is unchanged apart from the one door step before it');
// 5) saves: a pair, opened, saves and loads with the same ids
setCol([C,C]);use(FY+1);t.persist();const sv=JSON.parse(global.saved);ok(!!sv&&t.get(gx,FY+1,gz)===O&&t.get(gx,FY+2,gz)===O,'opened pair is still ids 66 and 66 and the game saves as before (key aura-isles-save-v1)');setCol([]);
