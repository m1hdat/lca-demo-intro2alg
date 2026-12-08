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
assert.equal(api.slides.length,32);assert.equal(api.sequence.length,31);assert.equal(new Set(api.sequence).size,31);
assert.equal(api.slides.reduce((n,s)=>n+s.time,0),1480);
assert.equal(api.sequence.reduce((n,id)=>n+api.slides[id].time,0),1480);assert(api.sequence.every(id=>api.slides[id].time>=0));
assert(!api.sequence.includes(11));assert.equal(api.sequence[api.sequence.indexOf(27)+1],28);
api.gotoSlide(28);assert(stage().includes('Euler Tour + RMQ'));assert(stage().includes('Segment Tree'));assert(stage().includes('Sparse Table'));assert.equal((stage().match(/class="compare-method"/g)||[]).length,4);assert.equal((stage().match(/class="compare-query"/g)||[]).length,4);assert(stage().includes('O(h)'));assert(stage().includes('O(1)'));assert.equal((stage().match(/role="img"/g)||[]).length,4);

const comparisonMarkup=stage();
assert.equal((comparisonMarkup.match(/class="compare-use-label"/g)||[]).length,4);
for(const use of ['Ít truy vấn hoặc cây có chiều cao nhỏ.','Nhiều truy vấn hoặc cần tìm tổ tiên thứ k.','Nhiều truy vấn nhưng muốn tiết kiệm bộ nhớ.','Rất nhiều truy vấn, cấu trúc cây không thay đổi.'])assert(comparisonMarkup.includes(use));
assert(!comparisonMarkup.includes('compare-foot'));assert(!/cây nông|cây tĩnh/i.test(comparisonMarkup));
assert.equal(require('node:crypto').createHash('sha256').update([...comparisonMarkup.matchAll(/<svg[\s\S]*?<\/svg>/g)].map(m=>m[0]).join('')).digest('hex'),'6daa21f31c6b2c3e0e549d9795906645ac1b59a2565ba501e94dfe58e2e3a0f0');
assert.deepEqual([...comparisonMarkup.matchAll(/<div class="compare-prep"><span>Build & bộ nhớ<\/span><b>([^<]+)<\/b>/g)].map(m=>m[1]),['O(n)','O(n log n)','O(n)','O(n log n)']);
assert(api.slides[28].notes.join(' ').includes('cấu trúc cây và gốc cố định'));
assert(api.slides[28].notes.join(' ').includes('Chỉ đổi giá trị tại đỉnh'));
api.gotoSlide(30);assert.equal(api.slides[30].time,15);assert.equal(api.sequence.at(-2),30);assert.equal(api.sequence.at(-1),24);
const referenceLinks=[...stage().matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);assert.equal(referenceLinks.length,5);assert(referenceLinks.every(url=>url.startsWith('https://')));assert(referenceLinks.includes('https://wiki.vnoi.info/translate/topcoder/Range-Minimum-Query-and-Lowest-Common-Ancestor'));
assert.equal(elements.get('sectionBreadcrumb').textContent,'LCA · Tài liệu tham khảo');
api.gotoSlide(6);assert(!stage().includes('jump-equation'));assert(stage().includes('class="key-u">u'));assert(stage().includes('class="key-result">2'));
api.gotoSlide(26);assert(stage().includes('LOG: số mức của bảng'));assert(stage().includes('nhảy 1, 2, 4, 8 cạnh'));
api.gotoSlide(7);api.setBeat(7,2);assert(stage().includes('Ưu tiên bước nhảy xa nhất còn an toàn.'));api.resetInlinePreset(7);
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
assert.deepEqual(Array.from(api.sequence).slice(17),[...Array.from({length:12},(_,i)=>i+12),30,24]);
for(let i=0;i<api.sequence.length-1;i++){const id=api.sequence[i];api.gotoSlide(id);api.setBeat(id,api.slides[id].max);api.navigate(1);assert.equal(api.current,api.sequence[i+1]);}
api.gotoSlide(23);assert.equal(api.slides[23].max,0);assert.equal(api.slides[23].demo,false);
assert.equal((stage().match(/class="algorithm-choice"/g)||[]).length,4);assert(!stage().includes('algorithm-choice not-yet'));assert(stage().includes('choice-takeaway'));
api.navigate(1);assert.equal(api.current,30);assert(stage().includes('references-list'));api.navigate(1);assert.equal(api.current,24);assert(stage().includes('đã lắng nghe'));assert.equal(elements.get('next').disabled,true);api.navigate(1);assert.equal(api.current,24);
for(const mode of ['bl','euler','hld']){
 const id={bl:7,euler:10,hld:19}[mode];api.gotoSlide(id);api.setBeat(id,1);api.openDemo(mode);assert.equal(api.demo.mode,mode);api.setDemoPair('u',mode==='hld'?9:15);api.setDemoPair('v',mode==='hld'?9:15);while(api.demo.index<api.demo.steps.length-1)api.demoMove(1);assert.equal(api.demo.steps.at(-1)[mode==='hld'?'ans':'lca'],mode==='hld'?2:15);
 if(mode==='hld'){assert(api.applyDemoLoad(9,22));while(api.demo.index<api.demo.steps.length-1)api.demoMove(1);assert.equal(api.demo.steps.at(-1).ans,22);}
 api.closeDemo();assert.equal(api.current,id);assert.equal(api.beats[id],1);
}

// Protected fingerprints: slide 16 now uses node values; slide 17 transition and one HLD note reference are updated.
const crypto=require('node:crypto');
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
api.gotoSlide(12);
for(let beat=0;beat<=1;beat++){
 api.setBeat(12,beat);assert(!stage().includes('class="weight'));assert(!stage().includes('max-edge'));assert(stage().includes('6, 3, 7, 4, 5, 8, 10'));
 assert.equal((stage().match(/class="node-meta /g)||[]).length,10);
 if(beat){assert(stage().includes('Max = 10 · đỉnh 10'));assert(/data-motion="node-10" class="node v-node result-node"/.test(stage()));assert(!/data-motion="node-1" class="[^"]*result-node/.test(stage()));for(const child of [8,4,2,10,6,3])assert(new RegExp(`data-motion="edge-${child}"[^>]*active-edge`).test(stage()));}
}
const protectedHashes={"12":"251cd87d14601d344976bb6a3c3bb96bcdad1985c02675deb6b696ed6b3039e3","13":"20169499fda264b01f0b674cfb213d449a0dd944f42c6b49abddd42ade571bf1","14":"a292efae972f62f9d5bd1b7bc350e01d0541e4e7b8a92df95240b3386007399c","15":"2434bae4b91531292c43b050d18a445b70fa4d1855b8f826a64f7e8748eec8b3","16":"e9d8528fa1e8e0fab1ddaf54244e0f29847f45f56eaea4cd70ad83f2648fe688","17":"15cf505044d54c20bbc632cb536309bc5b7fb6403338942683448816e511a07d","18":"a89bc29bd3ad3c08ab3a20975010fac12300cd66cf38005d6ee33890b9dc7fb9","19":"de4ef015979f5b1722472d768ba2470ad78bf3d4f621942e75d530e69ad477c4","20":"b08e23b8052c4512acd1e779a745cc34530c0104f76ffa4bc32152f3b0b9a799","21":"feda724c15650ab7bcf2c2930f73cf569646f218b045066e06fb0e188de9ef70","22":"398e306887d6d15a19e0065584b8dff59bc026de9d225938ff397a5b5aee7674","23":"82b428af25d28c0422199e7190219debe16528d446338023c8c13396ba8781fa","24":"701862de531bb3dc02932bb8202d13ac8493265d5bc855e43acf6e0778fc044e"};
const pristine=harness().api;
for(let id=12;id<=24;id++){
 pristine.gotoSlide(id);const slide=pristine.slides[id];
 const record={id,title:slide.title,notes:slide.notes,time:slide.time,max:slide.max,views:Array.from({length:slide.max+1},(_,n)=>slide.render(n))};
 assert.equal(digest(record),protectedHashes[id],`protected application changed: ${id}`);
}
assert.deepEqual(Array.from(api.sequence).slice(0,17),[0,1,2,3,25,4,5,6,31,26,7,8,9,10,29,27,28]);
assert.equal(api.sequence.indexOf(12),17);assert.equal(api.sequence.indexOf(24),30);
const lcaTimes=[10,35,25,50,45,75,40,45,40,50,105,45,60,75,60,60,45];
assert.deepEqual(Array.from(api.sequence.slice(0,17),id=>api.slides[id].time),lcaTimes);
assert.equal(lcaTimes.reduce((a,b)=>a+b),865);
assert.equal(api.sequence.filter(id=>id>=12&&id<=24).reduce((a,id)=>a+api.slides[id].time,0),600);
// New slide derives all examples from the same model and stores indices, not D values.
assert.deepEqual(Array.from(api.A.eDep.slice(5,9)),[3,2,1,2]);
assert.equal(api.A.sp[1][5],6);assert.equal(api.A.sp[1][7],7);assert.equal(api.A.sp[2][5],7);
api.gotoSlide(29);api.setBeat(29,3);assert(stage().includes('st[0][i] = i'));assert(stage().includes('better'));assert(stage().includes('O(m log m) = O(n log n)'));
assert.equal(elements.get('sectionBreadcrumb').textContent,'LCA · Euler Tour + RMQ');
api.gotoSlide(6);assert(stage().includes('<strong class="intermediate-ancestor">up[u][k-1]</strong>'));
api.gotoSlide(25);assert(!stage().includes('chain-worst'));api.gotoSlide(4);assert(stage().includes('parent-chain'));assert(stage().includes('h = n−1 cạnh'));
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
api.gotoSlide(8);assert.equal(api.slides[8].max,3);for(let n=0;n<=3;n++){api.setBeat(8,n);assert(!stage().includes('LCA(8,15)'));assert(!stage().includes('k tăng dần'));}assert(stage().includes('LCA thật sự'));assert(stage().includes('Trả cha chung'));assert(api.slides[8].notes.some(t=>t.includes('[Q&A')&&t.includes('LCA(8,15)')));
api.gotoSlide(10);api.resetInlinePreset(10);api.setBeat(10,2);assert(stage().includes('subtree-halo'));api.setBeat(10,4);assert(stage().includes('euler[7] = 2'));
// Reuse ID hashes for deep links; insertion must not reinterpret them as printed numbers.
const linked=harness(sourceJS,'','#slide=29&step=2');assert.equal(linked.api.current,29);assert.equal(linked.api.beats[29],2);
linked.location.hash='#slide=12&step=1';linked.windowListeners.hashchange();assert.equal(linked.api.current,12);assert.equal(linked.api.beats[12],1);
const traceLink=harness(sourceJS,'','#slide=7&step=7');assert.equal(traceLink.api.beats[7],7);


// Generalization is one inserted renderer, with four distinct beats and stable anchors.
assert.equal(api.sequence[api.sequence.indexOf(6)+1],31);assert.equal(api.sequence[api.sequence.indexOf(31)+1],26);
assert.equal(api.slides[31].time,40);assert.equal(api.slides[31].max,3);api.gotoSlide(31);
const generalStates=[];
for(let n=0;n<=3;n++){
 api.setBeat(31,n);const html=stage();generalStates.push(html);
 assert(html.includes('k ≥ 1'));assert(html.includes('id="general-u-arrow"'));assert(html.includes('id="general-v-arrow"'));
 assert.equal((html.match(/class="general-symbol /g)||[]).length,3);
 assert(!/general-symbol[^"\n]*not-yet/.test(html));
 assert(html.replace(/<[^>]+>/g,'').includes('up[u][k] = up[up[u][k−1]][k−1]'));
 assert(!/substitution|replacement-value/.test(html));
}
assert.equal(new Set(generalStates).size,4);
assert(generalStates[1].includes('formula-inner is-active'));assert(generalStates[2].includes('formula-outer is-active'));
assert(generalStates[3].includes('general-main-formula is-complete'));assert.equal((generalStates[3].match(/route-total/g)||[]).length,2);
assert(generalStates[3].includes('Hai bước nhảy ghép lại'));
assert.equal(elements.get('sectionBreadcrumb').textContent,'LCA · Binary Lifting');
const generalLink=harness(sourceJS,'','#slide=31&step=3');assert.equal(generalLink.api.current,31);assert.equal(generalLink.api.beats[31],3);
// Both distributed forms boot without external requests, including Math typesetting.
const html=fs.readFileSync('slide-lca.html','utf8');assert(!/<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'](?!data:)/i.test(html));assert(!/url\((?!["']?data:)/i.test([...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')));
const bundled=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');assert.equal(harness(bundled).api.current,0);
for(const mode of ['bl','euler','hld'])assert.equal(harness(sourceJS,mode).api.demo.mode,mode);
console.log(`PASS: V2 ${states} slide states, ${pairs} static-LCA demo pairs, HLD interactions, DFS auto-tail, sequence, code highlights, KaTeX and offline boot. DOM model only.`);
