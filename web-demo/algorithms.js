/* LCA core reused from the original demo; kept in a model closure. */
function createLCA(text, root=1) {
/* ===== 1. Cây mẫu + biến toàn cục (được build lại mỗi khi áp dụng cây mới) ===== */
const SAMPLE="(1,2), (1,3)\n(2,4), (2,5)\n(5,8), (5,9)\n(3,6), (3,7)\n(6,10)";
let N,K,ROOT,EDGES,adj,par,dep,first,euler,eDep,up,sp,M,POS,logs;
const lg=x=>logs[x];
const better=(i,j)=>eDep[i]<=eDep[j]?i:j;

/* ===== 2. Đọc cây, kiểm tra hợp lệ, tiền xử lý ===== */
// Trả về chuỗi lỗi, hoặc '' nếu thành công
function build(text,root){
  const E=[...text.matchAll(/(\d+)\D+(\d+)/g)].map(m=>[+m[1],+m[2]]);
  if(!E.length) return 'Chưa có cạnh nào. Ví dụ: 1-2, 1-3, 2-4';
  const n=Math.max(...E.flat());
  if(n>30) return 'Tối đa 30 node để hình còn dễ nhìn.';
  if(E.some(([a,b])=>a===b||a<1||b<1)) return 'Có cạnh nối node với chính nó hoặc node < 1.';
  if(E.length!==n-1) return `Cây ${n} node cần đúng ${n-1} cạnh (bạn nhập ${E.length}). Node phải đánh số liên tục 1..${n}.`;
  if(!(root>=1&&root<=n)) return `Gốc phải nằm trong 1..${n}.`;
  const ad=Array.from({length:n+1},()=>[]);
  E.forEach(([a,b])=>{ad[a].push(b);ad[b].push(a);});
  ad.forEach(l=>l.sort((x,y)=>x-y));
  const seen=new Set([root]),q=[root];
  while(q.length){const x=q.pop();ad[x].forEach(y=>{if(!seen.has(y)){seen.add(y);q.push(y);}});}
  if(seen.size!==n) return `Đồ thị không liên thông/có chu trình: từ gốc ${root} chỉ tới được ${seen.size}/${n} node.`;

  N=n;ROOT=root;adj=ad;K=Math.floor(Math.log2(n))+1;
  par=Array(N+1).fill(0);dep=Array(N+1).fill(0);first=Array(N+1).fill(-1);euler=[];eDep=[];
  (function dfs(v,p){
    par[v]=p;dep[v]=p?dep[p]+1:0;first[v]=euler.length;euler.push(v);eDep.push(dep[v]);
    for(const c of adj[v]) if(c!==p){dfs(c,v);euler.push(v);eDep.push(dep[v]);}
  })(ROOT,0);
  EDGES=[];for(let v=1;v<=N;v++) if(par[v]) EDGES.push([par[v],v]);
  // up[k][v]: ancestor at distance 2^k; sentinel 0 for missing ancestors.
  up=[Array.from({length:N+1},(_,v)=>par[v]||0)];
  for(let k=1;k<K;k++) up.push(up[k-1].map((x,v)=>v?up[k-1][x]:0));
  // sp[k][i] = chỉ số có độ sâu nhỏ nhất trong euler[i .. i+2^k-1]
  M=euler.length;
  logs=Array(M+1).fill(0);for(let i=2;i<=M;i++)logs[i]=logs[i>>1]+1;
  sp=[Array.from({length:M},(_,i)=>i)];
  for(let k=1;(1<<k)<=M;k++){sp.push([]);for(let i=0;i+(1<<k)<=M;i++) sp[k].push(better(sp[k-1][i],sp[k-1][i+(1<<(k-1))]));}
  return '';
}

/* Tự bố trí cây: lá chia đều theo chiều ngang, cha nằm giữa các con */
function layout(){
  POS={};let leaf=0;
  (function go(v,p){
    const ch=adj[v].filter(c=>c!==p);
    if(!ch.length){POS[v]=[leaf++,dep[v]];return;}
    ch.forEach(c=>go(c,v));
    POS[v]=[ch.reduce((s,c)=>s+POS[c][0],0)/ch.length,dep[v]];
  })(ROOT,0);
  const W=Math.max(780,leaf*80),H=(Math.max(...dep.slice(1))+1)*100+40;
  for(let v=1;v<=N;v++) POS[v]=[leaf>1?50+POS[v][0]*(W-100)/(leaf-1):W/2,50+POS[v][1]*100];
  return [W,H];
}

/* ===== 3. Sinh các bước cho từng thuật toán ===== */
// Mỗi bước: {t: mô tả, a,b: vị trí hiện tại, jumps: các cặp [từ,đến] để tô đường đi, cells: ô up cần sáng, ops, lca}
function algo1(u,v){
  const s=[]; let a=u,b=v,ops=0;
  const P=(t,x={})=>s.push({t,a,b,ops,...x});
  P(`Bắt đầu: u=${a} (độ sâu ${dep[a]}), v=${b} (độ sâu ${dep[b]}).`);
  while(dep[a]>dep[b]){const o=a;a=par[a];ops++;P(`Đưa u lên cùng độ sâu: ${o} → ${a} (độ sâu ${dep[a]}).`,{jumps:[[o,a]]});}
  while(dep[b]>dep[a]){const o=b;b=par[b];ops++;P(`Đưa v lên cùng độ sâu: ${o} → ${b} (độ sâu ${dep[b]}).`,{jumps:[[o,b]]});}
  P(`Hai node đã cùng độ sâu ${dep[a]}.`);
  while(a!==b){
    const x=a,y=b;a=par[a];b=par[b];ops+=2;
    P(`Cùng đi lên: u ${x}→${a}, v ${y}→${b}. ${a===b?'Gặp nhau!':'Chưa gặp nhau.'}`,{jumps:[[x,a],[y,b]]});
  }
  P(`LCA(${u},${v}) = ${a} sau ${ops} bước nhảy.`,{lca:a});
  return s;
}
function algo2(u,v){
  const s=[]; let a=u,b=v,ops=0;
  const P=(t,x={})=>s.push({t,a,b,ops,...x});
  P(`Bắt đầu: u=${u} (độ sâu ${dep[u]}), v=${v} (độ sâu ${dep[v]}).`);
  if(dep[a]<dep[b]){[a,b]=[b,a];P(`Hoán đổi để node sâu hơn (${a}) đứng trước.`);}
  const d=dep[a]-dep[b];
  P(`Chênh lệch độ sâu = ${d} = ${d.toString(2)} (nhị phân). Nhảy theo các bit 1.`);
  for(let k=K-1;k>=0;k--) if((d>>k)&1){
    const o=a;a=up[k][a];ops++;
    P(`Bit ${k} = 1 → nhảy 2^${k} = ${1<<k} bước: ${o} → ${a} (up[${k}][${o}]).`,{cells:[[k,o]],jumps:[[o,a]]});
  }
  if(a===b){P(`Sau khi nâng, a = b = ${a}. Đó là LCA.`,{lca:a});return s;}
  P(`Hai node cùng độ sâu nhưng khác nhau. Nhảy cùng lúc từ k lớn xuống nhỏ nếu up[k][a] ≠ up[k][b].`);
  for(let k=K-1;k>=0;k--){
    const x=a,y=b,ua=up[k][a],ub=up[k][b];ops++;
    if(ua!==ub){a=ua;b=ub;P(`k=${k}: up[${k}][${x}]=${ua} ≠ up[${k}][${y}]=${ub} → nhảy ${1<<k} bước cả hai.`,{cells:[[k,x],[k,y]],jumps:[[x,a],[y,b]]});}
    else P(`k=${k}: up[${k}][${x}]=up[${k}][${y}]=${ua} → trùng, KHÔNG nhảy (có thể đã vượt LCA).`,{cells:[[k,x],[k,y]]});
  }
  const l=up[0][a];ops++;
  P(`Cha chung: LCA = up[0][${a}] = ${l}. Tổng ${ops} phép toán.`,{cells:[[0,a]],lca:l});
  return s;
}
function algo3(u,v){
  const s=[];const P=(t,x={})=>s.push({t,ops:0,...x});
  let l=first[u],r=first[v];
  P(`Tiền xử lý xong: Euler Tour dài ${M}, first[${u}]=${l}, first[${v}]=${r}.`);
  if(l>r){[l,r]=[r,l];P(`Hoán đổi để l ≤ r.`);}
  P(`Đoạn cần truy vấn: [${l}, ${r}] (độ dài ${r-l+1}).`,{range:[l,r]});
  const k=lg(r-l+1),i=sp[k][l],j=sp[k][r-(1<<k)+1],blocks=[[k,l],[k,r-(1<<k)+1]];
  P(`k = ⌊log2(${r-l+1})⌋ = ${k}. Dùng 2 đoạn chồng nhau độ dài ${1<<k}: bắt đầu ở ${l} và ${r-(1<<k)+1}.`,{range:[l,r],blocks});
  const res=better(i,j);
  P(`So sánh độ sâu: euler[${i}]=${euler[i]} (độ sâu ${eDep[i]}) và euler[${j}]=${euler[j]} (độ sâu ${eDep[j]}). Min tại vị trí ${res}.`,{range:[l,r],blocks,res});
  P(`LCA(${u},${v}) = ${euler[res]}. Truy vấn chỉ tốn 1 phép so sánh: O(1).`,{range:[l,r],res,lca:euler[res],ops:1});
  return s;
}
const ALGOS={1:algo1,2:algo2,3:algo3};


const error=build(text,root); if(error) throw new Error(error);
return {algo1,algo2,algo3, get n(){return N}, get par(){return par}, get dep(){return dep}, get edges(){return EDGES}, get up(){return up}, get euler(){return euler}, get eDep(){return eDep}, get first(){return first}, get sp(){return sp}, get logs(){return logs}, get K(){return K}};
}
