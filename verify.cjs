// Run with: node verify.cjs. No packages or browser required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console});
vm.runInContext(fs.readFileSync('web-demo/algorithms.js','utf8')+'\n'+fs.readFileSync('web-demo/hld.js','utf8')+'\nthis.testAPI={createLCA,createHLD,TREE_A,TREE_B,OPENING_TREE,LOADS,SegmentMax};',ctx);
const {createLCA,createHLD,TREE_A,TREE_B,OPENING_TREE,LOADS,SegmentMax}=ctx.testAPI;
const plain=x=>JSON.parse(JSON.stringify(x));
const a=createLCA(TREE_A),b=createHLD();
const opening=createLCA(OPENING_TREE);
for(let n=2;n<=15;n++)assert.equal(opening.par[n],Math.floor(n/2));
const children=m=>Array.from({length:m.n},(_,i)=>m.edges.filter(([u])=>u===i+1).length);
assert.equal(children(a)[0],4);assert.equal(children(b)[0],3);
assert.deepEqual([...new Set([...children(a),...children(b)])].sort(),[0,1,2,3,4]);
assert.equal(a.par[8],4);assert.equal(b.par[8],4);
assert.equal(a.first[8],3);assert.equal(a.first[11],11);assert.equal(a.euler.length,29);
assert.deepEqual(plain(a.euler),[1,2,4,8,4,9,4,2,5,10,5,11,5,2,1,3,7,14,7,15,7,3,1,6,12,6,1,13,1]);
assert.deepEqual(plain(b.sz.slice(1)),[10,4,4,3,1,3,1,1,1,1]);
assert.deepEqual(plain(b.order.slice(1)),[1,2,4,7,8,3,6,9,10,5]);
assert.deepEqual(plain(b.order.slice(1).map(u=>b.head[u])),[1,1,1,1,8,3,3,3,10,5]);
assert.deepEqual(plain(b.query(8,10).filter(s=>s.range).map(s=>s.range)),[[5,5],[9,9],[6,7],[1,3]]);
assert.deepEqual(plain(b.query(8,10)[3].nodes),[3,6]);
assert.equal(b.query(8,10).at(-1).ans,10);b.update(10,1);assert.equal(b.query(8,10).at(-1).ans,8);
function path(m,u,v){const w=m.algo1(u,v).at(-1).lca,ns=[];while(u!==w){ns.push(u);u=m.par[u];}ns.push(w);while(v!==w){ns.push(v);v=m.par[v];}return ns;}
let comparisons=0;
for(let u=1;u<=10;u++)for(let v=1;v<=10;v++){
  const expected=a.algo1(u,v).at(-1).lca;
  assert.equal(a.algo2(u,v).at(-1).lca,expected);assert.equal(a.algo3(u,v).at(-1).lca,expected);
  assert.equal(b.query(u,v).at(-1).ans,Math.max(...path(b,u,v).map(i=>b.loads[i])));comparisons++;
}
// All pairs on the official 15-node tree, including ancestors above the root.
assert.equal(a.par[1],0);for(const row of a.up)assert.equal(row[0],0);
assert.deepEqual(plain(a.up.map(row=>row[8])),[4,2,0,0]);
assert.equal(a.logs[1],0);assert.equal(a.logs[9],3);assert.equal(a.logs[29],4);
for(let u=1;u<=15;u++)for(let v=1;v<=15;v++){
 const ancestors=new Set();for(let x=u;x;x=a.par[x])ancestors.add(x);
 let expected=v;while(!ancestors.has(expected))expected=a.par[expected];
 assert.equal(a.algo1(u,v).at(-1).lca,expected);assert.equal(a.algo2(u,v).at(-1).lca,expected);assert.equal(a.algo3(u,v).at(-1).lca,expected);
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

require('./tools/verify-v2-ui.cjs');
