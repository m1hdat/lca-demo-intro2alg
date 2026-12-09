// DOM-model interaction checks. Browser geometry is checked separately.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const katex=require('../assets/vendor/katex/katex.min.js');
const files=['algorithms.js','hld.js','content.js','benchmark-results.js','benchmark-view.js','motion.js','visuals.js','inline.js','seminar-v2.js','comparison.js','script.js'];
const sourceJS=files.map(f=>fs.readFileSync('web-demo/'+f,'utf8')).join('\n');
function harness(source=sourceJS,mode='',hash=''){
 class Element{constructor(id){this.id=id;this.innerHTML='';this.dataset={};this.hidden=true;this.open=false;this.value='';this.tagName='DIV';this.listeners={};}setAttribute(){}focus(){document.activeElement=this;}showModal(){this.open=true;}close(){this.open=false;}addEventListener(k,f){this.listeners[k]=f;}click(){this.onclick?.({target:this});}setCustomValidity(){}reportValidity(){} }
 const elements=new Map(),document={compatMode:'CSS1Compat',activeElement:null,body:{dataset:mode?{demoPage:'true'}:{}},getElementById(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id);},querySelectorAll(){return [];},addEventListener(){},documentElement:{style:{setProperty(){}},requestFullscreen:async()=>{document.fullscreenElement=true;}}};
 const timers=new Map(),timeouts=new Map(),windowListeners={};let timerId=0;
 const location={hash,search:mode?'?demo='+mode:''};
 const ctx=vm.createContext({katex,document,console,location,innerWidth:1920,innerHeight:1080,history:{replaceState(){}},URLSearchParams,setInterval(fn,ms){timers.set(++timerId,{fn,ms});return timerId;},clearInterval(id){timers.delete(id);},setTimeout(fn,ms){timeouts.set(++timerId,{fn,ms});return timerId;},clearTimeout(id){timeouts.delete(id);},window:{addEventListener(k,fn){windowListeners[k]=fn;}}});
 vm.runInContext(source+'\nthis.api={slides,A,B,sequence:SLIDE_SEQUENCE,render,gotoSlide,navigate,openDemo,closeDemo,demoMove,setDemoPair,applyDemoLoad,advanceInline,resetInline,getInline,setInlinePair,refreshInline,resetInlinePreset,get current(){return current},get beats(){return beats},get demo(){return demoState},setBeat(i,n){beats[i]=n;render();}};',ctx);
 return {api:ctx.api,elements,timers,timeouts,windowListeners,location};
}
const {api,elements,timers,timeouts,windowListeners}=harness(),stage=()=>elements.get('stage').innerHTML;
assert.equal(api.slides.length,33);assert.equal(api.sequence.length,32);assert.equal(new Set(api.sequence).size,32);
assert.equal(api.slides.reduce((n,s)=>n+s.time,0),1540);
assert.equal(api.sequence.reduce((n,id)=>n+api.slides[id].time,0),1540);assert(api.sequence.every(id=>api.slides[id].time>=0));
assert(!api.sequence.includes(11));assert.equal(api.sequence[api.sequence.indexOf(27)+1],28);
api.gotoSlide(28);assert(stage().includes('Euler Tour + RMQ'));assert(stage().includes('Segment Tree'));assert(stage().includes('Sparse Table'));assert.equal((stage().match(/class="compare-method"/g)||[]).length,4);assert.equal((stage().match(/class="compare-query"/g)||[]).length,4);assert(stage().includes('O(h)'));assert(stage().includes('O(1)'));assert.equal((stage().match(/role="img"/g)||[]).length,4);
api.gotoSlide(11);assert.equal(api.current,28);
for(const id of api.sequence){
 api.gotoSlide(id);assert.equal(elements.get('stage').dataset.demo,String(api.slides[id].demo));
 if(api.slides[id].demo){for(const action of ['back','next','reset'])assert(stage().includes(`data-inline="${action}"`));assert(stage().includes('Space = bước tiếp'));}
 else{assert(!stage().includes('data-inline='));assert(elements.get('stage').dataset.takeaway);assert(stage().includes('slide-takeaway'));}
}
// Navigation exists only on Thank You; topic labels follow all other slides.
for(const id of api.sequence){api.gotoSlide(id);assert.equal(elements.get('deckFrame').dataset.thankYou,String(id===24));assert.equal(elements.get('dock').inert,id!==24);}
const key=key=>windowListeners.keydown({key,target:{tagName:'BODY'},preventDefault(){}});
api.gotoSlide(4);api.resetInlinePreset(4);key(' ');assert.equal(api.beats[4],1);key('r');assert.equal(api.beats[4],0);
assert.equal(elements.get('sectionBreadcrumb').textContent,'LCA · Parent Array');
key('ArrowRight');assert.equal(api.current,4);assert.equal(api.beats[4],1);key('ArrowLeft');assert.equal(api.current,4);assert.equal(api.beats[4],0);
// Hiding controls must never skip incremental visuals or animations.
for(const id of api.sequence.filter(id=>api.slides[id].demo)){
 api.gotoSlide(id);api.setBeat(id,0);key('ArrowRight');assert.equal(api.current,id);assert.equal(api.beats[id],1);
 key('ArrowLeft');assert.equal(api.current,id);assert.equal(api.beats[id],0);
}
api.gotoSlide(4);api.setBeat(4,api.slides[4].max);key(' ');assert.equal(api.current,5);
key('n');assert.equal(elements.get('notes').hidden,false);key('n');assert.equal(elements.get('notes').hidden,true);
key('m');assert.equal(elements.get('toc').open,true);elements.get('toc').close();
api.gotoSlide(0);assert(/data-motion="edge-4"[^>]*active-edge u-edge/.test(stage()));assert(!/data-motion="edge-5"[^>]*active-edge u-edge/.test(stage()));
// Opening bracket follows edges one round at a time, without changing its geometry.
api.gotoSlide(1);
const bracketRects=()=>[...stage().matchAll(/data-motion="opening-teams-\d+"[^>]*><rect ([^>]+)/g)].map(m=>m[1]);
const fixedBracket=bracketRects();assert.equal(fixedBracket.length,15);
for(const [step,answer,edges]of [[0,'',0],[1,'4',2],[2,'',0],[3,'',2],[4,'2',4],[5,'',0],[6,'',2],[7,'',4],[8,'1',6]]){
 api.setBeat(1,step);assert(stage().includes(`data-opening-result="${answer}"`));assert.equal((stage().match(/data-motion="opening-route-/g)||[]).length,edges);assert.deepEqual(bracketRects(),fixedBracket);
 assert(!stage().includes('opening-tracker'));
}
// Parent query exposes current positions/depths below the diagram, not on top of nodes.
api.gotoSlide(4);api.resetInlinePreset(4);api.setBeat(4,1);
assert(!/class="node-meta/.test(stage()));assert(stage().includes('u = 4<small>depth 2'));assert(stage().includes('v = 5<small>depth 2'));
api.setBeat(4,api.getInline(4).steps.length-1);assert(stage().includes('u = v'));assert(stage().includes('parent-query-cost'));
let states=0;
for(const id of api.sequence){api.gotoSlide(id);for(let step=0;step<=api.slides[id].max;step++){
 api.setBeat(id,step);assert(!/undefined|NaN/.test(stage()),`bad markup ${id}:${step}`);
 assert(!/katex-error/.test(stage()));states++;
}}
// All fifteen IDs are supported across all static-LCA demos. HLD remains its own model.
let pairs=0;
for(const id of [4,7,10])for(let u=1;u<=15;u++)for(let v=1;v<=15;v++){
 api.setInlinePair(id,'u',u);api.setInlinePair(id,'v',v);const d=api.getInline(id),last=d.steps.at(-1);
 assert.equal(last.lca,api.A.algo1(u,v).at(-1).lca);api.gotoSlide(id);api.setBeat(id,d.steps.length-1);assert(!/undefined|NaN/.test(stage()));pairs++;
}
for(const id of [4,7,10])api.resetInlinePreset(id);
api.gotoSlide(7);const d=api.getInline(7);
const held=d.steps.find(s=>s.t.includes('k=1')&&s.trials?.length);assert.equal(held.a,4);assert.equal(held.b,7);
const moved=d.steps.find(s=>s.code?.includes(8));assert.equal(moved.a,2);assert.equal(moved.b,3);
assert(d.steps.some(s=>s.t.includes('sentinel')));
api.setInlinePair(7,'u',7);api.setInlinePair(7,'v',15);
const swap=api.getInline(7).steps[1];assert.equal(swap.swapped,true);assert.equal(swap.a,15);assert.equal(swap.b,7);assert.deepEqual(Array.from(swap.code),[1]);
api.resetInlinePreset(7);
// Five manual DFS moves, then one click runs the entire remaining tour and stops.
api.gotoSlide(9);api.resetInline();for(let i=1;i<=5;i++){api.navigate(1);assert.equal(api.beats[9],i);assert.equal(timers.size,0);}
api.advanceInline();assert.equal(timers.size,1);assert.equal([...timers.values()][0].ms,350);
api.navigate(1);assert.equal(api.beats[9],5);
for(let i=6;i<29;i++){[...timers.values()][0].fn();assert.equal(api.current,9);assert.equal(api.beats[9],i);}
assert.equal(timers.size,0);assert(!stage().includes('not-yet'));
api.navigate(1);assert.equal(api.current,10);
api.gotoSlide(27);api.setBeat(27,2);assert(stage().includes('[3,10]'));assert(stage().includes('[4,11]'));assert(stage().includes('source-line active-code'));
api.setBeat(27,4);assert(stage().includes('min'));assert(stage().includes('katex'));assert(stage().includes('lg[t] = ⌊log₂ t⌋'));assert(stage().includes('notation-note'));
// Preserve HLD's four ranges, update/reset, arbitrary nodes, and same-node queries.
api.gotoSlide(19);api.resetInlinePreset(19);let h=api.getInline(19);
assert.equal(h.steps.at(-1).ans,10);h.model.update(10,1);api.refreshInline(19);assert.equal(h.steps.at(-1).ans,8);
for(let u=1;u<=10;u++)for(let v=1;v<=10;v++){api.setInlinePair(19,'u',u);api.setInlinePair(19,'v',v);h=api.getInline(19);const nodes=new Set();let a=u,b=v;while(h.model.dep[a]>h.model.dep[b]){nodes.add(a);a=h.model.par[a];}while(h.model.dep[b]>h.model.dep[a]){nodes.add(b);b=h.model.par[b];}while(a!==b){nodes.add(a);nodes.add(b);a=h.model.par[a];b=h.model.par[b];}nodes.add(a);assert.equal(h.steps.at(-1).ans,Math.max(...[...nodes].map(n=>h.model.loads[n])));}
api.resetInlinePreset(19);assert.equal(api.getInline(19).steps.at(-1).ans,10);
// Six measured configurations, with three keyboard beats at each node count.
api.gotoSlide(22);api.resetInline();for(const n of [10000,100000]){elements.get('stage').listeners.change({target:{id:'benchN',value:String(n)}});for(let s=0;s<3;s++){api.setBeat(22,s);assert(stage().includes(`value="${['chain','balanced','random'][s]}" selected`));assert.equal((stage().match(/class="bench-bar /g)||[]).length,12);}}
// The numbered sequence includes the inserted teaching slides and preserves the later section.
assert.deepEqual(Array.from(api.sequence).filter(id=>id>=12&&id<=24),Array.from({length:13},(_,i)=>i+12));
for(let i=0;i<api.sequence.length-1;i++){const id=api.sequence[i];api.gotoSlide(id);api.setBeat(id,api.slides[id].max);api.navigate(1);assert.equal(api.current,api.sequence[i+1]);}
api.gotoSlide(23);assert.equal(api.slides[23].max,0);assert.equal(api.slides[23].demo,false);
assert.equal((stage().match(/class="algorithm-choice"/g)||[]).length,4);assert(!stage().includes('algorithm-choice not-yet'));assert(stage().includes('choice-takeaway'));
api.navigate(1);assert.equal(api.current,30);api.navigate(1);assert.equal(api.current,24);assert(stage().includes('đã lắng nghe'));assert.equal(elements.get('next').disabled,true);api.navigate(1);assert.equal(api.current,24);
for(const mode of ['bl','euler','hld']){
 const id={bl:7,euler:10,hld:19}[mode];api.gotoSlide(id);api.setBeat(id,1);api.openDemo(mode);assert.equal(api.demo.mode,mode);api.setDemoPair('u',mode==='hld'?9:15);api.setDemoPair('v',mode==='hld'?9:15);while(api.demo.index<api.demo.steps.length-1)api.demoMove(1);assert.equal(api.demo.steps.at(-1)[mode==='hld'?'ans':'lca'],mode==='hld'?2:15);
 if(mode==='hld'){assert(api.applyDemoLoad(9,22));while(api.demo.index<api.demo.steps.length-1)api.demoMove(1);assert.equal(api.demo.steps.at(-1).ans,22);}
 api.closeDemo();assert.equal(api.current,id);assert.equal(api.beats[id],1);
}

// Fingerprints retain existing views; only requested HLD title/notes/status changes update 14/18/21.
const crypto=require('node:crypto');
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Freeze all nine rendered beats of the unchanged first tournament example.
assert.equal(digest(Array.from({length:9},(_,n)=>api.slides[1].render(n))),'4792421d64e32420a0060d139e3544f5402463a9838befba872a1e2f41c644d4');
const protectedHashes={"12":"37e56eab6f2d84703d09c91f289df13f54304394bea8e728be2c9458a39023f6","13":"f790721decaa7e195e27bdc847024f8c6504abc84f1801d819d82257fdd66f28","14":"10cff1dbdaf0462a5ccb0610bce64ad433dcc8c5fe026018002f949d3601a1ae","15":"0e37e7149912159fefd9a092b8b7013671b58eaebec5dde83159c41d191e6cc1","16":"c0407f636ec7507134e6e07c18c4c052dbbd253f77c2eb92f5756380bb7f5b21","17":"f1f42bd1e71f266abff043c08d20ffc40e786c47a871b555405f6346b65d45f1","18":"25d234fdcf630e99e301b15a8e3524b94d84ba6167344a9397644053947f3562","19":"ef1415d9fa37a87653263e83a00a9b04bbcd1af99d33db13a517d8f9e493e95a","20":"b08e23b8052c4512acd1e779a745cc34530c0104f76ffa4bc32152f3b0b9a799","21":"1f0c3111b1e51df6ec974cf0caf7a94c547c075de341a0548514454f27589f5e","22":"398e306887d6d15a19e0065584b8dff59bc026de9d225938ff397a5b5aee7674","23":"a24b3ec8b21e4521797137c4cdcf2019816a898d6b8369e85c6878e71bb8d99a","24":"701862de531bb3dc02932bb8202d13ac8493265d5bc855e43acf6e0778fc044e"};
const pristine=harness().api;
for(let id=12;id<=24;id++){
 pristine.gotoSlide(id);const slide=pristine.slides[id];
 const record={id,title:slide.title,notes:slide.notes,time:slide.time,max:slide.max,views:Array.from({length:slide.max+1},(_,n)=>slide.render(n))};
 assert.equal(digest(record),protectedHashes[id],`protected application changed: ${id}`);
}
assert.deepEqual(Array.from(api.sequence).slice(0,17),[0,1,2,3,25,4,5,6,31,26,7,8,9,10,29,27,28]);
assert.equal(api.sequence.indexOf(12),18);assert.equal(api.sequence.indexOf(24),31);
const lcaTimes=[10,35,25,50,45,75,40,45,40,50,105,45,60,75,60,60,45];
assert.deepEqual(Array.from(api.sequence.slice(0,17),id=>api.slides[id].time),lcaTimes);
assert.equal(lcaTimes.reduce((a,b)=>a+b),865);
assert.equal(api.sequence.slice(18).reduce((a,id)=>a+api.slides[id].time,0),615);
// One application slide follows the comparison; the folder diagram is reused.
assert.equal(api.sequence[api.sequence.indexOf(28)+1],32);
assert.equal(api.slides[32].time,60);
api.gotoSlide(32);assert(stage().includes('application-tree'));assert(stage().includes('LCA = 2: điểm hội tụ'));assert(stage().includes('LCA = A: tổ tiên chung gần nhất'));
assert(stage().includes('không nhất thiết là cây'));assert(api.slides[32].notes.some(n=>n.includes('Có những ứng dụng thực tế nào')));
assert.equal(api.slides[14].title,'Heavy-Light Decomposition (HLD) — Phân rã nặng–nhẹ');
api.gotoSlide(14);api.setBeat(14,0);assert(stage().includes('nhảy giữa các đầu chuỗi'));api.setBeat(14,1);assert(stage().includes('cập nhật giá trị đỉnh'));
api.gotoSlide(21);assert(stage().includes('HLD · CHỈ TÌM LCA'));assert(stage().includes('O(log² n)'));
// New slide derives all examples from the same model and stores indices, not D values.
assert.deepEqual(Array.from(api.A.eDep.slice(5,9)),[3,2,1,2]);
assert.equal(api.A.sp[1][5],6);assert.equal(api.A.sp[1][7],7);assert.equal(api.A.sp[2][5],7);
api.gotoSlide(29);api.setBeat(29,3);assert(stage().includes('st[0][i] = i'));assert(stage().includes('better'));assert(stage().includes('O(m log m) = O(n log n)'));
assert.equal(elements.get('sectionBreadcrumb').textContent,'LCA · Euler Tour + RMQ');
api.gotoSlide(6);assert(stage().includes('<strong class="intermediate-ancestor">up[u][k-1]</strong>'));
api.gotoSlide(25);assert(!stage().includes('chain-worst'));api.gotoSlide(4);assert(!stage().includes('chain-worst'));
api.setInlinePair(4,'u',4);api.setInlinePair(4,'v',8);const vMove=api.getInline(4).steps.find(s=>s.jumps);
assert.deepEqual(Array.from(vMove.code),[3,4]);assert.deepEqual(Array.from(vMove.jumpSides),['v']);
api.setBeat(4,1);assert(/data-motion="edge-8"[^>]*active-edge v-edge/.test(stage()));api.resetInlinePreset(4);
// Every highlighted lookup remains in a stable table for every ordered pair and every beat.
let maximumRows=0;
for(let u=1;u<=15;u++)for(let v=1;v<=15;v++){
 api.setInlinePair(7,'u',u);api.setInlinePair(7,'v',v);api.gotoSlide(7);const d=api.getInline(7);let fixedRows;
 for(let n=0;n<d.steps.length;n++){
  api.setBeat(7,n);const rows=[...stage().matchAll(/<tr><th>(\d+)<\/th>/g)].map(m=>+m[1]);
  if(fixedRows)assert.deepEqual(rows,fixedRows);else fixedRows=rows;
  for(const [k,source]of d.steps[n].cells||[])assert(stage().includes(`data-motion="up-${source}-${k}" class="cell selected-cell"`));
  maximumRows=Math.max(maximumRows,rows.length);
 }
}
assert(maximumRows<=5);api.resetInlinePreset(7);
api.gotoSlide(8);api.setBeat(8,1);assert(stage().includes('up[8][1] = up[9][1]'));api.setBeat(8,2);assert(stage().includes('proof-key'));api.setBeat(8,3);assert(stage().includes('O(log n)'));
api.gotoSlide(10);api.resetInlinePreset(10);api.setBeat(10,2);assert(stage().includes('subtree-halo'));api.setBeat(10,4);assert(stage().includes('euler[7] = 2'));
// Reuse ID hashes for deep links; insertion must not reinterpret them as printed numbers.
const linked=harness(sourceJS,'','#slide=29&step=2');assert.equal(linked.api.current,29);assert.equal(linked.api.beats[29],2);
linked.location.hash='#slide=12&step=1';linked.windowListeners.hashchange();assert.equal(linked.api.current,12);assert.equal(linked.api.beats[12],1);
const traceLink=harness(sourceJS,'','#slide=7&step=7');assert.equal(traceLink.api.beats[7],7);

// Both distributed forms boot without external requests, including Math typesetting.
const html=fs.readFileSync('slide-lca.html','utf8');assert(!/<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'](?!data:)/i.test(html));assert(!/url\((?!["']?data:)/i.test([...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')));
const bundled=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');assert.equal(harness(bundled).api.current,0);
for(const mode of ['bl','euler','hld'])assert.equal(harness(sourceJS,mode).api.demo.mode,mode);
console.log(`PASS: V2 ${states} slide states, ${pairs} static-LCA demo pairs, HLD interactions, DFS auto-tail, sequence, code highlights, KaTeX and offline boot. DOM model only.`);
