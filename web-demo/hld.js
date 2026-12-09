/* Deterministic heavy-first decomposition, with an actual segment tree. */
// The first tournament keeps its original binary tree. Other examples use
// fixed irregular trees so reset/re-entry preserves every animation trace.
const OPENING_TREE = Array.from({length:14},(_,i)=>`(${Math.floor((i+2)/2)},${i+2})`).join(',');
const TREE_A = '(1,2),(1,3),(1,6),(1,13),(2,4),(2,5),(3,7),(4,8),(4,9),(5,10),(5,11),(6,12),(7,14),(7,15)';
const TREE_B = '(1,2),(1,3),(1,5),(2,4),(4,7),(4,8),(3,6),(6,9),(6,10)';
const LOADS = [0,4,7,5,3,2,8,1,6,2,10];
const SAMPLE_LOAD_NODES = [5,7,9];
const EDGE_WEIGHTS = {2:5,3:7,4:9,5:10,6:15,7:1,8:3,9:6,10:12};
class SegmentMax {
  constructor(a) { this.n=a.length-1; this.t=Array(this.n*2).fill(-Infinity); for(let i=1;i<=this.n;i++) this.t[this.n+i-1]=a[i]; for(let i=this.n-1;i;i--) this.t[i]=Math.max(this.t[i*2],this.t[i*2+1]); }
  update(p,x) { let i=this.n+p-1; this.t[i]=x; while(i>1){ i>>=1; this.t[i]=Math.max(this.t[i*2],this.t[i*2+1]); } }
  query(l,r) { let ans=-Infinity; for(l+=this.n-1,r+=this.n-1;l<=r;l>>=1,r>>=1) { if(l&1) ans=Math.max(ans,this.t[l++]); if(!(r&1)) ans=Math.max(ans,this.t[r--]); } return ans; }
}
function createHLD(values=LOADS) {
  const base=createLCA(TREE_B), sz=Array(11).fill(1), heavy=Array(11).fill(0), head=Array(11).fill(0), pos=Array(11).fill(0), order=[0];
  const children=u=>base.edges.filter(e=>e[0]===u).map(e=>e[1]).sort((a,b)=>a-b);
  function size(u){ for(const v of children(u)){size(v);sz[u]+=sz[v];if(!heavy[u]||sz[v]>sz[heavy[u]]) heavy[u]=v;} }
  function number(u,h){ head[u]=h;pos[u]=order.length;order.push(u);if(heavy[u])number(heavy[u],h);for(const v of children(u))if(v!==heavy[u])number(v,v); }
  size(1);number(1,1);
  const loads=[...values],seg=new SegmentMax([0,...order.slice(1).map(u=>loads[u])]);
  function query(u,v) {
    let a=u,b=v,ans=-Infinity;
    const steps=[{a,b,ans:null,t:`Bắt đầu queryMax(${u}, ${v}); so sánh độ sâu hai head.`}], ranges=[];
    const take=(l,r,side)=>{const nodes=order.slice(l,r+1),max=seg.query(l,r);ans=Math.max(ans,max);ranges.push([l,r]);steps.push({a,b,side,range:[l,r],ranges:ranges.map(x=>[...x]),nodes,max,ans,t:`Lấy [${l},${r}] → đỉnh ${nodes.join(', ')}; max đoạn = ${max}, max tích lũy = ${ans}.`});};
    while(head[a]!==head[b]) {
      if(base.dep[head[a]]>=base.dep[head[b]]){take(pos[head[a]],pos[a],'u');a=base.par[head[a]];}
      else {take(pos[head[b]],pos[b],'v');b=base.par[head[b]];}
    }
    take(Math.min(pos[a],pos[b]),Math.max(pos[a],pos[b]),'cùng chuỗi');
    steps.push({a,b,ans,lca:base.dep[a]<base.dep[b]?a:b,ranges:ranges.map(x=>[...x]),t:`Max giá trị tại đỉnh trên đường ${u}–${v} = ${ans}.`});
    return steps;
  }
  return {...base,sz,heavy,head,pos,order,loads,query,update(u,x){loads[u]=x;seg.update(pos[u],x);}};
}
if(typeof module!=='undefined') module.exports={SegmentMax,createHLD,TREE_A,TREE_B,LOADS};
