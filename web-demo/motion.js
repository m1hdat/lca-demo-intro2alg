/* Semantic animation: labels move; nodes and numbers remain fixed. */
const LcaMotion=(()=>{
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function items(root){if(!root?.querySelectorAll)return [];const counts=new Map();return [...root.querySelectorAll('[data-motion]')].map(el=>{const id=el.getAttribute('data-motion'),n=counts.get(id)||0;counts.set(id,n+1);return [id+':'+n,el];});}
 function capture(root){return new Map(items(root).map(([id,e])=>[id,{cls:e.getAttribute('class')||'',text:e.textContent,transform:e.getAttribute('transform'),node:Number(e.getAttribute('data-node')),scene:e.getAttribute('data-scene'),hidden:e.classList.contains('not-yet')}]));}
 function moveFrames(old,el){const model=el.getAttribute('data-scene')==='B'?B:A,p=el.getAttribute('data-scene')==='B'?coordsB:coordsA;const u=old.node,v=Number(el.getAttribute('data-node'));if(!p[u]||!p[v])return [];const w=model.algo1(u,v).at(-1).lca,route=[u];let a=u;while(a!==w){a=model.par[a];route.push(a);}const down=[];a=v;while(a!==w){down.push(a);a=model.par[a];}route.push(...down.reverse());return route.map(n=>({transform:`translate(${p[n][0]}px,${p[n][1]}px)`}));}
 function play(root,before=new Map(),fresh=false){if(reduced())return;for(const[id,e]of items(root)){if(typeof e.animate!=='function')continue;const old=before.get(id),cls=e.getAttribute('class')||'';if(cls.includes('not-yet'))continue;
 if(!fresh&&e.hasAttribute('data-node')&&old?.node&&old.node!==Number(e.getAttribute('data-node'))){const frames=moveFrames(old,e);if(frames.length>1)e.animate(frames,{duration:560,easing:'ease-in-out'});continue;}
 if(old&&old.cls===cls&&old.text===e.textContent)continue;
 if(/active-edge|heavy-edge/.test(cls)&&typeof e.getTotalLength==='function'){const l=e.getTotalLength();e.animate([{strokeDasharray:`${l} ${l}`,strokeDashoffset:l},{strokeDasharray:`${l} ${l}`,strokeDashoffset:0}],{duration:560,easing:'ease-out'});}
 else if(/cell|status|result|active-code/.test(cls)||old?.hidden)e.animate([{opacity:0},{opacity:1}],{duration:180,delay:old?.hidden?540:0,fill:'backwards'});
 }if(fresh)for(const el of root?.querySelectorAll?.('h1,h2')||[])el.animate?.([{opacity:.3},{opacity:1}],{duration:250});}
 return {capture,play,moveFrames};
})();
