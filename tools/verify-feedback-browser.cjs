// Focused regression checks for vertical trees and the lecturer's content feedback.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LCA_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 try{
 const page=await browser.newPage({reducedMotion:'reduce'}),out=path.join(os.tmpdir(),'lca-feedback-review');fs.mkdirSync(out,{recursive:true});
 await page.goto('file:///'+path.resolve('slide-lca.html').replaceAll('\\','/'));await page.evaluate(()=>document.fonts.ready);
 const issues=[];
 for(const viewport of [{width:1920,height:1080},{width:1280,height:720}]){
  await page.setViewportSize(viewport);
  for(const id of await page.evaluate(()=>SLIDE_SEQUENCE)){
   const max=await page.evaluate(id=>{gotoSlide(id);return slides[id].max;},id);
   for(let step=0;step<=max;step++){
    await page.evaluate(([id,step])=>{beats[id]=step;render();},[id,step]);
    const bad=await page.evaluate(()=>{
     const errors=[];
     for(const svg of document.querySelectorAll('#stage svg.tree,#stage svg.opening-tree,#stage svg.application-tree,#stage svg.jump-diagram')){
      const box=svg.getBoundingClientRect(),texts=[...svg.querySelectorAll('text')].filter(t=>!t.closest('.not-yet')&&getComputedStyle(t).visibility!=='hidden');
      for(const t of texts){const r=t.getBoundingClientRect();if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)errors.push('clipped text: '+t.textContent);}
      for(let a=0;a<texts.length;a++)for(let b=a+1;b<texts.length;b++){
       const x=texts[a].getBoundingClientRect(),y=texts[b].getBoundingClientRect();
       if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)errors.push('overlapping text: '+texts[a].textContent+' / '+texts[b].textContent);
      }
     }
     return errors;
    });
    if(bad.length)issues.push({width:viewport.width,id,step,bad});
   }
  }
  for(const [id,step]of [[1,8],[2,2],[3,2],[4,1],[5,3],[6,3],[8,3],[32,0],[14,1],[21,0]]){
   await page.evaluate(([id,step])=>{gotoSlide(id);beats[id]=step;render();},[id,step]);
   await page.screenshot({path:path.join(out,`feedback-${id}-${viewport.width}.png`)});
  }
 }
 // Every beat must also fit when users choose arbitrary endpoints, including
 // root/root, equal leaves, and one endpoint being the ancestor of the other.
 const pairIssues=await page.evaluate(()=>{
  const errors=[];let states=0;
  for(const id of [4,7,10])for(let u=1;u<=15;u++)for(let v=1;v<=15;v++){
   setInlinePair(id,'u',u);setInlinePair(id,'v',v);gotoSlide(id);
   for(let step=0;step<=slides[id].max;step++){
   beats[id]=step;render();states++;
   const svg=document.querySelector('#stage .tree'),box=svg.getBoundingClientRect(),texts=[...svg.querySelectorAll('text')];
   for(const t of texts){const r=t.getBoundingClientRect();if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)errors.push({id,u,v,step,text:t.textContent,issue:'clipped'});}
   for(let a=0;a<texts.length;a++)for(let b=a+1;b<texts.length;b++){
    const x=texts[a].getBoundingClientRect(),y=texts[b].getBoundingClientRect();
    if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)errors.push({id,u,v,step,text:[texts[a].textContent,texts[b].textContent],issue:'overlap'});
   }
   }
  }
  return {errors,states};
 });
 issues.push(...pairIssues.errors);
 // Node coordinates preserve parent-child relations and align each depth tier.
 assert(await page.evaluate(()=>A.edges.every(([a,b])=>coordsA[a][1]<coordsA[b][1])&&A.edges.every(([,b])=>coordsA[b][1]===56+A.dep[b]*118)));
 for(const mode of ['bl','euler','hld']){
  await page.evaluate(mode=>openDemo(mode),mode);
  const vertical=await page.evaluate(()=>{
   const m=demoState.mode==='hld'?demoState.model:A,p=demoState.mode==='hld'?coordsB:coordsA;
   return m.edges.every(([a,b])=>p[a][1]<p[b][1]);
  });assert(vertical);await page.evaluate(()=>closeDemo());
 }
 fs.writeFileSync(path.join(out,'geometry.json'),JSON.stringify(issues,null,2));
 assert.deepEqual(issues,[]);console.log(`PASS: vertical tree tiers, SVG label bounds/overlap at both sizes, ${pairIssues.states} query states, and all three demo modes. Screenshots: ${out}`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
