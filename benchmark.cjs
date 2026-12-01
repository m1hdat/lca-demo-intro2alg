// Reproducible, non-animated kernels. Run: node benchmark.cjs
const fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
function rng(seed){return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};}
function tree(n,shape){const rand=rng(42),p=new Int32Array(n),d=new Int32Array(n);for(let i=1;i<n;i++){p[i]=shape==='chain'?i-1:shape==='balanced'?(i-1)>>1:rand()%i;d[i]=d[p[i]]+1;}return {n,p,d};}
function parent(t){return {query(a,b){while(t.d[a]>t.d[b])a=t.p[a];while(t.d[b]>t.d[a])b=t.p[b];while(a!==b){a=t.p[a];b=t.p[b];}return a;}};}
function binary(t){const up=[t.p],k=Math.ceil(Math.log2(t.n))+1;for(let j=1;j<k;j++){const row=new Int32Array(t.n),prev=up[j-1];for(let i=0;i<t.n;i++)row[i]=prev[prev[i]];up.push(row);}return {query(a,b){if(t.d[a]<t.d[b])[a,b]=[b,a];let diff=t.d[a]-t.d[b];for(let j=0;diff;j++,diff>>>=1)if(diff&1)a=up[j][a];if(a===b)return a;for(let j=k-1;j>=0;j--)if(up[j][a]!==up[j][b]){a=up[j][a];b=up[j][b];}return t.p[a];}};}
function euler(t){const child=Array.from({length:t.n},()=>[]);for(let i=1;i<t.n;i++)child[t.p[i]].push(i);const first=new Int32Array(t.n),tour=new Int32Array(2*t.n-1),stack=[[0,0]];let count=0;tour[count++]=0;while(stack.length){const frame=stack[stack.length-1],u=frame[0];if(frame[1]<child[u].length){const v=child[u][frame[1]++];first[v]=count;tour[count++]=v;stack.push([v,0]);}else{stack.pop();if(stack.length)tour[count++]=stack[stack.length-1][0];}}return {first,tour};}
function rmq(t,sparse){const {first,tour}=euler(t),m=tour.length,better=(a,b)=>a<0?b:b<0?a:t.d[a]<=t.d[b]?a:b;let ask;
 if(sparse){const rows=[tour];for(let k=1;2**k<=m;k++){const half=2**(k-1),row=new Int32Array(m-2**k+1),prev=rows[k-1];for(let i=0;i<row.length;i++)row[i]=better(prev[i],prev[i+half]);rows.push(row);}ask=(l,r)=>{const k=31-Math.clz32(r-l+1);return better(rows[k][l],rows[k][r-2**k+1]);};}
 else{const seg=new Int32Array(2*m).fill(-1);seg.set(tour,m);for(let i=m-1;i;i--)seg[i]=better(seg[2*i],seg[2*i+1]);ask=(l,r)=>{let answer=-1;for(l+=m,r+=m;l<=r;l>>=1,r>>=1){if(l&1)answer=better(answer,seg[l++]);if(!(r&1))answer=better(answer,seg[r--]);}return answer;};}
 return {query(a,b){let l=first[a],r=first[b];if(l>r)[l,r]=[r,l];return ask(l,r);}};
}
function direct(t,values){const v=Int32Array.from(values);return {update(i,x){v[i]=x;},query(a,b){let ans=-Infinity;while(a!==b){if(t.d[a]<t.d[b])[a,b]=[b,a];ans=Math.max(ans,v[a]);a=t.p[a];}return Math.max(ans,v[a]);}};}
function hld(t,values){const size=new Int32Array(t.n).fill(1),heavy=new Int32Array(t.n).fill(-1);for(let i=t.n-1;i>0;i--){const p=t.p[i];size[p]+=size[i];if(heavy[p]<0||size[i]>size[heavy[p]])heavy[p]=i;}const head=new Int32Array(t.n),pos=new Int32Array(t.n);let cursor=0;for(let u=0;u<t.n;u++)if(u===0||heavy[t.p[u]]!==u)for(let v=u;v>=0;v=heavy[v]){head[v]=u;pos[v]=cursor++;}const seg=new Int32Array(2*t.n);for(let i=0;i<t.n;i++)seg[t.n+pos[i]]=values[i];for(let i=t.n-1;i;i--)seg[i]=Math.max(seg[2*i],seg[2*i+1]);function range(l,r){let ans=-Infinity;for(l+=t.n,r+=t.n;l<=r;l>>=1,r>>=1){if(l&1)ans=Math.max(ans,seg[l++]);if(!(r&1))ans=Math.max(ans,seg[r--]);}return ans;}return {update(u,x){let i=t.n+pos[u];seg[i]=x;while(i>1){i>>=1;seg[i]=Math.max(seg[2*i],seg[2*i+1]);}},query(a,b){let ans=-Infinity;while(head[a]!==head[b]){if(t.d[head[a]]<t.d[head[b]])[a,b]=[b,a];ans=Math.max(ans,range(pos[head[a]],pos[a]));a=t.p[head[a]];}return Math.max(ans,range(Math.min(pos[a],pos[b]),Math.max(pos[a],pos[b])));}};}
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
const stats=a=>({medianMs:median(a),minMs:Math.min(...a),maxMs:Math.max(...a)});
function measure(make,run,expected){let model=make();assert.deepEqual(run(model),expected);const builds=[],queries=[];for(let trial=0;trial<3;trial++){let start=performance.now();model=make();builds.push(performance.now()-start);start=performance.now();const actual=run(model);queries.push(performance.now()-start);assert.deepEqual(actual,expected);}return {build:stats(builds),operations:stats(queries)};}
const results=[];
for(const n of [10000,100000])for(const shape of ['chain','balanced','random']){
 const t=tree(n,shape),rand=rng(20261201),q=10000,pairs=Array.from({length:q},()=>[rand()%n,rand()%n]);
 const runLca=m=>{const out=new Int32Array(q);for(let i=0;i<q;i++)out[i]=m.query(...pairs[i]);return out;};
 const expected=runLca(parent(t)),lca={};for(const [name,make]of [['Parent',()=>parent(t)],['Binary',()=>binary(t)],['EulerSegment',()=>rmq(t,false)],['EulerSparse',()=>rmq(t,true)]])lca[name]=measure(make,runLca,expected);
 const values=Int32Array.from({length:n},()=>rand()%1000-500),ops=pairs.map(([u,v],i)=>({u,v,update:i%5===0,value:rand()%1000-500}));
 const runPath=m=>{const out=[];for(const op of ops)if(op.update)m.update(op.u,op.value);else out.push(m.query(op.u,op.v));return out;};
 const pathExpected=runPath(direct(t,values)),path={};for(const [name,make]of [['Direct',()=>direct(t,values)],['HLD',()=>hld(t,values)]])path[name]=measure(make,runPath,pathExpected);
 results.push({n,q,shape,lca,path});console.log('Verified and measured',n,shape);
}
// Explicit small/negative/single-node cases in addition to all measured answers.
for(let n=1;n<=25;n++){const t=tree(n,'random'),values=Int32Array.from({length:n},(_,i)=>-i-1),a=direct(t,values),b=hld(t,values);for(let u=0;u<n;u++)for(let v=0;v<n;v++)assert.equal(a.query(u,v),b.query(u,v));}
const output={measuredAt:new Date().toISOString(),environment:{node:process.version,platform:os.platform(),arch:os.arch(),cpu:os.cpus()[0].model},method:{seed:20261201,trials:3,warmup:1,summary:'median, min, max',lcaQueries:10000,pathOperations:10000,pathUpdates:2000,pathQueries:8000,notes:'JavaScript kernels without animation or trace allocation; iterative DFS; build excludes common parent/depth and input generation; Euler build includes Euler tour; no memory measurements.'},results};
fs.mkdirSync('assets/benchmark',{recursive:true});fs.writeFileSync('assets/benchmark/results.json',JSON.stringify(output,null,2)+'\n');
// Embedded data is generated from the measured JSON, preserving offline use.
fs.writeFileSync('web-demo/benchmark-results.js','const BENCHMARK_RESULTS = '+JSON.stringify(output)+';\n');
console.log('Saved assets/benchmark/results.json and web-demo/benchmark-results.js');
