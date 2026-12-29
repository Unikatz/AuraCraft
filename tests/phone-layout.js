// Phone layout check in a real browser (approved 11, 14 and 18 Dec). Not part of run.sh, because it needs Playwright.
// Usage: node tests/phone-layout.js   (GAME=other/index.html checks another copy of the game; ONLY=... see below)
// It uses the game's real fonts (Dela Gothic One, M PLUS Rounded 1c) from a local copy, never added to the game:
//   npm i --prefix /some/dir @fontsource/dela-gothic-one @fontsource/m-plus-rounded-1c three@0.128.0
//   FONTSOURCE=/some/dir/node_modules/@fontsource THREE_JS=/some/dir/node_modules/three/build/three.min.js node tests/phone-layout.js
// (both are also found by themselves in tests/node_modules or ../node_modules). If the real fonts cannot be loaded, the first line
// says so with FAIL and every other result is only a rough guide.
// Required sizes: for every guide step and every house part the card covers no joystick, touch button, menu, map or hotbar; Hide and
// Skip are at least 44 x 44 px and tappable; every menu button is on screen with nothing on top, with the guide on, opened up and
// closed again, hidden and skipped; the tap that closes an opened step does nothing in the game; touch buttons at least 44 px high.
// Short upright phones (18 Dec): the layout switch both ways (browser bars sliding away) keeps a finger on the joystick or Jump working,
// and an opened step stays open. Sizes where every button already worked look exactly as the live game (origin/main).
// KNOWN lines are known, unfixed problems (not a pass). REPORT lines are measured and reported, not promised.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{chromium}=require('playwright');
const find=(env,rel)=>{if(process.env[env])return process.env[env];for(const d of [path.join(__dirname,'node_modules'),path.join(__dirname,'..','node_modules')]){const p=path.join(d,rel);if(fs.existsSync(p))return p;}return null;};
const FONTS=find('FONTSOURCE','@fontsource'),THREE=find('THREE_JS','three/build/three.min.js');
const FONT_CSS=FONTS&&[['dela-gothic-one','400.css'],['m-plus-rounded-1c','500.css'],['m-plus-rounded-1c','700.css'],['m-plus-rounded-1c','800.css']].map(([p,f])=>{
  try{return fs.readFileSync(path.join(FONTS,p,f),'utf8').replace(/url\(\.\/files\//g,`url(https://fonts.gstatic.com/local/${p}/`);}catch(e){return '';}}).join('\n');
const REQUIRED={'iPhone 13 upright':[390,664],'360 x 640':[360,640],'iPhone 13 sideways':[750,342],'iPhone SE sideways':[568,320],'Pixel 7 sideways':[863,360],
  'upright 320 x 568':[320,568],'upright 360 x 560':[360,560],'upright 375 x 553':[375,553],'upright 390 x 580':[390,580],
  // 29 Dec: the sizes the widened rule covers (Approver, 25 Dec)
  'upright 393 x 580':[393,580],'upright 412 x 560':[412,560],'upright 412 x 600':[412,600],'upright 430 x 600':[430,600],'upright 320 x 640':[320,640],'upright 320 x 664':[320,664]};
// ONLY=320x568,390x580 runs just the main checks at those sizes (for quick tries while building)
const ONLY=process.env.ONLY;if(ONLY){for(const k in REQUIRED)delete REQUIRED[k];for(const z of ONLY.split(','))REQUIRED['only '+z]=z.split('x').map(Number);}
const KNOWN={'very short sideways 568 x 270':[568,270]};
const REPORT={'upright 320 x 480':[320,480],'upright 320 x 621':[320,621]};
// sizes where every menu button already worked in the live game: must look exactly the same (touch, unless said otherwise)
// (29 Dec: 412 x 580 left this list, it was blocked and is now inside the widened rule; added the sizes just outside the new rule)
const SAME=[[390,664],[360,640],[360,601],[360,620],[375,601],[375,620],[390,601],[390,620],[412,601],[430,620],[351,640],[339,664],[412,915],[430,932],[768,1024],[750,342],[1280,800,'computer']];
const HOOK=fs.readFileSync(path.join(__dirname,'hook.js'),'utf8')+'window.__q=(k,more,plan)=>{if(k<0){const s=-k-1;tut.more=false;tut.step=5;build={kind:plan?"plan":"house",stage:s,ox:30,oz:30,base:20};}else{build=null;tut.more=more;tut.step=k;if(k===15)tut.site.tre={x:30,y:20,z:30};}renderQuest(false);$("quest").style.animation="none";};window.__joy=()=>({joyX,joyY,joyId,touchJump});\n';
const hook=h=>h.replace(/\}\)\(\);\n<\/script>/,m=>HOOK+m);
const html=hook(fs.readFileSync(process.env.GAME||path.join(__dirname,'..','index.html'),'utf8'));
let liveHtml=null;for(const ref of ['origin/main','main']){try{liveHtml=hook(execFileSync('git',['show',ref+':index.html'],{cwd:path.join(__dirname,'..'),encoding:'utf8',stdio:['ignore','pipe','ignore'],maxBuffer:64e6}));break;}catch(e){}}
// the live game with this build's version label, so the label's own width does not count as a difference
const VER=(html.match(/const VERSION='([^']*)'/)||[])[1];if(liveHtml&&VER)liveHtml=liveHtml.replace(/const VERSION='[^']*'/,`const VERSION='${VER}'`);
const look=()=>{const $=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),q=$('#quest'),bad=[],hit=(a,b)=>a.left<b.right-.01&&b.left<a.right-.01&&a.top<b.bottom-.01&&b.top<a.bottom-.01;
  const free=e=>{const r=R(e),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t===e||e.contains(t);};
  for(const b of document.querySelectorAll('#menu button')){const r=R(b);if(!free(b)||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)bad.push('menu '+b.textContent);}
  for(const s of ['#joy','#tbtns','#hotbar','#mapBox'])if(hit(R($('#menu')),R($(s))))bad.push('menu over '+s);
  for(const b of document.querySelectorAll('#tbtns button'))if(R(b).height<44)bad.push('touch button '+b.textContent+' '+R(b).height+' px high');
  if(!q.hidden){for(const s of ['#joy','#tbtns','#hotbar','#mapBox','#menu'])if(hit(R(q),R($(s))))bad.push('card over '+s+' ('+$('#qTitle').textContent+')');
    if(q.scrollWidth>q.clientWidth)bad.push('card text cut ('+$('#qTitle').textContent+')');
    for(const s of ['#qHide','#qSkip']){const r=R($(s));if(!r.width&&q.classList.contains('min'))continue;if(r.width<44||r.height<44||!free($(s)))bad.push(s+' '+r.width+' x '+r.height);}}
  return bad;};
const shape=()=>[...document.querySelectorAll('#hud *, #touch, #touch *')].filter(e=>e.id||e.tagName==='BUTTON').map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);
  return (e.id||e.textContent)+':'+[r.left,r.top,r.width,r.height].map(v=>Math.round(v*10)/10)+':'+c.fontSize+':'+c.padding;}).join('|');
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1;};
  const open=async(width,height,src=html,touch=true)=>{const ctx=await br.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.route('http://game/',r=>r.fulfill({contentType:'text/html',body:src}));
    if(THREE)await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(THREE)}));
    if(FONT_CSS){await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:FONT_CSS}));
      await p.route('https://fonts.gstatic.com/local/**',r=>{const u=new URL(r.request().url()).pathname.split('/');try{r.fulfill({body:fs.readFileSync(path.join(FONTS,u[2],'files',u[3]))});}catch(e){r.abort();}});}
    await p.goto('http://game/',{waitUntil:'domcontentloaded'});await p.click('#world-grass');await p.waitForFunction(()=>window.__t.tut,null,{timeout:60000});await p.waitForTimeout(800);
    return {ctx,p,errs};};
  // 0) the real fonts
  {const {ctx,p}=await open(390,664);const f=await p.evaluate(async()=>{const L=[['800 13px "M PLUS Rounded 1c"'],['700 13px "M PLUS Rounded 1c"'],['500 13px "M PLUS Rounded 1c"'],['16px "Dela Gothic One"']];
      for(const [s] of L)try{await Promise.race([document.fonts.load(s,'Aa'),new Promise(r=>setTimeout(r,8000))]);}catch(e){}return L.map(([s])=>document.fonts.check(s,'Aa')&&[...document.fonts].some(ff=>s.includes(ff.family.replace(/"/g,''))&&ff.status==='loaded'));});
    ok(f.every(Boolean),f.every(Boolean)?'real fonts loaded (Dela Gothic One, M PLUS Rounded 1c 500, 700, 800)':'real fonts NOT loaded ('+(FONTS?'local copy at '+FONTS+' incomplete':'no local copy found, set FONTSOURCE')+'): every result below uses fallback fonts and is only a rough guide');await ctx.close();}
  const run=async(n,width,height,mode)=>{const {ctx,p,errs}=await open(width,height),out=[];const res=(c,m)=>{out.push([c,m]);};
    const tap=async(s,i=0)=>{const a=await p.evaluate(([s,i])=>{const r=document.querySelectorAll(s)[i].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];},[s,i]);await p.touchscreen.tap(...a);await p.waitForTimeout(50);};
    let bad=[];for(let k=-5;k<20;k++){await p.evaluate(k=>__q(k,k>=8),k);bad.push(...await p.evaluate(look));}
    for(let k=-5;k<0;k++){await p.evaluate(k=>__q(k,false,true),k);bad.push(...await p.evaluate(look));}
    res(!bad.length,n+': card and menu clear at all 20 steps, 5 house parts and 5 blueprint parts '+[...new Set(bad)].join('; '));
    // 25 Dec condition: "Tell us" can be tapped, named on its own (guide on at step 3, and with the guide hidden)
    {await p.evaluate(()=>__q(2));const tl=[await p.evaluate(()=>{const b=document.querySelector('#bTell'),r=b.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return(t===b||b.contains(t))&&r.top>=0&&r.bottom<=innerHeight;})];
      res(tl.every(Boolean),n+': "Tell us" can be tapped with the guide on');}
    await p.evaluate(()=>{__q(2);document.querySelector('#bSound').click();});bad=await p.evaluate(look);await tap('#qHide');bad.push(...await p.evaluate(look));res(!bad.length&&await p.evaluate(()=>document.querySelector('#quest').classList.contains('min')),n+': Hide works, menu clear when hidden, also with "Sound off" '+bad.join('; '));await tap('#qHide');
    const snap=()=>p.evaluate(()=>{let h=0;const v=__t.vox;for(let i=0;i<v.length;i++)h=(h*31+v[i])|0;return[h,__t.S.slot,document.querySelector('#panel').hidden,document.querySelector('#toast').textContent,__t.S.tut.step].join();});
    await p.evaluate(()=>__q(5));bad=[];const after=[];for(const [s,i] of [['[data-act=break]',0],['[data-act=place]',0],['[data-act=use]',0],['[data-act=bag]',0],['#bShop',0],['.slot',3],['#game',0]]){const a=await snap();await tap('#qTitle');const open=await p.evaluate(()=>document.querySelector('#quest').classList.contains('cx')&&document.querySelector('#qText').offsetHeight>0);await tap(s,i);
      if(!open||a!==await snap()||await p.evaluate(()=>document.querySelector('#quest').classList.contains('cx')))bad.push(s);after.push(...await p.evaluate(look));}
    res(!bad.length,n+': a tap opens the step, the closing tap does nothing in the game '+bad.join('; '));
    res(!after.length,n+': menu clear after a step was opened and closed again '+[...new Set(after)].join('; '));
    const s0=await p.evaluate(()=>document.querySelector('#panel').hidden);let shop=false;try{await tap('#bShop');shop=s0&&await p.evaluate(()=>!document.querySelector('#panel').hidden&&document.querySelector('#ptitle').textContent.length>0);}catch(e){}res(shop,n+': Shop opens');await p.evaluate(()=>__t.closePanel());
    await tap('#qSkip');bad=await p.evaluate(look);res(!bad.length&&await p.evaluate(()=>document.querySelector('#quest').hidden),n+': Skip guide works, menu clear after it '+bad.join('; '));
    res(!errs.length,n+': no page errors '+errs.join('; '));await ctx.close();
    if(mode==='required')for(const [c,m] of out)ok(c,m);
    else{const failed=out.filter(o=>!o[0]);console.log((mode==='known'?'KNOWN ':'REPORT ')+n+': '+(failed.length?failed.length+' of '+out.length+' checks fail: '+failed.map(o=>o[1]).join(' / '):'all '+out.length+' checks pass'));}
    return out.filter(o=>!o[0]).length;};
  for(const n in REQUIRED)await run(n,...REQUIRED[n],'required');
  if(ONLY){await br.close();return;}
  for(const n in KNOWN)await run(n,...KNOWN[n],'known');
  // 320 x 480 must be no worse than the live game: count blocked menu buttons with the guide skipped
  {const blocked=async src=>{const {ctx,p}=await open(320,480,src);await p.evaluate(()=>document.querySelector('#qSkip').click());await p.waitForTimeout(200);const b=(await p.evaluate(look)).filter(x=>/^menu (?!over)/.test(x));await ctx.close();return b;};
    for(const n in REPORT)await run(n,...REPORT[n],'report');
    if(liveHtml){const now=await blocked(html),live=await blocked(liveHtml);ok(now.length<=live.length,`upright 320 x 480 no worse than the live game: ${now.length} of 10 menu buttons blocked with the guide skipped (live game: ${live.length}) ${now.join(', ')}`);}
    else ok(false,'upright 320 x 480: could not read origin/main to compare');}
  // long map words (far from home, deep underground) make the map box 2 lines taller on upright phones: measured and reported, guide skipped
  {const LONG=()=>{const u=()=>{document.querySelector('#whereA').innerHTML='<span class="arr">\u2197</span>Home 128 blocks';document.querySelector('#whereB').textContent='Underground, 12 blocks deep';};u();setInterval(u,20);};
    const count=async(w,h,src)=>{const {ctx,p}=await open(w,h,src);await p.evaluate(()=>document.querySelector('#qSkip').click());await p.evaluate(LONG);await p.waitForTimeout(400);
      const b=(await p.evaluate(look)).filter(x=>/^menu (?!over)/.test(x)).map(x=>x.slice(5));await ctx.close();return b;};
    for(const [w,h] of [[320,568],[360,560],[375,553],[390,580],[360,640],[390,664]]){const now=await count(w,h,html),live=liveHtml?await count(w,h,liveHtml):['?'];
      console.log(`REPORT ${w} x ${h} upright with long map words ("Home 128 blocks", "Underground, 12 blocks deep"): ${now.length} of 10 menu buttons blocked${now.length?' ('+now.join(', ')+')':''}; live game: ${live.length}`);}}
  // 18 Dec: the layout switch on short upright phones (browser bars sliding in and out), both ways. The guide card follows within
  // a fifth of a second (the game refits it 5 times a second), so each check waits 0.7 s after the switch.
  {const {ctx,p,errs}=await open(390,664),cdp=await ctx.newCDPSession(p);const at=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];},s);
    const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i)=>({x,y,id:i}))});
    // the map words are kept short here (the player walks while testing); long map words are reported above
    await p.evaluate(()=>{setInterval(()=>{document.querySelector('#whereA').textContent='You are home';document.querySelector('#whereB').textContent='Above ground';},20);});
    const size=async h=>{await p.setViewportSize({width:390,height:h});await p.waitForTimeout(700);};
    for(const [a,b] of [[664,580],[580,664],[620,553],[553,620]]){await size(a);
      // finger on the joystick
      let [x,y]=await at('#joy');await touch('touchStart',[[x,y]]);await touch('touchMove',[[x,y-40]]);await p.waitForTimeout(50);const j0=await p.evaluate(()=>__joy());
      await size(b);const j1=await p.evaluate(()=>__joy());
      [x,y]=await at('#joy');await touch('touchMove',[[x+40,y]]);await p.waitForTimeout(50);const j2=await p.evaluate(()=>__joy());await touch('touchEnd',[]);await p.waitForTimeout(50);const j3=await p.evaluate(()=>__joy());
      const jok=j0.joyId!==null&&j0.joyY<0&&j1.joyId===j0.joyId&&j1.joyY===j0.joyY&&j2.joyX>0&&j3.joyId===null&&j3.joyX===0&&j3.joyY===0;
      ok(jok,`switch ${a} -> ${b} px high with a finger on the joystick: it keeps walking, follows the finger after the switch and stops when let go`+(jok?'':' '+JSON.stringify([j0,j1,j2,j3])));
      await size(a);
      // finger on Jump
      [x,y]=await at('[data-act=jump]');await touch('touchStart',[[x,y]]);await p.waitForTimeout(50);const u0=await p.evaluate(()=>__joy().touchJump);await size(b);
      const u1=await p.evaluate(()=>__joy().touchJump);await touch('touchEnd',[]);await p.waitForTimeout(50);const u2=await p.evaluate(()=>__joy().touchJump);
      ok(u0&&u1&&!u2,`switch ${a} -> ${b} px high with a finger on Jump: still jumping during the switch, stops when let go`);
      const bad=(await p.evaluate(look)).filter(x=>/^menu (?!over)|over #menu/.test(x));ok(!bad.length,`after the switch to ${b} px high every menu button can be tapped and the card covers no menu button `+bad.join('; '));}
    // an opened guide step stays open across the switch both ways, and one tap closes it (opened at 580 px, where the card shows only the title)
    const isOpen=()=>p.evaluate(()=>document.querySelector('#quest').classList.contains('cx'));const st=[];
    for(const other of [664,553]){await size(580);await p.evaluate(()=>{window.__q(13);});await p.waitForTimeout(700);
      const o=[await p.evaluate(()=>document.querySelector('#quest').classList.contains('ct'))];const [qx,qy]=await at('#qTitle');await p.touchscreen.tap(qx,qy);await p.waitForTimeout(100);
      o.push(await isOpen());await size(other);o.push(await isOpen());await size(580);o.push(await isOpen());await p.touchscreen.tap(195,40);await p.waitForTimeout(100);o.push(!await isOpen());st.push(o);}
    const sok=st.every(o=>o.every(Boolean));ok(sok,'an opened guide step stays open while the layout switches both ways, and one tap closes it'+(sok?'':' '+JSON.stringify(st)));
    ok(!errs.length,'layout switch: no page errors '+errs.join('; '));await ctx.close();}
  // sizes where every menu button already worked: the build looks exactly like the live game
  // (measured up to 3 times, because toasts and the clock chip change with time; the first difference is shown)
  if(liveHtml)for(const [w,h,kind] of SAME){const t=kind!=='computer',A=await open(w,h,html,t),B=await open(w,h,liveHtml,t);let diff='';
      for(const step of ['on','skipped'])for(let tries=0;tries<3;tries++){
        for(const x of [A,B])await x.p.evaluate(step=>{if(step==='on')__q(2);else if(!document.querySelector('#quest').hidden)document.querySelector('#qSkip').click();document.querySelector('#toast').classList.remove('on');document.querySelector('#toast').textContent='';},step);
        await A.p.waitForTimeout(600);const a=(await A.p.evaluate(shape)).split('|'),b=(await B.p.evaluate(shape)).split('|');
        const i=a.findIndex((v,k)=>v!==b[k]);diff=i<0&&a.length===b.length?'':`guide ${step}: ${a[i]} (live: ${b[i]})`;if(!diff)break;}
      ok(!diff,`${w} x ${h} ${kind||'touch'}: looks exactly like the live game (guide on and skipped) ${diff}`);await A.ctx.close();await B.ctx.close();}
  else ok(false,'could not read origin/main to compare the unchanged sizes');
  await br.close();})();
