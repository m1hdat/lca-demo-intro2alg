// Browser QA: install Playwright separately or expose it through NODE_PATH.
// Deck/build itself has no package dependency. Screenshots go outside the repo.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=__dirname,out=process.env.LCA_QA_DIR||path.join(os.tmpdir(),'lca-seminar-qa');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LCA_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'});
 const errors=[],failures=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
 const url='file:///'+path.join(root,'slide-lca.html').replaceAll('\\','/');await page.goto(url);await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.evaluate(()=>slides.length),25);assert.equal(await page.evaluate(()=>slides.slice(1).reduce((n,s)=>n+s.time,0)),1800);
 let states=0;
 for(let slide=0;slide<25;slide++){
  const max=await page.evaluate(i=>{gotoSlide(i);return slides[i].max;},slide);
  for(let beat=0;beat<=max;beat++){
   await page.evaluate(([i,n])=>{current=i;beats[i]=n;render();},[slide,beat]);
   const issues=await page.evaluate(()=>{
    const issues=[],stage=document.getElementById('stage').getBoundingClientRect();
    const status=document.querySelector('.slide-status')?.getBoundingClientRect();
    for(const el of document.querySelectorAll('#stage h2,#stage .explain,#stage .comparison,#stage .benchmark,#stage .code,#stage .array,#stage .slide-status,#stage .inline-controls')){
     const r=el.getBoundingClientRect();
     if(r.left<stage.left-1||r.right>stage.right+1||r.bottom>stage.bottom+1)issues.push('outside stage '+el.className);
     if(el.scrollWidth>el.clientWidth+2)issues.push('horizontal overflow '+el.className);
     if(status&&el.matches('.explain,.comparison,.benchmark,.code,.array')&&r.bottom>status.top+1)issues.push('covers status '+el.className+' '+Math.round(r.bottom)+' > '+Math.round(status.top));
     if(el.matches('.slide-status')&&el.scrollHeight>el.clientHeight+2)issues.push('status text overflow');
    }
    const header=document.querySelector('.slide-header'),body=document.querySelector('.slide-body');
    if(header&&header.scrollHeight>header.clientHeight+2)issues.push('header overflow');
    return issues;
   });
   if(issues.length)failures.push({slide,beat,issues});states++;
   await page.screenshot({path:path.join(out,`slide-${String(slide).padStart(2,'0')}-${beat}.png`)});
  }
 }
 console.log('Inspected states:',states,'layout issues:',JSON.stringify(failures));
 // Inline demos: real click paths, pair changes on the tree, reset and presets.
 for(const slide of [4,7,10,19]){
  await page.evaluate(i=>{gotoSlide(i);resetInlinePreset(i);},slide);
  const initial=await page.locator('#stage .tree-box').innerHTML();
  while(await page.locator('[data-inline=next]').isEnabled())await page.locator('[data-inline=next]').click();
  if(slide===7)assert((await page.locator('.slide-status').innerText()).includes('LCA(8,7) = 1'));
  if(slide===19){assert((await page.locator('.slide-status').innerText()).includes('tích lũy 10'));await page.locator('[data-inline=update10]').click();while(await page.locator('[data-inline=next]').isEnabled())await page.locator('[data-inline=next]').click();assert((await page.locator('.slide-status').innerText()).includes('tích lũy 8'));}
  await page.locator('[data-inline=reset]').click();if(slide!==19)assert.equal(await page.locator('#stage .tree-box').innerHTML(),initial);
  await page.locator('[data-role=u]').click();await page.locator('#stage [data-pick="9"]').click();
  await page.locator('[data-role=v]').click();await page.locator('#stage [data-pick="9"]').focus();await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(i=>getInline(i).u,slide),9);assert.equal(await page.evaluate(i=>getInline(i).v,slide),9);
  while(await page.locator('[data-inline=next]').isEnabled())await page.locator('[data-inline=next]').click();
  assert.equal(await page.evaluate(i=>{const d=getInline(i);return i===19?d.steps.at(-1).ans:d.steps.at(-1).lca;},slide),slide===19?2:9);
  await page.locator('[data-inline=preset]').click();assert.equal(await page.evaluate(i=>getInline(i).u,slide),8);
 }
 // Exhaustive inline query correctness with unchanged core as reference.
 const custom=await page.evaluate(()=>{let n=0,rendered=0;const issues=[];for(const i of [4,7,10,19])for(let u=1;u<=10;u++)for(let v=1;v<=10;v++){const d=getInline(i);d.u=u;d.v=v;refreshInline(i);const s=d.steps.at(-1),w=A.algo1(u,v).at(-1).lca;if(i===19){const m=d.model;const expected=Math.max(...wholePath(m,u,v).map(x=>m.loads[x]));if(s.ans!==expected)throw Error('HLD '+u+','+v);}else if(s.lca!==w)throw Error('LCA '+i+' '+u+','+v);n++;
  for(let beat=0;beat<d.steps.length;beat++){current=i;beats[i]=beat;render();const aside=document.querySelector('#stage .explain'),status=document.querySelector('.slide-status'),array=document.querySelector('#stage .array');if(aside.getBoundingClientRect().bottom>Math.min(status.getBoundingClientRect().top,array?.getBoundingClientRect().top||Infinity)+2||aside.scrollWidth>aside.clientWidth+2||status.scrollHeight>status.clientHeight+2)issues.push({i,u,v,beat});rendered++;}
 }for(const i of [4,7,10,19])resetInlinePreset(i);return {comparisons:n,rendered,issues};});
 const comparisons=custom.comparisons;console.log('Custom query layouts:',custom.rendered,'issues:',JSON.stringify(custom.issues));assert.deepEqual(custom.issues,[]);
 // Larger demos: default run, back/reset, change pair, HLD update, return focus/state.
 for(const [slide,mode]of [[7,'bl'],[10,'euler'],[19,'hld']]){
  await page.evaluate(i=>{gotoSlide(i);beats[i]=1;render();},slide);await page.locator('#openDemo').click();assert(await page.locator('#demo').isVisible());
  while(await page.locator('#dNext').isEnabled())await page.locator('#dNext').click();
  assert.equal(await page.evaluate(()=>demoState.steps.at(-1)[demoState.mode==='hld'?'ans':'lca']),mode==='hld'?10:1);
  await page.screenshot({path:path.join(out,`demo-${mode}.png`)});await page.locator('#dPrev').click();await page.locator('#dReset').click();
  if(mode==='hld'){await page.locator('#dDetails summary').click();await page.locator('#dNode').selectOption('2');await page.locator('#dValue').fill('22');await page.locator('#dUpdate').click();assert.equal(await page.evaluate(()=>demoState.steps.at(-1).ans),22);await page.locator('#dReset').click();await page.locator('#dOne').click();assert.equal(await page.evaluate(()=>demoState.steps.at(-1).ans),8);}
  await page.locator('#dU').selectOption('4');await page.locator('#dV').selectOption('4');assert.equal(await page.evaluate(()=>demoState.index),0);await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>current),slide);assert.equal(await page.evaluate(i=>beats[i],slide),1);
 }
 // Page navigation and fullscreen use the same 16:9 stage.
 await page.evaluate(()=>{gotoSlide(7);resetInlinePreset(7);});await page.locator('#stage').click({position:{x:20,y:180}});await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>beats[7]),1);await page.keyboard.press('r');assert.equal(await page.evaluate(()=>beats[7]),0);await page.keyboard.press('PageDown');assert.equal(await page.evaluate(()=>current),8);await page.keyboard.press('PageUp');assert.equal(await page.evaluate(()=>current),7);
 await page.locator('#fullBtn').click();assert(await page.evaluate(()=>!!document.fullscreenElement));assert.equal(await page.evaluate(()=>{const r=document.getElementById('deckFrame').getBoundingClientRect();return Math.round(r.width/r.height*1e6);}),1777778);await page.locator('#openDemo').click();assert(await page.locator('#demo').isVisible());await page.locator('#dClose').click();await page.locator('#fullBtn').click();
 await page.locator('#tocBtn').click();await page.locator('#toc [data-go="12"]').click();assert.equal(await page.evaluate(()=>current),12);await page.locator('#notesBtn').click();assert(await page.locator('#notes').isVisible());assert((await page.locator('#notesBody').innerText()).includes('TRỌNG SỐ CẠNH'));await page.locator('#closeNotes').click();
 for(const size of [{width:1280,height:720},{width:390,height:844}]){await page.setViewportSize(size);await page.evaluate(()=>{gotoSlide(7);resetInlinePreset(7);scale();});await page.locator('[data-inline=next]').click();await page.screenshot({path:path.join(out,`viewport-${size.width}.png`)});}
 // Standalone demo reuses the same source and design.
 await page.setViewportSize({width:1920,height:1080});await page.goto('file:///'+path.join(root,'web-demo/index.html').replaceAll('\\','/')+'?demo=hld');for(const mode of ['bl','euler','hld']){await page.locator('#dMode').selectOption(mode);await page.locator('#dNext').click();await page.locator('#dReset').click();assert.equal(await page.locator('#dMode').inputValue(),mode);}
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({states,comparisons,failures,errors},null,2));
 await browser.close();assert.deepEqual(failures,[]);console.log(`PASS ${states} states, ${comparisons} inline queries, browser interactions, fullscreen, phone viewport, offline assets. Screenshots: ${out}`);
})().catch(e=>{console.error(e);process.exit(1)});
