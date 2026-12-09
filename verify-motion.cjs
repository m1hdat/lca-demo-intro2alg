const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let still=false;
const context=vm.createContext({matchMedia:()=>({matches:still})});
vm.runInContext(['algorithms.js','hld.js'].map(f=>fs.readFileSync('web-demo/'+f,'utf8')).join('\n')+'\nconst benchmarkView=()=>{};const A=createLCA(TREE_A),B=createHLD();\n'+fs.readFileSync('web-demo/visuals.js','utf8')+'\n'+fs.readFileSync('web-demo/motion.js','utf8')+'\nthis.motion=LcaMotion;this.coords=coordsA;',context);
class Shape{
 constructor(attrs={}){this.attrs=attrs;this.textContent='';this.calls=[];this.classList={contains:c=>(this.attrs.class||'').split(' ').includes(c)};}
 getAttribute(k){return this.attrs[k]??null;}hasAttribute(k){return Object.hasOwn(this.attrs,k);}
 animate(frames,options){this.calls.push({frames,options});}getTotalLength(){return 200;}
}
const root=items=>({querySelectorAll:q=>q==='[data-motion]'?items:[]});
const oldLabel=new Shape({'data-motion':'label-u','data-node':'8','data-scene':'A',transform:'translate(285,425)'});
const label=new Shape({'data-motion':'label-u','data-node':'2','data-scene':'A',transform:'translate(270,180)'});
context.motion.play(root([label]),context.motion.capture(root([oldLabel])));
assert.equal(label.calls.length,1);assert.equal(label.calls[0].frames.length,3);assert.equal(label.calls[0].frames[1].transform,`translate(${context.coords[4][0]}px,${context.coords[4][1]}px)`);
assert.equal(label.calls[0].frames[0].offset,0);assert.equal(label.calls[0].frames.at(-1).offset,1);assert(label.calls[0].frames[1].offset>0&&label.calls[0].frames[1].offset<1);assert.equal(label.calls[0].options.duration,760);
const trial=new Shape({'data-motion':'label-u','data-node':'2','data-scene':'A',transform:'translate(270,180)'});
// New general-tree edges must also drive the same parent-by-parent label motion.
const generalTarget=new Shape({'data-motion':'label-u','data-node':'7','data-scene':'A'});
assert.deepEqual(Array.from(context.motion.moveFrames({node:13},generalTarget),f=>f.transform),[13,1,3,7].map(n=>`translate(${context.coords[n][0]}px,${context.coords[n][1]}px)`));
context.motion.play(root([trial]),context.motion.capture(root([label])));assert.equal(trial.calls.length,0);
const edge=new Shape({'data-motion':'edge-8',class:'edge active-edge u-edge'});
context.motion.play(root([edge]),new Map());assert.equal(edge.calls[0].options.duration,560);assert.equal(edge.calls[0].frames[0].strokeDashoffset,200);
const hidden=new Shape({'data-motion':'euler-node-5',class:'cell not-yet'}),cell=new Shape({'data-motion':'euler-node-5',class:'cell'});
context.motion.play(root([cell]),context.motion.capture(root([hidden])));assert.equal(cell.calls[0].options.delay,540);
const unchanged=new Shape({'data-motion':'pos-3',class:'cell answer-cell'});const same=context.motion.capture(root([unchanged]));context.motion.play(root([unchanged]),same);assert.equal(unchanged.calls.length,0);
const oldWalk=new Shape({'data-motion':'opening-tracker-u','data-walk-case':'0','data-walk-x':'100','data-walk-y':'200',class:'opening-tracker'});
const walk=new Shape({'data-motion':'opening-tracker-u','data-walk-case':'0','data-walk-x':'50','data-walk-y':'100',class:'opening-tracker'});
context.motion.play(root([walk]),context.motion.capture(root([oldWalk])));assert.equal(walk.calls.length,1);assert.equal(walk.calls[0].options.duration,620);assert.equal(walk.calls[0].frames[0].transform,'translate(100px,200px)');assert.equal(walk.calls[0].frames.at(-1).transform,'translate(50px,100px)');
const resetWalk=new Shape({'data-motion':'opening-tracker-u','data-walk-case':'1','data-walk-x':'100','data-walk-y':'200',class:'opening-tracker'});context.motion.play(root([resetWalk]),context.motion.capture(root([walk])));assert.equal(resetWalk.calls.length,0);
// Euler fast profile finishes each edge/label before writing, within a 350 ms tick.
const fastOld=new Shape({'data-motion':'label-dfs','data-node':'8','data-scene':'A'}),fastLabel=new Shape({'data-motion':'label-dfs','data-node':'4','data-scene':'A'});
context.motion.play(root([fastLabel]),context.motion.capture(root([fastOld])),false,{fastEuler:true});assert.equal(fastLabel.calls[0].options.duration,220);
const fastEdge=new Shape({'data-motion':'edge-8',class:'active-edge u-edge'});context.motion.play(root([fastEdge]),new Map(),false,{fastEuler:true});assert.equal(fastEdge.calls[0].options.duration,220);
const fastCell=new Shape({'data-motion':'euler-node-5',class:'cell'});context.motion.play(root([fastCell]),context.motion.capture(root([hidden])),false,{fastEuler:true});assert.equal(fastCell.calls[0].options.delay,220);assert.equal(fastCell.calls[0].options.duration,90);assert(fastCell.calls[0].options.delay+fastCell.calls[0].options.duration<350);
still=true;const staticEdge=new Shape({'data-motion':'edge-8',class:'active-edge'});context.motion.play(root([staticEdge]),new Map());assert.equal(staticEdge.calls.length,0);
assert(!fs.readFileSync('web-demo/motion.js','utf8').includes('data-route'));
console.log('PASS: only labeled u/v moves via parents; rejected jump holds; edge draw; Euler write after arrival; unchanged cells stay still; reduced-motion fallback. No browser claims.');
