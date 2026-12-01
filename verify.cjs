// Run with: node verify.cjs. No packages or browser required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console});
vm.runInContext(fs.readFileSync('web-demo/algorithms.js','utf8')+'\n'+fs.readFileSync('web-demo/hld.js','utf8')+'\nthis.testAPI={createLCA,createHLD,TREE_A,TREE_B,LOADS,SegmentMax};',ctx);
const {createLCA,createHLD,TREE_A,TREE_B,LOADS,SegmentMax}=ctx.testAPI;
const plain=x=>JSON.parse(JSON.stringify(x));
const a=createLCA(TREE_A),b=createHLD();
assert.equal(a.par[8],5);assert.equal(b.par[8],4);
assert.equal(a.first[8],5);assert.equal(a.first[10],13);assert.equal(a.euler.length,19);
assert.deepEqual(plain(a.euler),[1,2,4,2,5,8,5,9,5,2,1,3,6,10,6,3,7,3,1]);
assert.deepEqual(plain(b.sz.slice(1)),[10,5,4,3,1,3,1,1,1,1]);
assert.deepEqual(plain(b.order.slice(1)),[1,2,4,7,8,5,3,6,9,10]);
assert.deepEqual(plain(b.order.slice(1).map(u=>b.head[u])),[1,1,1,1,8,5,3,3,3,10]);
assert.deepEqual(plain(b.query(8,10).filter(s=>s.range).map(s=>s.range)),[[5,5],[10,10],[7,8],[1,3]]);
assert.deepEqual(plain(b.query(8,10)[3].nodes),[3,6]);
assert.equal(b.query(8,10).at(-1).ans,10);b.update(10,1);assert.equal(b.query(8,10).at(-1).ans,8);
function path(m,u,v){const w=m.algo1(u,v).at(-1).lca,ns=[];while(u!==w){ns.push(u);u=m.par[u];}ns.push(w);while(v!==w){ns.push(v);v=m.par[v];}return ns;}
let comparisons=0;
for(let u=1;u<=10;u++)for(let v=1;v<=10;v++){
  const expected=a.algo1(u,v).at(-1).lca;
  assert.equal(a.algo2(u,v).at(-1).lca,expected);assert.equal(a.algo3(u,v).at(-1).lca,expected);
  assert.equal(b.query(u,v).at(-1).ans,Math.max(...path(b,u,v).map(i=>b.loads[i])));comparisons++;
}
// Reproducible updates, including all-negative data and single-node ranges.
let seed=42;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed;};
for(let t=0;t<300;t++){const u=random()%10+1,x=(random()%201)-100;b.update(u,x);for(let j=0;j<10;j++){const v=random()%10+1,w=random()%10+1;assert.equal(b.query(v,w).at(-1).ans,Math.max(...path(b,v,w).map(i=>b.loads[i])));comparisons++;}}
for(let i=1;i<=10;i++)b.update(i,-i);assert.equal(b.query(8,10).at(-1).ans,-1);
for(let n=1;n<=40;n++){const vals=[0,...Array.from({length:n},()=>random()%100-50)],seg=new SegmentMax(vals);for(let l=1;l<=n;l++)for(let r=l;r<=n;r++)assert.equal(seg.query(l,r),Math.max(...vals.slice(l,r+1)));}
// Original core also supports tree validation and arbitrary small trees.
assert.throws(()=>createLCA('(1,2),(1,2),(3,4)'));
for(let t=0;t<60;t++){const n=2+random()%28,edges=[];for(let i=2;i<=n;i++)edges.push([i,1+random()%(i-1)]);const m=createLCA(edges.map(e=>`(${e})`).join(','));for(let q=0;q<20;q++){const u=1+random()%n,v=1+random()%n;assert.equal(m.algo2(u,v).at(-1).lca,m.algo1(u,v).at(-1).lca);assert.equal(m.algo3(u,v).at(-1).lca,m.algo1(u,v).at(-1).lca);}}
console.log(`PASS: A/B data, Euler 0-based, HLD 1-based, corrected ranges, 10 -> 8; ${comparisons} path comparisons, randomized LCA and Segment Tree checks.`);

// DOM harness checks final markup and behavior; it does not simulate browser layout.
class Element{
 constructor(id){this.id=id;this.innerHTML='';this.dataset={};this.hidden=true;this.open=false;this.value='';this.tagName='DIV';this.listeners={};}
 setAttribute(){}focus(){document.activeElement=this;}showModal(){this.open=true;}close(){this.open=false;}
 addEventListener(k,f){this.listeners[k]=f;}click(){this.onclick?.({target:this});}setCustomValidity(){}reportValidity(){}
}
const elements=new Map(),document={activeElement:null,body:{dataset:{}},fullscreenElement:null,getElementById(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id);},querySelectorAll(){return [];},addEventListener(){},documentElement:{style:{setProperty(){}},requestFullscreen:async()=>{document.fullscreenElement=true;}}};
const files=['algorithms.js','hld.js','content.js','benchmark-results.js','benchmark-view.js','motion.js','visuals.js','inline.js','script.js'];
const sourceJS=files.map(p=>fs.readFileSync('web-demo/'+p,'utf8')).join('\n');
const pendingTimers=new Map();let nextTimer=0;
const ui=vm.createContext({document,console,innerWidth:1440,innerHeight:810,history:{replaceState(){}},location:{hash:'',search:''},URLSearchParams,setInterval(fn,ms){const id=++nextTimer;pendingTimers.set(id,{fn,ms});return id;},clearInterval(id){pendingTimers.delete(id);},window:{addEventListener(){}}});
vm.runInContext(sourceJS+'\nthis.ui={slides,A,B,render,gotoSlide,navigate,openDemo,closeDemo,demoMove,setDemoPair,applyDemoLoad,advanceInline,resetInline,get current(){return current},get beats(){return beats},get demo(){return demoState},setBeat(s,n){beats[s]=n;render();}};',ui);
const api=ui.ui;assert.equal(api.slides.length,25);assert.equal(api.slides.slice(1).reduce((n,s)=>n+s.time,0),1800);
let rendered=0;
for(let i=0;i<api.slides.length;i++)for(let k=0;k<=api.slides[i].max;k++){
 api.gotoSlide(i);api.setBeat(i,k);const html=elements.get('stage').innerHTML;
 assert(!html.includes('undefined'));assert(!html.includes('NaN'));assert(!/[A-Za-zÀ-ỹ]\?[A-Za-zÀ-ỹ?]/u.test(html));
 assert(!html.includes('traveler'));assert(!html.includes('data-route'));assert(!html.includes('position-marker'));
 if(i)assert.equal((html.match(/class="page"/g)||[]).length,1);
 rendered++;
}
// Closing slide is reachable, listed in the contents, and stops forward navigation.
api.gotoSlide(23);api.resetInline();
for(let step=0;step<=3;step++){
 if(step)api.navigate(1);
 assert.equal(api.current,23);
 assert.equal((elements.get('stage').innerHTML.match(/class="algorithm-choice not-yet"/g)||[]).length,3-step);
 assert(elements.get('stage').innerHTML.includes('choice-takeaway'));
}
api.navigate(1);assert.equal(api.current,24);
assert(elements.get('stage').innerHTML.includes('đã lắng nghe'));
assert(elements.get('tocList').innerHTML.includes('data-go="24"'));
assert.equal(elements.get('next').disabled,true);
api.navigate(1);assert.equal(api.current,24);
api.navigate(-1);assert.equal(api.current,23);
// DFS fills the entire Euler tour before navigation reaches RMQ.
api.gotoSlide(9);api.resetInline();
assert.equal(api.slides[9].max,api.A.euler.length-1);
for(let step=1;step<=5;step++){api.navigate(1);assert.equal(api.current,9);assert.equal(api.beats[9],step);assert.equal(pendingTimers.size,0);}
api.advanceInline();assert.equal(api.beats[9],5);assert.equal(pendingTimers.size,1);
assert.equal([...pendingTimers.values()][0].ms,700);
api.navigate(1);assert.equal(api.current,9);assert.equal(api.beats[9],5);
for(let step=6;step<api.A.euler.length;step++){[...pendingTimers.values()][0].fn();assert.equal(api.current,9);assert.equal(api.beats[9],step);}
assert.equal(pendingTimers.size,0);
assert(!elements.get('stage').innerHTML.includes('not-yet'));
api.navigate(1);assert.equal(api.current,10);
// Benchmark follows the same presentation navigation as animated examples.
api.gotoSlide(22);api.resetInline();
const benchmarkShape=()=>elements.get('stage').innerHTML.match(/value="(chain|balanced|random)" selected/)[1];
assert.equal(benchmarkShape(),'chain');
api.navigate(1);assert.equal(api.current,22);assert.equal(benchmarkShape(),'balanced');
api.navigate(1);assert.equal(api.current,22);assert.equal(benchmarkShape(),'random');
api.navigate(-1);assert.equal(benchmarkShape(),'balanced');
api.resetInline();assert.equal(benchmarkShape(),'chain');
elements.get('stage').listeners.change({target:{id:'benchShape',value:'random'}});
assert.equal(api.beats[22],2);assert.equal(benchmarkShape(),'random');
api.navigate(1);assert.equal(api.current,23);
api.resetInline();
api.navigate(-1);assert.equal(api.current,22);assert.equal(benchmarkShape(),'random');
api.gotoSlide(7);api.setBeat(7,1);const beforeTrial=elements.get('stage').innerHTML;
api.setBeat(7,2);const trial=elements.get('stage').innerHTML;
assert(beforeTrial.includes('data-motion="label-u" data-node="5"'));assert(trial.includes('data-motion="label-u" data-node="5"'));
assert(trial.includes('data-motion="label-v" data-node="7"'));assert(trial.includes('đích thử'));assert(trial.includes('giữ nguyên (5,7)'));
api.setBeat(7,3);assert(elements.get('stage').innerHTML.includes('data-motion="label-u" data-node="5"'));assert(elements.get('stage').innerHTML.includes('đích thử 2 và 3'));
api.setBeat(7,4);assert(elements.get('stage').innerHTML.includes('data-motion="label-u" data-node="2"'));
api.setBeat(7,2);assert.equal(elements.get('stage').innerHTML,trial);
api.gotoSlide(19);api.setBeat(19,3);let html=elements.get('stage').innerHTML;
assert(html.includes('[7,8]'));assert(html.includes('đỉnh 3 và 6'));assert(html.includes('max đoạn 8'));assert(html.includes('tích lũy 10'));
assert(!html.includes('trace-table'));
api.gotoSlide(10);api.setBeat(10,2);assert(!elements.get('stage').innerHTML.includes('Euler[10] = 1'));
api.setBeat(10,3);assert(elements.get('stage').innerHTML.includes('Euler[10] = 1'));
for(const[slide,mode]of [[7,'bl'],[10,'euler'],[19,'hld']]){
 api.gotoSlide(slide);api.setBeat(slide,2);api.openDemo(mode,{id:'openDemo'});
 assert.equal(api.demo.u,8);assert.equal(api.demo.v,mode==='bl'?7:10);assert.equal(api.demo.index,0);
 const initial=elements.get('demoStage').innerHTML;api.demoMove(1);api.demoMove(-1);assert.equal(elements.get('demoStage').innerHTML,initial);
 for(let i=0;i<api.demo.steps.length+2;i++)api.demoMove(1);
 assert.equal(api.demo.steps.at(-1)[mode==='hld'?'ans':'lca'],mode==='hld'?10:1);
 api.setDemoPair('u',4);api.setDemoPair('v',4);assert.equal(api.demo.index,0);
 assert.equal(api.demo.steps.at(-1)[mode==='hld'?'ans':'lca'],mode==='hld'?3:4);
 elements.get('dReset').click();assert.equal(api.demo.u,8);assert.equal(api.demo.v,mode==='bl'?7:10);
 if(mode==='hld'){
   // Update any node, not just 10. Values must change both tree and pos cell.
   assert(api.applyDemoLoad(2,22));assert.equal(api.demo.steps.at(-1).ans,22);assert.equal(api.demo.u,8);assert.equal(api.demo.v,10);
   assert(elements.get('demoStage').innerHTML.includes('giá trị 22'));assert(elements.get('demoStage').innerHTML.includes('>22</td>'));
   assert(!api.applyDemoLoad(11,2));assert(!api.applyDemoLoad(3,NaN));
   elements.get('dReset').click();elements.get('dOne').click();assert.equal(api.demo.steps.at(-1).ans,8);
   elements.get('dReset').click();assert.equal(api.demo.steps.at(-1).ans,10);
   elements.get('demoStage').onclick({target:{closest:()=>({dataset:{pick:'6'}})}});assert.equal(api.demo.u,6);
 }
 api.closeDemo();assert.equal(api.current,slide);assert.equal(api.beats[slide],2);assert.equal(document.activeElement.id,'openDemo');
}
api.gotoSlide(19);api.resetInline();for(let i=0;i<8;i++)api.advanceInline();assert.equal(api.current,19);assert.equal(api.beats[19],4);
const bundled=fs.readFileSync('slide-lca.html','utf8');assert(!bundled.includes('data-demo-page="true"'));assert(!/<script[^>]+src=|<link[^>]+href=/i.test(bundled));
const bundledJS=[...bundled.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
for(const mode of [null,'bl','euler','hld']){
 document.body={dataset:mode?{demoPage:'true'}:{}};const loc={hash:'',search:mode?'?demo='+mode:''};
 const run=vm.createContext({document,console,innerWidth:1440,innerHeight:810,history:{replaceState(){}},location:loc,URLSearchParams,setInterval,clearInterval,window:{addEventListener(){}}});
 vm.runInContext((mode?sourceJS:bundledJS)+'\nthis.actual={get current(){return current},get demo(){return demoState},closeDemo};',run);
 if(mode){assert.equal(run.actual.demo.mode,mode);assert.equal(run.actual.current,{bl:7,euler:10,hld:19}[mode]);run.actual.closeDemo();assert(loc.href.startsWith('../slide-lca.html#slide='));}
 else{assert.equal(run.actual.demo,null);assert.equal(run.actual.current,0);}
}
console.log(`PASS: ${rendered} slide states; no floating dots; trial holds u/v; Euler two-stage answer; HLD [7,8]; all demo flows, any-node updates, same-node pairs, reset, offline boot and focus return. DOM tests only.`);

