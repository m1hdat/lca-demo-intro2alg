'use strict';
const $=id=>document.getElementById(id);
const standaloneDemo=document.body?.dataset.demoPage==='true';
const A=createLCA(TREE_A),B=createHLD();
const openingModel=createLCA(OPENING_TREE);
const slideNumber=id=>SLIDE_SEQUENCE.indexOf(id);
const renumberReferences=text=>text.replace(/Slide\s+0?(\d{1,2})(?!\d)/gi,(match,id)=>`Slide ${String(slideNumber(Number(id))).padStart(2,'0')}`);
const lastSlide=SLIDE_SEQUENCE.at(-1);
const adjacentSlide=delta=>SLIDE_SEQUENCE[Math.max(0,Math.min(SLIDE_SEQUENCE.length-1,slideNumber(current)+delta))];
const slides=SLIDE_CONTENT.map((s,i)=>({...s,max:MAX_BEATS[i],render:renderers[i]}));
let current=0,beats=Array(slides.length).fill(0),demoState=null,autoTimer=null,slideTimer=null,lastRendered=-1,bracketPair=[8,13];
function sectionName(id){
 if(id===0)return 'LCA · Nhóm 4';
 if([1,2,3].includes(id))return 'LCA · Đặt vấn đề';
 if([25,4].includes(id))return 'LCA · Parent Array';
 if([5,6,31,26,7,8].includes(id))return 'LCA · Binary Lifting';
 if([9,10,29,27].includes(id))return 'LCA · Euler Tour + RMQ';
 if(id===28)return 'LCA · So sánh thuật toán';
 if(id===32)return 'LCA · Ứng dụng thực tế';
 if(id===30)return 'LCA · Tài liệu tham khảo';
 if(id===12||id===13)return 'LCA · Truy vấn đường đi';
 if(id>=14&&id<=21)return 'LCA · HLD + Segment Tree';
 return id===22?'LCA · Benchmark':id===23?'LCA · Lựa chọn thuật toán':'LCA · Câu hỏi & trao đổi';
}
function scale(){const value=Math.min(innerWidth/1920,innerHeight/1080);document.documentElement.style.setProperty('--scale',value);document.documentElement.style.setProperty('--demo-scale',value);}
function updateHash(){history.replaceState(null,'',`#slide=${current}&step=${beats[current]}`);}
function stopSlideAuto(){if(slideTimer)clearInterval(slideTimer);slideTimer=null;}
function stopAuto(){if(autoTimer)clearInterval(autoTimer);autoTimer=null;}
function render(){const before=LcaMotion.capture($('stage')),fresh=lastRendered!==current;lastRendered=current;if([4,7,10,19].includes(current))slides[current].max=getInline(current).steps.length-1;const s=slides[current],n=Math.min(beats[current],s.max);beats[current]=n;if(current===22)benchmarkSelection.shape=['chain','balanced','random'][n];const view=s.render(n);view.html=renumberReferences(view.html);view.status=renumberReferences(view.status);const query=[4,7,10,19].includes(current)?getInline(current):null,label=query?`${current===19?'Cây B':'Cây A'} · ${current===19?'queryMax':'LCA'}(${query.u},${query.v})`:s.label;
 $('stage').dataset.slide=String(current);$('stage').dataset.section=(current<=11||current>=25)?'lca':'applications';$('stage').setAttribute('aria-label',current?`Slide ${slideNumber(current)}: ${s.title}`:'Bìa Lowest Common Ancestor');
 $('stage').dataset.demo=String(s.demo);$('stage').dataset.takeaway=s.takeaway;$('stage').dataset.complexity=s.complexity;
 $('sectionBreadcrumb').textContent=sectionName(current);
 $('deckFrame').dataset.thankYou=String(current===lastSlide);
 $('dock').inert=current!==lastSlide;
 $('stage').innerHTML=current?`<header class="slide-header">${label?`<p class="eyebrow">${label}</p>`:''}<h2>${s.title}</h2></header><div class="slide-body">${view.html}</div>${status(view.status)}${inlineControls(current,n,s.max)}<div class="page">${String(slideNumber(current)).padStart(2,'0')} / ${SLIDE_SEQUENCE.length-1}</div>`:view.html.replace(/<p class="cover-footer">[\s\S]*?<\/p>/,'')+inlineControls(current,n,s.max);
 $('progress').textContent=s.max?`Nhịp ${n} / ${s.max}`:current?'':'Bìa';
 $('prev').disabled=current===0&&n===0;$('next').disabled=current===lastSlide;
 $('next').textContent='→';$('next').title=n<s.max?'Từng bước (→)':'Slide sau (→)';$('prev').title='Lùi bước hoặc slide (←)';
 $('prev').setAttribute('aria-label','Lùi một bước hoặc slide');$('next').setAttribute('aria-label','Tiến một bước hoặc slide');
 $('run').disabled=!s.max;$('run').textContent=slideTimer?'Dừng':'Chạy ví dụ';$('reset').disabled=!s.max;
 $('notesTitle').textContent=`${current?'Slide '+slideNumber(current):'Bìa'} · ${s.time?s.time+' giây':'Mở đầu'}`;
 $('notesBody').innerHTML=s.notes.map(t=>`<p>${esc(renumberReferences(t)).replace(/\[CLICK ([^\]]+)\]/g,'<strong>[CLICK $1]</strong>')}</p>`).join('');
 LcaMotion.play($('stage'),query?.steps[n]?.swapped?new Map():before,fresh,{fastEuler:current===9&&n>5});updateHash();
}
function navigate(delta){if(current===9&&delta>0&&slideTimer)return;stopSlideAuto();if(demoState||$('toc').open)return;if(current===9&&delta>0&&beats[9]===5){startSlideAuto();return;}const s=slides[current];if(delta>0){if(beats[current]<s.max)beats[current]++;else if(current!==lastSlide)current=adjacentSlide(1);}else if(beats[current])beats[current]--;else if(current){current=adjacentSlide(-1);beats[current]=slides[current].max;}render();}
function gotoSlide(i){stopSlideAuto();current=Math.max(0,Math.min(slides.length-1,i));if(!SLIDE_SEQUENCE.includes(current))current=28;render();}
function advanceInline(){if(!slides[current].demo||beats[current]>=slides[current].max)return;if(current===9){navigate(1);return;}stopSlideAuto();beats[current]++;render();}
function resetInline(){stopSlideAuto();beats[current]=0;render();}
function startSlideAuto(){stopSlideAuto();if(!slides[current].max)return;if(beats[current]===slides[current].max)beats[current]=0;slideTimer=setInterval(()=>{if(beats[current]<slides[current].max)beats[current]++;if(beats[current]===slides[current].max)stopSlideAuto();render();},current===9?350:1250);render();}
function options(selected,count=demoState?.mode==='hld'?10:15){return Array.from({length:count},(_,i)=>`<option value="${i+1}" ${selected===i+1?'selected':''}>${i+1}</option>`).join('');}
function legacyBinaryTrace(u,v){
 if(u===8&&v===7)return blPreset();
 let a=u,b=v;const steps=[],push=(t,extra={})=>steps.push({a,b,t,...extra});
 push(`depth[${u}] = ${A.dep[u]}, depth[${v}] = ${A.dep[v]} → cân bằng độ sâu trước.`);
 const diff=Math.abs(A.dep[a]-A.dep[b]);
 for(let k=A.K-1;k>=0;k--)if(diff&(1<<k)){
  const side=A.dep[a]>A.dep[b]?'u':'v',from=side==='u'?a:b,to=A.up[k][from],edges={};
  for(const child of pathTo(A,from,to))edges[child]=side;
  if(side==='u')a=to;else b=to;
  push(`${side}: ${from} → ${to} · nhảy ${2**k} cạnh vì ${side} sâu hơn.`,{edges,cells:[[k,from]]});
 }
 if(a===b){push(`u = v = ${a} → trả ngay LCA(${u},${v}) = ${a}.`,{lca:a});return steps;}
 for(let k=Math.floor(Math.log2(Math.max(1,A.dep[a])));k>=0;k--){
  const x=A.up[k][a],y=A.up[k][b],cells=[[k,a],[k,b]];
  if(x===y)push(`k = ${k} · thử ${a} → ${x}, ${b} → ${y}; cùng đích nên giữ nguyên.`,{cells,trials:[x]});
  else{push(`k = ${k} · đích thử ${x} và ${y} khác nhau → chấp nhận nhảy, u/v chưa đổi.`,{cells,trials:[x,y]});const edges={};for(const child of pathTo(A,a,x))edges[child]='u';for(const child of pathTo(A,b,y))edges[child]='v';const oldA=a,oldB=b;a=x;b=y;push(`u: ${oldA} → ${a}, v: ${oldB} → ${b} · hai đích khác nhau, vẫn ở dưới LCA.`,{cells,edges});}
 }
 const w=A.par[a];push(`Cha chung ${w} → LCA(${u},${v}) = ${w}; hai đỉnh nằm ngay dưới LCA.`,{lca:w,cells:[[0,a],[0,b]],edges:{[a]:'u',[b]:'v'}});return steps;
}
function eulerDemoSteps(u,v){const steps=[{count:0,t:`Sẵn sàng DFS Cây A và RMQ cho (${u},${v}).`}];A.euler.forEach((node,i)=>{const prev=A.euler[i-1],down=i&&A.dep[node]>A.dep[prev];steps.push({count:i+1,cursor:node,edges:i?(down?{[node]:{color:'u',up:false}}:{[prev]:'u'}):{},t:i===0?'Vào gốc 1 → ghi Euler[0] = 1, Depth[0] = 0.':down?`Đi xuống ${prev} → ${node} · ghi Euler[${i}] = ${node}, depth = ${A.dep[node]}.`:`Quay lui về ${node} → ghi lại ${node} tại index ${i}.`});});return steps.concat(A.algo3(u,v).map(s=>({...s,count:A.euler.length,readNode:s.lca!==undefined})));}
function setDemoSteps(){const d=demoState;d.steps=d.mode==='bl'?binaryTrace(d.u,d.v):d.mode==='euler'?eulerDemoSteps(d.u,d.v):d.model.query(d.u,d.v);d.index=0;d.suppressMotion=true;}
function openDemo(mode,opener){stopSlideAuto();stopAuto();$('notes').hidden=true;demoState={mode,u:8,v:mode==='bl'?7:mode==='euler'?11:10,model:createHLD(),index:0,pickSide:'u',editNode:10,detailsOpen:false,returnSlide:current,returnBeat:beats[current],openerId:opener?.id||'openDemo'};setDemoSteps();renderDemo();$('demo').showModal();$('dNext').focus();}
function closeDemo(){if(!demoState)return;stopAuto();const d=demoState;if(standaloneDemo){location.href='../slide-lca.html#slide='+d.returnSlide+'&step='+d.returnBeat;return;}demoState=null;$('demo').close();current=d.returnSlide;beats[current]=d.returnBeat;render();$(d.openerId)?.focus();}
function demoMove(delta){stopAuto();demoState.index=Math.max(0,Math.min(demoState.steps.length-1,demoState.index+delta));renderDemo();}
function setDemoPair(side,node){if(!demoState||node<1||node>(demoState.mode==='hld'?10:15))return;stopAuto();demoState[side]=node;setDemoSteps();renderDemo();}
function applyDemoLoad(node,value){if(!demoState||!Number.isInteger(node)||node<1||node>10||!Number.isFinite(value)||Math.abs(value)>1e9)return false;stopAuto();demoState.model.update(node,value);demoState.editNode=node;setDemoSteps();renderDemo();return true;}
function traceTable(d){return table(['Bước','(u,v)','Đoạn pos','Đỉnh','Max đoạn','Tích lũy'],d.steps.filter(s=>s.range).map((s,i)=>[i+1,`(${s.a},${s.b})`,`[${s.range}]`,s.nodes.join(', '),s.max,s.ans]),'trace-table');}
function renderDemo(){const d=demoState,s=d.steps[d.index],before=LcaMotion.capture($('demoStage')),name={bl:'Binary Lifting',euler:'Euler / RMQ',hld:'HLD + Segment Tree'}[d.mode];let visual='';
 if(d.mode==='bl')visual=split(algorithmView(d.steps,d.index),`${upTable(s,[...new Set([d.u,d.v,s.a,s.b])].slice(0,4),4)}<p class="fine">① Cân bằng depth · ② Thử k giảm dần</p>${s.lca?result('LCA = '+s.lca):''}`,'lifting-layout');
 if(d.mode==='euler')visual=topTree(A,{pickable:true,u:d.u,v:d.v,cursor:s.cursor,result:s.lca,edges:s.edges},`<h3>first[${d.u}] = ${A.first[d.u]}<br>first[${d.v}] = ${A.first[d.v]}</h3>${s.res!==undefined?result(`Depth[${s.res}] = ${A.eDep[s.res]}${s.lca?'<br>Euler['+s.res+'] = '+s.lca:''}`):'<p>Chạy DFS đầy đủ hoặc chuyển đến phần RMQ.</p>'}<button id="dRmq" class="text-button">Chuyển đến RMQ</button>`)+eulerArray(s,s.count);
 if(d.mode==='hld')visual=topTree(d.model,{scene:'B',pickable:true,edges:hldTransition(d.steps,d.index,d.model).edges,u:s.a,v:s.b,rolesOnly:d.index>0,heavy:true,loads:true,nodes:s.nodes||[]},`<h3>head[${d.u}] = ${d.model.head[d.u]}<br>head[${d.v}] = ${d.model.head[d.v]}</h3>${s.range?fact('['+s.range+']','Đỉnh '+s.nodes.join(', ')):fact(d.index===d.steps.length-1?'Hoàn tất':'Sẵn sàng',d.index===d.steps.length-1?'Các đoạn phủ đúng đường đi.':'Lấy phía có head sâu hơn.')}<p class="result">${s.ans===null?'Max tích lũy: −∞':d.index===d.steps.length-1?'Max giá trị đỉnh = '+s.ans:'Max tích lũy = '+s.ans}</p>`)+hldArray(d.model,s,10,true)+`<p class="sample-note">* Giá trị mẫu tại đỉnh 5, 7, 9.</p>`;
 const text=d.index===0?`Sẵn sàng · u = ${d.u}, v = ${d.v} · ${s.t}`:d.mode==='hld'?hldStepLine(d.steps,d.index,d.model):s.t;
 const quick=d.mode==='hld'?'<button id="dOne" class="quick-update">10 \u2192 1</button>':'';
 $('demoStage').innerHTML=`<header class="demo-header"><select id="dMode" aria-label="Thuật toán"><option value="bl" ${d.mode==='bl'?'selected':''}>Binary Lifting</option><option value="euler" ${d.mode==='euler'?'selected':''}>Euler / RMQ</option><option value="hld" ${d.mode==='hld'?'selected':''}>HLD + Segment Tree</option></select><span class="tree-name">Cây ${d.mode==='hld'?'B':'A'}</span><label>u <select id="dU">${options(d.u)}</select></label><label>v <select id="dV">${options(d.v)}</select></label><button id="dClose">Về slide ${String(slideNumber(d.returnSlide)).padStart(2,'0')}</button></header><h2 id="demoTitle" class="sr-only">${name}</h2><div class="demo-selection"><span>Click node để chọn</span><button id="pickU" class="${d.pickSide==='u'?'selected-pick':''}">u</button><button id="pickV" class="${d.pickSide==='v'?'selected-pick':''}">v</button>${legend}${quick}</div><div class="demo-visual">${visual}</div><div class="demo-status" data-motion="demo-status" role="status">${d.mode==='hld'?hldStory(s,d.model,d.u,d.v):esc(text)}</div><footer class="demo-footer"><button id="dPrev" ${d.index===0?'disabled':''}>Lùi</button><button id="dNext" class="primary" ${d.index===d.steps.length-1?'disabled':''}>Từng bước</button><button id="dAuto">${autoTimer?'Dừng':'Chạy ví dụ'}</button><button id="dReset">Đặt lại</button><span>Nhịp ${d.index} / ${d.steps.length-1}</span></footer>${d.mode==='hld'?`<details id="dDetails" ${d.detailsOpen?'open':''}><summary>Chỉnh giá trị / trace đầy đủ</summary><div class="edit-row"><label>Đỉnh <select id="dNode">${options(d.editNode,10)}</select></label><label>Giá trị mới <input id="dValue" type="number" value="${d.model.loads[d.editNode]}" aria-label="Giá trị mới"></label><button id="dUpdate">Áp dụng</button></div>${traceTable(d)}</details>`:''}`;
 $('dU').onchange=e=>setDemoPair('u',Number(e.target.value));$('dV').onchange=e=>setDemoPair('v',Number(e.target.value));
 $('pickU').onclick=()=>{d.pickSide='u';renderDemo();};$('pickV').onclick=()=>{d.pickSide='v';renderDemo();};
 $('dPrev').onclick=()=>demoMove(-1);$('dNext').onclick=()=>demoMove(1);$('dClose').onclick=closeDemo;
 $('dReset').onclick=()=>{stopAuto();d.u=8;d.v=d.mode==='bl'?7:d.mode==='euler'?11:10;d.model=createHLD();d.editNode=10;d.pickSide='u';setDemoSteps();renderDemo();};
 $('dMode').onchange=e=>{stopAuto();d.mode=e.target.value;d.u=8;d.v=d.mode==='bl'?7:d.mode==='euler'?11:10;d.model=createHLD();d.editNode=10;d.detailsOpen=false;setDemoSteps();renderDemo();};
 $('dAuto').onclick=()=>{if(autoTimer){stopAuto();renderDemo();return;}if(d.index===d.steps.length-1)d.index=0;autoTimer=setInterval(()=>{if(d.index<d.steps.length-1)d.index++;if(d.index===d.steps.length-1)stopAuto();renderDemo();},1250);renderDemo();};
 if(d.mode==='euler')$('dRmq').onclick=()=>{stopAuto();d.index=A.euler.length+1;renderDemo();};
 if(d.mode==='hld'){
 $('dDetails').ontoggle=e=>{d.detailsOpen=e.target.open;};
 $('dNode').onchange=e=>{d.editNode=Number(e.target.value);$('dValue').value=d.model.loads[d.editNode];};
 $('dUpdate').onclick=()=>{const input=$('dValue');if(!input.value.trim()||!applyDemoLoad(Number($('dNode').value),Number(input.value))){input.setCustomValidity('Nhập giá trị hữu hạn từ −10⁹ đến 10⁹.');input.reportValidity();}};
 $('dOne').onclick=()=>applyDemoLoad(10,1);
 }
 if(!d.suppressMotion)LcaMotion.play($('demoStage'),before);d.suppressMotion=false;
}
$('prev').onclick=()=>navigate(-1);$('next').onclick=()=>navigate(1);$('run').onclick=()=>{if(slideTimer){stopSlideAuto();render();}else startSlideAuto();};$('reset').onclick=resetInline;
$('stage').onclick=e=>{const b=e.target.closest('button');
 if(b?.dataset.pair){const d=getInline(current);[d.u,d.v]=b.dataset.pair.split(',').map(Number);refreshInline(current);beats[current]=0;stopSlideAuto();render();return;}
 if(b?.dataset.demo){openDemo(b.dataset.demo,b);return;}
 if(b?.dataset.role){getInline(current).pick=b.dataset.role;render();return;}
 if(b?.dataset.inline){const action=b.dataset.inline;if(action==='next')advanceInline();else if(action==='back'){beats[current]=Math.max(0,beats[current]-1);stopSlideAuto();render();}else if(action==='reset')resetInline();else if(action==='preset')resetInlinePreset(current);else if(action==='update10'){const d=getInline(19);d.model.update(10,1);refreshInline(19);beats[19]=0;stopSlideAuto();render();}return;}
 const node=e.target.closest('[data-pick]');if(node&&[4,7,10,19].includes(current))setInlinePair(current,getInline(current).pick,Number(node.dataset.pick));
};
// Capture before a control re-renders and detaches its original event target.
const mouseControlSelector='button,a,input,select,textarea,label,summary,details,[data-pick],[role="button"],[role="link"],[contenteditable]:not([contenteditable="false"]),#dock,#notes,dialog';
function navigateByMouse(e,delta){
 if(e.defaultPrevented||demoState||$('toc').open||e.target.closest(mouseControlSelector)||e.target.isContentEditable)return;
 navigate(delta);
}
$('viewport').addEventListener('click',e=>{if(e.button===0)navigateByMouse(e,1);},true);
$('viewport').addEventListener('contextmenu',e=>{
 const prevented=e.defaultPrevented;
 // Use contextmenu only for the right button: auxclick would double the action.
 if(e.button===2&&!prevented)navigateByMouse(e,-1);
 e.preventDefault();
});
$('stage').addEventListener('change',e=>{if(e.target.id==='benchN'){benchmarkSelection.n=Number(e.target.value);render();}if(e.target.id==='benchShape'){benchmarkSelection.shape=e.target.value;beats[22]=['chain','balanced','random'].indexOf(e.target.value);stopSlideAuto();render();}});
$('stage').addEventListener('keydown',e=>{const node=e.target.closest?.('[data-pick]');if(node&&[4,7,10,19].includes(current)&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();setInlinePair(current,getInline(current).pick,Number(node.dataset.pick));$('stage').querySelector?.('[data-pick="'+node.dataset.pick+'"]')?.focus();}});
$('demoStage').onclick=e=>{const node=e.target.closest('[data-pick]');if(node&&demoState){const side=demoState.pickSide;setDemoPair(side,Number(node.dataset.pick));demoState.pickSide=side==='u'?'v':'u';renderDemo();}};
$('demoStage').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.pick){e.preventDefault();e.stopPropagation();setDemoPair(demoState.pickSide,Number(e.target.dataset.pick));}});
$('tocList').innerHTML=SLIDE_SEQUENCE.map(i=>{const s=slides[i];return `<button data-go="${i}"><b>${i?String(slideNumber(i)).padStart(2,'0'):'Bìa'}</b>${s.title}</button>`;}).join('');
$('tocList').onclick=e=>{const b=e.target.closest('[data-go]');if(b){$('toc').close();gotoSlide(Number(b.dataset.go));$('tocBtn').focus();}};
$('tocBtn').onclick=()=>{stopSlideAuto();$('toc').showModal();};$('closeToc').onclick=()=>{$('toc').close();};
$('notesBtn').onclick=()=>{$('notes').hidden=!$('notes').hidden;};$('closeNotes').onclick=()=>{$('notes').hidden=true;};
async function toggleFull(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('fullBtn').textContent='Dùng F11';}}
$('fullBtn').onclick=toggleFull;
$('demo').addEventListener('cancel',e=>{e.preventDefault();closeDemo();});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.target.isContentEditable)return;if(e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))return;if(demoState){if(e.key.toLowerCase()==='r'){$('dReset').click();return;}if(['ArrowRight','ArrowLeft',' '].includes(e.key)){e.preventDefault();demoMove(e.key==='ArrowLeft'?-1:1);}return;}if($('toc').open)return;const key=e.key.toLowerCase();if(key==='pagedown'){e.preventDefault();gotoSlide(adjacentSlide(1));return;}if(key==='pageup'){e.preventDefault();gotoSlide(adjacentSlide(-1));return;}if(key==='arrowright'||key===' '){e.preventDefault();navigate(1);}if(key==='arrowleft'){e.preventDefault();navigate(-1);}if(key==='m')$('tocBtn').click();if(key==='n')$('notesBtn').click();if(key==='f')toggleFull();if(key==='r'&&slides[current].demo)resetInline();if(key==='home'){stopSlideAuto();current=0;beats[0]=0;render();}if(key==='end'){stopSlideAuto();current=lastSlide;render();}});
window.addEventListener('resize',scale);document.addEventListener('fullscreenchange',scale);
function readSlideHash(){
 const params=new URLSearchParams(location.hash.slice(1)),requested=Number(params.get('slide'));
 if(!Number.isInteger(requested)||requested<0||requested>=slides.length)return;
 current=SLIDE_SEQUENCE.includes(requested)?requested:28;
 if(V2_QUERY_IDS.includes(current))slides[current].max=getInline(current).steps.length-1;
 beats[current]=Math.max(0,Math.min(slides[current].max,Number(params.get('step'))||0));
}
readSlideHash();
window.addEventListener('hashchange',()=>{stopSlideAuto();readSlideHash();render();});
scale();render();
if(standaloneDemo){const requestedMode=new URLSearchParams(location.search||'').get('demo'),mode=['bl','euler','hld'].includes(requestedMode)?requestedMode:'bl';gotoSlide({bl:7,euler:10,hld:19}[mode]);openDemo(mode);}
