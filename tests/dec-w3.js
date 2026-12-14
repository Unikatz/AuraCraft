const fs=require('fs');
const path=require('path'),{execFileSync,spawnSync}=require('child_process');
// Checks for build 2026.12-w3: Wood Door step 2, the Wood Door can be placed (Approver, 11 Dec; built early on the owner's request, 14 Dec).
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
// 1) it is in the Blocks bag and can be picked
const before=created.length;t.openBag();const items=created.slice(before).filter(e=>e.className==='item');
const wd=items.find(e=>/Wood Door/.test(String(e.innerHTML)));
ok(!!wd&&!items.some(e=>/Open Wood Door/.test(String(e.innerHTML))),'Blocks bag shows the Wood Door (and not the Open Wood Door)');
if(wd)wd.onclick();ok(t.S.hotbar[t.S.slot]===B.WOOD_DOOR,'tapping it in the bag puts the Wood Door in the hotbar');
// 2) place 2 stacked Wood Doors with Place
const placeOn=(y)=>{P.x=gx+.5;P.z=gz+3.5;P.y=y+2;aim(gx+.5,y+3.6,gz+3.5,gx+.5,y+1.001,gz+.5);t.doPlace();};
for(let k=1;k<=3;k++)t.setBlock(gx,FY+k,gz,0,0,true);
placeOn(FY);placeOn(FY+1);
ok(t.get(gx,FY+1,gz)===B.WOOD_DOOR&&t.get(gx,FY+2,gz)===B.WOOD_DOOR&&t.get(gx,FY+3,gz)===0,'Place puts 2 Wood Doors one on top of the other');
// 3) one Use opens both, a second Use closes both, a third stacked block does not move
const col=()=>[1,2,3].map(k=>{const v=t.get(gx,FY+k,gz);return v===B.WOOD_DOOR?'C':v===B.WOOD_DOOR_OPEN?'O':v?'x':'-';}).join('');
const use=y=>{P.x=gx+.5;P.z=gz+4.5;P.y=FY+1;clr();aim(gx+.5,FY+1.6,gz+3.5,gx+.5,y+.5,gz+1);t.doUse();return col()+' '+toastTxt();};
const u1=use(FY+1),u2=use(FY+2);
ok(/^OO- .*Wood door opened/.test(u1)&&/^CC- .*Wood door closed/.test(u2),'placed Wood Door: one Use opens both ('+u1+'), a second closes both ('+u2+')');
t.setBlock(gx,FY+3,gz,B.WOOD_DOOR,0,true);const u3=use(FY+1);
ok(u3.startsWith('OOC'),'a third stacked Wood Door does not move: '+u3.slice(0,3));
for(let k=1;k<=3;k++)t.setBlock(gx,FY+k,gz,0,0,true);
// 4) the Glass Rock door works as before (same case list as build 2026.12-w1)
const glass=doorRun(B.GLASS,B.GLASS_OPEN).map(r=>r.slice(0,3));
ok(glass.join()==='OO-,CC-,OO-,CC-,CC-,OO-,OO-,OO-,OOC,OOC,COO,O--','Glass Rock door unchanged: '+glass.join(' '));
// 5) no new ids: the Wood Door ids are still the last two
ok(B.WOOD_DOOR===65&&B.WOOD_DOOR_OPEN===66&&Math.max(...Object.values(B))===66,'no new block ids (Wood Door 65, Open Wood Door 66 still last)');
