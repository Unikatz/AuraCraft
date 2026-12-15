// Phone layout check in a real browser (approved 11 and 14 Dec). Not part of run.sh, because it needs Playwright.
// Usage: node tests/phone-layout.js   (set THREE_JS to a local copy of three.js r128 if the browser has no internet)
// For every guide step and every house part: the card covers no joystick, touch button, menu, map or hotbar; Hide and Skip are at
// least 44 x 44 px and tappable; every menu button is on screen with nothing on top, with the guide on, hidden and skipped;
// the tap that closes an opened step does nothing in the game.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const SIZES={'iPhone 13 upright':[390,664],'360 x 640':[360,640],'iPhone 13 sideways':[750,342],'iPhone SE sideways':[568,320],'Pixel 7 sideways':[863,360]};
const HOOK=fs.readFileSync(path.join(__dirname,'hook.js'),'utf8')+'window.__q=(k,more,plan)=>{if(k<0){const s=-k-1;tut.more=false;tut.step=5;build={kind:plan?"plan":"house",stage:s,ox:30,oz:30,base:20};}else{build=null;tut.more=more;tut.step=k;if(k===15)tut.site.tre={x:30,y:20,z:30};}renderQuest(false);$("quest").style.animation="none";};\n';
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace(/\}\)\(\);\n<\/script>/,m=>HOOK+m);
const look=()=>{const $=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),q=$('#quest'),bad=[],hit=(a,b)=>a.left<b.right-.01&&b.left<a.right-.01&&a.top<b.bottom-.01&&b.top<a.bottom-.01;
  const free=e=>{const r=R(e),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t===e||e.contains(t);};
  for(const b of document.querySelectorAll('#menu button')){const r=R(b);if(!free(b)||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)bad.push('menu '+b.textContent);}
  for(const s of ['#joy','#tbtns','#hotbar','#mapBox'])if(hit(R($('#menu')),R($(s))))bad.push('menu over '+s);
  if(!q.hidden){for(const s of ['#joy','#tbtns','#hotbar','#mapBox','#menu'])if(hit(R(q),R($(s))))bad.push('card over '+s+' ('+$('#qTitle').textContent+')');
    if(q.scrollWidth>q.clientWidth)bad.push('card text cut ('+$('#qTitle').textContent+')');
    for(const s of ['#qHide','#qSkip']){const r=R($(s));if(!r.width&&q.classList.contains('min'))continue;if(r.width<44||r.height<44||!free($(s)))bad.push(s+' '+r.width+' x '+r.height);}}
  return bad;};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
  for(const n in SIZES){const [width,height]=SIZES[n],ctx=await br.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.route('http://game/',r=>r.fulfill({contentType:'text/html',body:html}));if(process.env.THREE_JS)await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(process.env.THREE_JS)}));
    await p.goto('http://game/',{waitUntil:'domcontentloaded'});await p.click('#world-grass');await p.waitForFunction(()=>window.__t.tut,null,{timeout:60000});await p.waitForTimeout(800);
    const tap=async(s,i=0)=>{const a=await p.evaluate(([s,i])=>{const r=document.querySelectorAll(s)[i].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];},[s,i]);await p.touchscreen.tap(...a);await p.waitForTimeout(50);};
    let bad=[];for(let k=-5;k<20;k++){await p.evaluate(k=>__q(k,k>=8),k);bad.push(...await p.evaluate(look));}
    for(let k=-5;k<0;k++){await p.evaluate(k=>__q(k,false,true),k);bad.push(...await p.evaluate(look));}
    ok(!bad.length,n+': card and menu clear at all 20 steps, 5 house parts and 5 blueprint parts '+[...new Set(bad)].join('; '));
    await p.evaluate(()=>{__q(2);document.querySelector('#bSound').click();});bad=await p.evaluate(look);await tap('#qHide');bad.push(...await p.evaluate(look));ok(!bad.length&&await p.evaluate(()=>document.querySelector('#quest').classList.contains('min')),n+': Hide works, also with "Sound off" '+bad.join('; '));await tap('#qHide');
    const snap=()=>p.evaluate(()=>{let h=0;const v=__t.vox;for(let i=0;i<v.length;i++)h=(h*31+v[i])|0;return[h,__t.S.slot,document.querySelector('#panel').hidden,document.querySelector('#toast').textContent,__t.S.tut.step].join();});
    await p.evaluate(()=>__q(5));bad=[];for(const [s,i] of [['[data-act=break]',0],['[data-act=place]',0],['[data-act=use]',0],['[data-act=bag]',0],['#bShop',0],['.slot',3],['#game',0]]){const a=await snap();await tap('#qTitle');const open=await p.evaluate(()=>document.querySelector('#quest').classList.contains('cx')&&document.querySelector('#qText').offsetHeight>0);await tap(s,i);
      if(!open||a!==await snap()||await p.evaluate(()=>document.querySelector('#quest').classList.contains('cx')))bad.push(s);}
    ok(!bad.length,n+': a tap opens the step, the closing tap does nothing in the game '+bad.join('; '));
    const s0=await p.evaluate(()=>document.querySelector('#panel').hidden);await tap('#bShop');ok(s0&&await p.evaluate(()=>!document.querySelector('#panel').hidden&&document.querySelector('#ptitle').textContent.length>0),n+': Shop opens');await p.evaluate(()=>__t.closePanel());
    await tap('#qSkip');bad=await p.evaluate(look);ok(!bad.length&&await p.evaluate(()=>document.querySelector('#quest').hidden),n+': Skip guide works, menu clear after it '+bad.join('; '));
    ok(!errs.length,n+': no page errors '+errs.join('; '));await ctx.close();}
  await br.close();})();
