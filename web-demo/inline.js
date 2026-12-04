/* Inline seminar demos. Keeps original slide numbering and deterministic presets. */
const inlineState={};
function parentTrace(u,v){
 if(u===8&&v===7)return parentSteps.map(s=>({...s}));
 const steps=[{a:u,b:v,t:`depth[${u}] = ${A.dep[u]}, depth[${v}] = ${A.dep[v]} → so sánh độ sâu trước.`}];
 let a=u,b=v;
 while(a!==b){const edges={};let text;
  if(A.dep[a]>A.dep[b]){const old=a;edges[a]='u';a=A.par[a];text=`u: ${old} → ${a} · u sâu hơn nên chỉ nâng u.`;}
  else if(A.dep[b]>A.dep[a]){const old=b;edges[b]='v';b=A.par[b];text=`v: ${old} → ${b} · v sâu hơn nên chỉ nâng v.`;}
  else{const x=a,y=b;edges[a]='u';edges[b]='v';a=A.par[a];b=A.par[b];text=`Cùng depth · u: ${x} → ${a}, v: ${y} → ${b}; đi từng cha.`;}
  steps.push({a,b,edges,lca:a===b?a:undefined,t:text+(a===b?` LCA = ${a}.`:'')});
 }
 if(steps.length===1)steps.push({a,b,lca:a,t:`u = v = ${a} → trả ngay LCA = ${a}.`});
 return steps;
}
function rmqTrace(u,v){
 const l=Math.min(A.first[u],A.first[v]),r=Math.max(A.first[u],A.first[v]);
 let res=l;for(let i=l+1;i<=r;i++)if(A.eDep[i]<A.eDep[res])res=i;
 return [
 {t:`first[${u}] = ${A.first[u]}, first[${v}] = ${A.first[v]} · lấy hai lần xuất hiện đầu.`},
 {range:[l,r],t:`Khoanh đoạn [${l},${r}] · tìm độ sâu nhỏ nhất để xác định tổ tiên chung.`},
 {range:[l,r],res,t:`Depth[${res}] = ${A.eDep[res]} nhỏ nhất · đọc đỉnh ở cùng cột tiếp theo.`},
 {range:[l,r],res,readNode:true,lca:A.euler[res],t:`Euler[${res}] = ${A.euler[res]} → LCA(${u},${v}) = ${A.euler[res]}.`}
 ];
}
function refreshInline(i){const d=inlineState[i];d.steps=i===4?parentTrace(d.u,d.v):i===7?binaryTrace(d.u,d.v):i===10?rmqTrace(d.u,d.v):d.model.query(d.u,d.v).slice(0,-1);}
function getInline(i){if(!inlineState[i]){inlineState[i]={u:8,v:i===4||i===7?7:10,pick:'u',model:i===19?createHLD():null};refreshInline(i);}return inlineState[i];}
function pairPicker(i,state){const d=getInline(i);return `<div class="query-picker"><p class="fine">Chọn vai, rồi bấm đỉnh trên cây</p><div class="query-picks"><button data-role="u" class="key-u ${d.pick==='u'?'picked':''}" aria-pressed="${d.pick==='u'}">Chọn u</button><button data-role="v" class="key-v ${d.pick==='v'?'picked':''}" aria-pressed="${d.pick==='v'}">Chọn v</button></div><p class="query-pair"><span class="key-u">u = ${state?state.a:d.u}${state?`<small>depth ${A.dep[state.a]}</small>`:''}</span><span class="key-v">v = ${state?state.b:d.v}${state?`<small>depth ${A.dep[state.b]}</small>`:''}</span></p></div>`;}
function inlineControls(i,n,max){
 const section=$('stage').dataset;
 if(section.demo!=='true')return `<footer class="inline-controls slide-takeaway">${section.complexity?`<span class="complexity-badge">${esc(section.complexity)}</span>`:''}<span>${esc(section.takeaway)}</span></footer>`;
 return `<footer class="inline-controls"><button data-inline="back" ${!n?'disabled':''}>Lùi bước</button><button data-inline="next" class="primary" ${n>=max?'disabled':''}>${i===9&&n===5?'Chạy phần còn lại →':'Từng bước →'}</button><button data-inline="reset">Đặt lại</button>${[4,7,10,19].includes(i)?'<button data-inline="preset">Ví dụ gốc</button>':''}<span class="inline-progress">Bước ${n} / ${max}</span><small class="inline-key-hint">Space = bước tiếp · R = đặt lại</small></footer>`;
}
function hldTransition(steps,n,m){const edges={},labels=[];if(n>0){const previous=steps[n-1],now=steps[n];for(const [key,side]of [['a','u'],['b','v']])if(previous[key]!==now[key]){for(const child of pathTo(m,previous[key],now[key]))edges[child]=side;labels.push(`${side}: ${previous[key]} → ${now[key]}`);}}return {edges,text:labels.join(', ')};}
function hldStepLine(steps,n,m){const move=hldTransition(steps,n,m);return (move.text?move.text+' · ':'')+hldLine(steps[n]);}
function hldStory(s,m,u,v){
 if(!s.range)return `<span class="hld-story"><span><strong>1 · So sánh đầu chuỗi</strong>head[${s.a}] = ${m.head[s.a]}, head[${s.b}] = ${m.head[s.b]}</span><span><strong>2 · Lấy từng đoạn</strong>Chọn head sâu hơn; hòa thì chọn u. Cùng head thì lấy đoạn cuối.</span><span><strong>3 · Ghép kết quả</strong>Lấy max các đoạn để ra max đường ${u}–${v}.</span></span>`;
 const side=s.side,done=side==='cùng chuỗi',node=side==='u'?s.a:s.b,h=m.head[node],next=m.par[h];
 const why=done?`head[${s.a}] = head[${s.b}] = ${m.head[s.a]}`:`depth(head u)=${m.dep[m.head[s.a]]}, depth(head v)=${m.dep[m.head[s.b]]} → lấy ${side}`;
 const values=s.nodes.map(x=>m.loads[x]),shown=values.length>5?values.slice(0,4).join(', ')+'…':values.join(', ');
 return `<span class="hld-story"><span><strong>${done?'Cùng chuỗi → đoạn cuối':'Chọn chuỗi cần xử lý'}</strong>${why}</span><span><strong>[${s.range}] → đỉnh ${s.nodes.length>5?s.nodes.slice(0,4).join(', ')+'…':s.nodes.join(' và ')}</strong>Giá trị ${shown} → max đoạn ${s.max}; tích lũy ${s.ans}.</span><span><strong>${done?'Đã phủ hết đường đi':`${side}: ${node} → ${next}`}</strong>${done?`Kết quả max = ${s.ans}.`:`Nhảy tới parent[head[${node}]] = parent[${h}] = ${next}.`}</span></span>`;
}
function queryView(i,n){const d=getInline(i),st=d.steps[Math.min(n,d.steps.length-1)];let html;
 if(i===4||i===7){
  const phase=st.lca?'Kết quả':i===4?'Parent Array · từng cha':st.trials||st.cells?.length>1?'2 · Xét k giảm dần':'1 · Cân bằng độ sâu';
  const rows=[...new Set([d.u,st.a,st.b])].slice(0,3);
  const why=st.lca?`Hai vị trí đã trùng hoặc hai cha cùng là ${st.lca}.`:st.trials?'Đích thử nét đứt; chỉ nhảy nếu hai tổ tiên khác nhau.':`Hiện tại: depth[${st.a}] = ${A.dep[st.a]}, depth[${st.b}] = ${A.dep[st.b]}.`;
  const lookup=i===7?`<p class="trace-lookup">${st.cells?.length?st.cells.map(([k,u])=>`up[${u}][${k}] = ${A.up[k][u]} · ${2**k} cạnh`).join('<br>'):'up[x][k]: tổ tiên cách 2^k cạnh'}</p>`:'';
  html=split(algorithmView(d.steps,n),`${i===4?'<div class="parent-definition"><strong>Parent Array = mảng cha</strong><br>parent[u]: cha trực tiếp của đỉnh u.<br>Ví dụ: parent[8] = 5; parent[5] = 2.</div>':''}${pairPicker(i)}<p class="query-phase">${phase}</p><h3>${st.lca?`LCA(${d.u},${d.v}) = ${st.lca}`:i===7?'Nhảy theo lũy thừa hai':'Cân bằng rồi cùng đi lên'}</h3><p class="query-reason">${why}</p>${i===7?lookup:fact('O(h) / truy vấn','Xấu nhất O(n); mỗi lần đi một cha.')}${i===7?demoButton('bl'):''}`,'inline-query');
 }else if(i===10){
  const w=st.lca,edges={};if(w){for(const x of pathTo(A,d.u,w))edges[x]='u';for(const x of pathTo(A,d.v,w))edges[x]='v';}
  html=topTree(A,{u:d.u,v:d.v,result:w,edges,pickable:true},`${pairPicker(i)}<h3>first[${d.u}] = ${A.first[d.u]}<br>first[${d.v}] = ${A.first[d.v]}</h3><p class="query-reason">Min trên depth, rồi đọc đỉnh ở cùng cột.</p>${st.res!==undefined?result(st.readNode?`Euler[${st.res}] = ${w}`:`Depth[${st.res}] = ${A.eDep[st.res]}`):''}${demoButton('euler')}`)+eulerArray(st);
 }else{
  const m=d.model;html=topTree(m,{scene:'B',pickable:true,u:st.a,v:st.b,edges:hldTransition(d.steps,n,m).edges,rolesOnly:n>0,heavy:true,loads:true,nodes:st.nodes||[]},`${pairPicker(i)}<h3>queryMax(${d.u},${d.v})</h3>${st.range?fact('['+st.range+']','Đỉnh '+st.nodes.join(', ')):'<p class="query-reason">Chọn phía có head sâu hơn; hòa thì lấy phía u.</p>'}${st.ans!==null?result('Max tích lũy = '+st.ans):''}<div class="query-tools"><button data-inline="update10">Giá trị 10 → 1</button>${demoButton('hld')}</div>`)+hldArray(m,st,10,true)+'<p class="sample-note">* Giá trị mẫu tại đỉnh 5, 7, 9. Đang truy vấn giá trị tại đỉnh.</p>';
 }
 return {html,status:i===19?hldStory(st,d.model,d.u,d.v):st.t};
}
for(const i of [4,7,10,19])renderers[i]=n=>queryView(i,n);
function setInlinePair(i,side,node){if(![4,7,10,19].includes(i)||!Number.isInteger(node)||node<1||node>10)return;stopSlideAuto();const d=getInline(i);d[side]=node;refreshInline(i);slides[i].max=d.steps.length-1;beats[i]=0;render();}
function resetInlinePreset(i){delete inlineState[i];const d=getInline(i);slides[i].max=d.steps.length-1;beats[i]=0;stopSlideAuto();render();}
