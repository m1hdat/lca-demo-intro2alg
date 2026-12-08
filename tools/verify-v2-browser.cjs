const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..'),out=process.env.LCA_QA_DIR||path.join(os.tmpdir(),'lca-v2-review');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LCA_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1920,height:1080},reducedMotion:'reduce'}),errors=[],failures=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
 await page.context().setOffline(true);
 await page.goto('file:///'+path.join(root,'slide-lca.html').replaceAll('\\','/'));await page.evaluate(()=>document.fonts.ready);
 // Navigation is visible only on Thank You, including after mouse movement.
 assert.equal(await page.locator('#dock').evaluate(el=>getComputedStyle(el).opacity),'0');
 assert.equal(await page.locator('#sectionBreadcrumb').evaluate(el=>getComputedStyle(el).opacity),'1');
 await page.mouse.move(300,300);await page.waitForTimeout(250);
 assert.equal(await page.locator('#dock').isVisible(),false);
 await page.keyboard.press('End');assert(await page.locator('#dock').isVisible());assert(!(await page.locator('#sectionBreadcrumb').isVisible()));
 await page.locator('#prev').click();assert.equal(await page.evaluate(()=>current),30);assert(!(await page.locator('#dock').isVisible()));
 await page.evaluate(()=>{gotoSlide(4);resetInlinePreset(4);});
 assert.equal(await page.locator('#sectionBreadcrumb').textContent(),'LCA · Parent Array');
 await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>beats[4]),1);
 await page.keyboard.press('r');assert.equal(await page.evaluate(()=>beats[4]),0);
 await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>current),4);assert.equal(await page.evaluate(()=>beats[4]),1);
 assert.equal(await page.locator('#stage [data-motion="label-u"]').getAttribute('data-node'),'4');
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>current),4);assert.equal(await page.evaluate(()=>beats[4]),0);
 await page.evaluate(()=>{beats[4]=slides[4].max;render();});await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>current),5);
 assert.equal(await page.locator('#sectionBreadcrumb').textContent(),'LCA · Binary Lifting');
 await page.keyboard.press('n');assert(await page.locator('#notes').isVisible());await page.keyboard.press('n');assert(!(await page.locator('#notes').isVisible()));
 await page.keyboard.press('m');assert(await page.locator('#toc').isVisible());await page.keyboard.press('Escape');
 await page.keyboard.press('f');assert(await page.evaluate(()=>!!document.fullscreenElement));await page.keyboard.press('f');
 const stepForward=async()=>{await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('Space');};
 const sequence=await page.evaluate(()=>SLIDE_SEQUENCE);assert.equal(sequence.length,31);
 for(const id of sequence){
  if(!await page.evaluate(id=>slides[id].demo,id))continue;
  await page.evaluate(id=>{gotoSlide(id);beats[id]=0;render();document.activeElement?.blur();},id);
  await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>current),id);assert.equal(await page.evaluate(()=>beats[current]),1);
  await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>beats[current]),0);
 }
 let states=0;
 for(const viewport of [{width:1920,height:1080},{width:1280,height:720}]){
 await page.setViewportSize(viewport);
 for(const id of sequence){const max=await page.evaluate(id=>{gotoSlide(id);return slides[id].max;},id);
  for(let step=0;step<=max;step++){
   await page.evaluate(([id,n])=>{current=id;beats[id]=n;render();},[id,step]);
   await page.mouse.move(400+step,100);assert.equal(await page.locator('#dock').isVisible(),id===24);
   assert.equal(await page.locator('#sectionBreadcrumb').isVisible(),id!==24);
   const issues=await page.evaluate(()=>{
    const result=[],stage=document.getElementById('stage').getBoundingClientRect(),status=document.querySelector('.slide-status'),sr=status&&getComputedStyle(status).display!=='none'?status.getBoundingClientRect():null;
    const visible=el=>{const css=getComputedStyle(el);return css.display!=='none'&&css.visibility!=='hidden'&&!el.closest('.not-yet');};
    const selectors='#stage h1,#stage h2,#stage h3,#stage .explain,#stage .seminar-code,#stage .source-line,#stage .source-block,#stage .academic-note,#stage .math-line,#stage .up-table,#stage .euler-array,#stage .opening-caption,#stage .sparse-cells,#stage .total-costs,#stage .compare-visual,#stage .compare-foot,#stage .compare-method,#stage .jump-formula-notes,#stage .notation-note,#stage .st-recurrence,#stage .st-build-cost,#stage .sparse-build-layout,#stage .focus-euler,#stage .proof-conclusion,#stage .query-phase-label,#stage .parent-query-cost,#stage .binary-rule,#stage .euler-symbols,#stage .rmq-array-caption,#stage .slide-body button,#stage .slide-body p,#stage .general-jump-layout,#stage .general-jump-diagram,#stage .general-jump-copy,#stage .compare-use,#stage .parent-chain,#stage .reference-entry,#stage .reference-entry a,#stage .slide-status,#stage .bench-environment,#stage .inline-controls';
    for(const el of document.querySelectorAll(selectors)){if(!visible(el))continue;const r=el.getBoundingClientRect(),name=el.className?.baseVal||el.className||el.tagName;
     if(r.left<stage.left-2||r.right>stage.right+2||r.top<stage.top-2||r.bottom>stage.bottom+2)result.push('outside stage: '+name);
     if(el.clientWidth&&el.scrollWidth>el.clientWidth+3)result.push('horizontal overflow: '+name+' '+el.scrollWidth+'/'+el.clientWidth);
     if(sr&&el.closest('.slide-body')&&r.bottom>sr.top-4)result.push('over status: '+name+' '+Math.round(r.bottom)+'/'+Math.round(sr.top));
     if(el.matches('.slide-status')&&el.scrollHeight>el.clientHeight+3)result.push('status vertical overflow');
    }
    for(const el of document.querySelectorAll('#stage .slide-body>*,#stage .cover-copy,#stage .cover-tree')){if(!visible(el))continue;const r=el.getBoundingClientRect();if(sr&&r.bottom>sr.top-4)result.push('body over status '+el.className);}
    return [...new Set(result)];
   });
   if(issues.length)failures.push({width:viewport.width,id,number:sequence.indexOf(id),step,issues});states++;
   const footer=page.locator('#stage .inline-controls');assert.equal(await footer.count(),1);
   const isDemo=await page.locator('#stage').getAttribute('data-demo')==='true';
   if(isDemo){assert.equal(await footer.locator('[data-inline="next"]').count(),1);assert((await footer.textContent()).includes('Space = bước tiếp'));}
   else{assert(await page.locator('#stage').getAttribute('data-takeaway'));assert.equal(await footer.locator('button').count(),0);}
   assert.equal(await footer.isVisible(),false,`footer must stay hidden ${id}:${step}`);
   if(step===max||((sequence.indexOf(id)<=16||id===30)&&(id!==9||[0,3,5,6,14,27].includes(step))))await page.screenshot({path:path.join(out,`slide-${String(sequence.indexOf(id)).padStart(2,'0')}-id${id}-${step}-${viewport.width}.png`)});
  }
 }
 }
 await page.setViewportSize({width:1920,height:1080});
 if(failures.length){fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({states,failures,errors},null,2));await browser.close();assert.deepEqual(failures,[]);}
 // Labels in the opening hierarchy must fit their own node, not just the slide.
 await page.evaluate(()=>{gotoSlide(2);beats[2]=2;render();});
 assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.opening-node')].flatMap(g=>{const t=g.querySelector('text').getBoundingClientRect(),r=g.querySelector('rect').getBoundingClientRect();return t.left<r.left+3||t.right>r.right-3?[g.textContent]:[];})),[]);
 // Inline presets and actual node selection, including IDs above ten.
 for(const id of [4,7,10]){
  await page.evaluate(id=>{gotoSlide(id);resetInlinePreset(id);},id);
  if(id===7){await page.locator('[data-pair="8,15"]').click();assert.equal(await page.evaluate(()=>getInline(7).v),15);await page.locator('[data-pair="8,5"]').click();assert.equal(await page.evaluate(()=>getInline(7).v),5);
   await page.evaluate(()=>{setInlinePair(7,'u',7);setInlinePair(7,'v',15);});await stepForward();assert.equal(await page.locator('#stage [data-motion="label-u"]').getAttribute('data-node'),'15');await page.evaluate(()=>resetInlinePreset(current));
  }
  await page.locator('[data-role="u"]').click();await page.locator('#stage [data-pick="15"]').click();
  await page.locator('[data-role="v"]').click();await page.locator('#stage [data-pick="15"]').focus();await page.keyboard.press('Enter');
  while(await page.locator('[data-inline="next"]').isEnabled())await stepForward();
  assert.equal(await page.evaluate(id=>getInline(id).steps.at(-1).lca,id),15);
  await page.evaluate(()=>resetInlinePreset(current));
 }
 // HLD remains editable with the original ten-node model.
 await page.evaluate(()=>{gotoSlide(19);resetInlinePreset(19);});
 await page.locator('[data-inline="update10"]').click();while(await page.locator('[data-inline="next"]').isEnabled())await stepForward();
 assert.equal(await page.evaluate(()=>getInline(19).steps.at(-1).ans),8);await page.evaluate(()=>resetInlinePreset(current));
 for(const [id,mode]of [[7,'bl'],[10,'euler'],[19,'hld']]){
  await page.evaluate(id=>gotoSlide(id),id);await page.locator('#openDemo').click();assert(await page.locator('#demo').isVisible());
  await page.locator('#dU').selectOption(mode==='hld'?'9':'15');await page.locator('#dV').selectOption(mode==='hld'?'9':'15');
  while(await page.locator('#dNext').isEnabled())await page.locator('#dNext').click();
  assert.equal(await page.evaluate(()=>demoState.steps.at(-1)[demoState.mode==='hld'?'ans':'lca']),mode==='hld'?2:15);
  if(mode==='hld'){await page.locator('#dDetails summary').click();await page.locator('#dNode').selectOption('9');await page.locator('#dValue').fill('22');await page.locator('#dUpdate').click();assert.equal(await page.evaluate(()=>demoState.steps.at(-1).ans),22);}
  await page.locator('#dReset').click();await page.screenshot({path:path.join(out,`demo-${mode}.png`)});await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>current),id);
 }
 // Real keyboard progression through all six benchmark configurations.
 await page.evaluate(()=>{gotoSlide(22);resetInline();});for(const n of ['10000','100000']){await page.locator('#benchN').selectOption(n);for(let s=0;s<3;s++){await page.evaluate(s=>{beats[22]=s;render();},s);assert.equal(await page.locator('#benchShape').inputValue(),['chain','balanced','random'][s]);assert.equal(await page.locator('.bench-bar').count(),12);}}
 // Static LCA → existing applications → closing slide, including fullscreen.
 await page.evaluate(()=>{gotoSlide(28);beats[28]=slides[28].max;render();document.activeElement?.blur();});await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>current),12);
 await page.keyboard.press('f');assert(await page.evaluate(()=>!!document.fullscreenElement));
 await page.keyboard.press('End');assert.equal(await page.evaluate(()=>current),24);await page.screenshot({path:path.join(out,'fullscreen-thanks.png')});await page.keyboard.press('Home');assert.equal(await page.evaluate(()=>current),0);await page.screenshot({path:path.join(out,'fullscreen-cover.png')});
 await page.evaluate(()=>document.exitFullscreen());
 for(const size of [{width:1280,height:720},{width:390,height:844}]){await page.setViewportSize(size);await page.evaluate(()=>{gotoSlide(27);beats[27]=3;render();scale();});await page.screenshot({path:path.join(out,`viewport-${size.width}.png`)});}
 // Real pointer navigation uses the same state transitions as the arrow keys.
 const position=()=>page.evaluate(()=>[current,beats[current]]);
 const pointer=button=>page.locator('#stage').click({button,position:{x:20,y:20}});
 await page.setViewportSize({width:1920,height:1080});
 for(const [id,beat,button,key] of [[31,0,'left','ArrowRight'],[31,2,'right','ArrowLeft'],[31,3,'left','ArrowRight'],[26,0,'right','ArrowLeft']]){
  await page.evaluate(([id,beat])=>{gotoSlide(id);beats[id]=beat;render();document.activeElement?.blur();},[id,beat]);
  await page.keyboard.press(key);const expected=await position();
  await page.evaluate(([id,beat])=>{gotoSlide(id);beats[id]=beat;render();},[id,beat]);
  await pointer(button);assert.deepEqual(await position(),expected);
 }
 await page.evaluate(()=>{gotoSlide(0);beats[0]=0;render();});
 await page.locator('#stage').click({button:'right',position:{x:20,y:20}});assert.deepEqual(await position(),[0,0]);
 await page.evaluate(()=>gotoSlide(24));await pointer('left');assert.equal(await page.evaluate(()=>current),24);
 // Viewport margins and topic labels also belong to the presentation surface.
 await page.evaluate(()=>{gotoSlide(31);beats[31]=0;render();});
 const breadcrumbBox=await page.locator('#sectionBreadcrumb').boundingBox();await page.mouse.click(breadcrumbBox.x+10,breadcrumbBox.y+10);assert.deepEqual(await position(),[31,1]);
 await page.evaluate(()=>{window.mouseMenuBlocked=false;document.addEventListener('contextmenu',e=>{window.mouseMenuBlocked=e.defaultPrevented;},{once:true});});
 await pointer('right');assert.deepEqual(await position(),[31,0]);assert(await page.evaluate(()=>window.mouseMenuBlocked));
 // Controls that render during bubbling must never cause a second action.
 await page.evaluate(()=>{gotoSlide(7);resetInlinePreset(7);});
 await page.locator('[data-role="u"]').click();assert.deepEqual(await position(),[7,0]);
 await page.locator('#stage [data-pick="15"]').click();assert.deepEqual(await position(),[7,0]);assert.equal(await page.evaluate(()=>getInline(7).u),15);
 await page.locator('#stage [data-pick="8"]').click({button:'right'});assert.deepEqual(await position(),[7,0]);assert.equal(await page.evaluate(()=>getInline(7).u),15);
 await page.locator('[data-pair="8,5"]').click();assert.deepEqual(await position(),[7,0]);
 await page.evaluate(()=>{gotoSlide(22);beats[22]=0;render();});
 await page.locator('#benchN').selectOption('100000');assert.deepEqual(await position(),[22,0]);
 await page.locator('#benchN').click({button:'right'});assert.deepEqual(await position(),[22,0]);
 await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('n');await page.locator('#notesTitle').click();await page.locator('#notesTitle').click({button:'right'});assert.deepEqual(await position(),[22,0]);await page.locator('#closeNotes').click();
 await page.keyboard.press('m');await page.locator('#tocTitle').click();assert.deepEqual(await position(),[22,0]);await page.keyboard.press('Escape');
 await page.evaluate(()=>{gotoSlide(7);resetInlinePreset(7);});await page.locator('#openDemo').click();
 await page.locator('#demoStage .tree-name').click();await page.locator('#demoStage .tree-name').click({button:'right'});assert.deepEqual(await position(),[7,0]);assert.equal(await page.evaluate(()=>demoState.index),0);await page.keyboard.press('Escape');
 await page.evaluate(()=>gotoSlide(30));
 const reference=page.locator('#stage .reference-entry a').first();
 await reference.evaluate(el=>el.addEventListener('click',e=>e.preventDefault(),{once:true}));
 await reference.click();await reference.click({button:'right'});assert.deepEqual(await position(),[30,0]);
 // Fullscreen uses the same surface and the same one-action dispatch.
 await page.evaluate(()=>{gotoSlide(31);beats[31]=0;render();document.activeElement?.blur();});
 await page.keyboard.press('f');assert(await page.evaluate(()=>!!document.fullscreenElement));
 await pointer('left');assert.deepEqual(await position(),[31,1]);await pointer('right');assert.deepEqual(await position(),[31,0]);await page.keyboard.press('f');
 // Euler forward clicks during auto-tail do not restart or skip it; back cancels as before.
 await page.evaluate(()=>{gotoSlide(9);beats[9]=5;render();});await pointer('left');
 assert(await page.evaluate(()=>!!slideTimer));await pointer('left');assert(await page.evaluate(()=>!!slideTimer));
 await pointer('right');assert.equal(await page.evaluate(()=>slideTimer),null);
 const stopped=await position();await page.waitForTimeout(450);assert.deepEqual(await position(),stopped);
 await page.evaluate(()=>{beats[9]=5;render();});await pointer('left');
 await page.waitForFunction(()=>beats[9]===28,null,{timeout:12000});assert.equal(await page.evaluate(()=>slideTimer),null);
 // Animation preference does not break completion or change the answer.
 await page.setViewportSize({width:1920,height:1080});await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{gotoSlide(7);resetInlinePreset(7);});await stepForward();await page.waitForTimeout(750);assert.equal(await page.evaluate(()=>getInline(7).steps[beats[7]].a),4);
 // The recurrence stays visible; each click emphasizes one jump, then their total.
 await page.evaluate(()=>{gotoSlide(31);beats[31]=0;render();});
 const formula=page.locator('#stage .general-main-formula');
 const formulaBox=await formula.boundingBox();
 assert.equal(await page.locator('#stage .general-symbol').count(),3);
 for(const node of await page.locator('#stage .general-symbol').all())assert(await node.isVisible());
 assert((await formula.textContent()).includes('up[u][k] = up[up[u][k−1]][k−1]'));
 for(let beat=1;beat<=3;beat++){
  await page.evaluate(()=>navigate(1));await page.waitForTimeout(700);
  assert.deepEqual(await formula.boundingBox(),formulaBox);
  if(beat===1){assert.equal(await page.locator('.formula-inner.is-active').count(),1);assert.equal(await page.locator('.general-jump-arrow.active-edge').count(),1);}
  if(beat===2){assert.equal(await page.locator('.formula-outer.is-active').count(),1);assert.equal(await page.locator('.general-jump-arrow.active-edge').count(),2);}
  if(beat===3){assert.equal(await page.locator('.general-main-formula.is-complete').count(),1);assert.equal(await page.locator('.general-jump-route.route-total').count(),2);assert(await page.locator('.general-total').isVisible());}
 }
 const nodeOrder=await page.locator('#stage .general-symbol circle').evaluateAll(nodes=>nodes.map(el=>Number(el.getAttribute('cy'))));
 assert.deepEqual(nodeOrder,[480,280,80]);
 await page.screenshot({path:path.join(out,'general-recurrence-motion-complete.png')});
 // Euler auto-tail uses a local motion profile and completes before the next tick.
 await page.evaluate(()=>{gotoSlide(9);resetInline();for(let n=0;n<5;n++)navigate(1);navigate(1);});
 assert.equal(await page.evaluate(()=>beats[9]),5);await page.waitForTimeout(400);
 assert.equal(await page.evaluate(()=>beats[9]),6);
 const timings=await page.locator('#stage').evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.effect.getTiming()).filter(t=>t.duration));
 assert(timings.every(t=>t.delay+t.duration<=350));
 await page.waitForFunction(()=>beats[9]===28,null,{timeout:12000});assert.equal(await page.evaluate(()=>beats[9]),28);assert.equal(await page.evaluate(()=>slideTimer),null);
 await page.keyboard.press('r');assert.equal(await page.evaluate(()=>beats[9]),0);
 await page.evaluate(()=>{for(let n=0;n<6;n++)navigate(1);});await page.keyboard.press('PageDown');assert.equal(await page.evaluate(()=>current),10);assert.equal(await page.evaluate(()=>slideTimer),null);
 for(const [id,number]of [[31,8],[29,14],[27,15],[28,16],[12,17],[19,24],[30,29],[24,30]]){
  await page.goto('file:///'+path.join(root,'slide-lca.html').replaceAll('\\','/')+`#slide=${id}&step=0`);
  assert.equal(await page.evaluate(()=>current),id);if(id)assert((await page.locator('#stage .page').textContent()).startsWith(String(number).padStart(2,'0')));
 }
 await page.keyboard.press('m');assert.equal(await page.locator('#tocList button').count(),31);await page.locator('#tocList [data-go="29"]').click();assert.equal(await page.evaluate(()=>current),29);
 // Slide 28 reveals four rows automatically, replays on re-entry and keeps geometry.
 await page.evaluate(()=>gotoSlide(23));
 const choices=page.locator('#stage .algorithm-choice');assert.equal(await choices.count(),4);
 const tops=await choices.evaluateAll(rows=>rows.map(el=>el.offsetTop));
 await page.waitForTimeout(400);
 let opacity=await choices.evaluateAll(rows=>rows.map(el=>Number(getComputedStyle(el).opacity)));
 assert(opacity[0]>0&&opacity[0]<1);assert.equal(opacity[1],0);assert.equal(opacity[3],0);
 await page.waitForTimeout(3100);
 assert.deepEqual(await choices.evaluateAll(rows=>rows.map(el=>Number(getComputedStyle(el).opacity))),[1,1,1,1]);
 assert.deepEqual(await choices.evaluateAll(rows=>rows.map(el=>el.offsetTop)),tops);
 assert.equal(await page.evaluate(()=>current),23);assert.equal(await page.evaluate(()=>beats[23]),0);
 await page.screenshot({path:path.join(out,'slide-28-auto-reveal.png')});
 await page.evaluate(()=>{gotoSlide(22);gotoSlide(23);});assert.equal(await choices.last().evaluate(el=>Number(getComputedStyle(el).opacity)),0);
 await page.emulateMedia({reducedMotion:'reduce'});assert.deepEqual(await choices.evaluateAll(rows=>rows.map(el=>Number(getComputedStyle(el).opacity))),[1,1,1,1]);
 await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>current),30);assert.equal(await page.locator('#stage .reference-entry a').count(),5);await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>current),24);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({states,failures,errors},null,2));await browser.close();
 console.log(JSON.stringify({states,failures,errors,screenshots:out},null,2));assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 console.log('PASS: browser layouts, offline assets, code/query interaction, preserved HLD, fullscreen and viewport scaling.');
})().catch(e=>{console.error(e);process.exit(1);});
