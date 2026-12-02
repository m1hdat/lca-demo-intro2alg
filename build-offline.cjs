// Bundle local CSS and scripts into one HTML file; no build dependencies.
const fs=require('node:fs'),path=require('node:path');
let html=fs.readFileSync('web-demo/index.html','utf8').replace(/^\uFEFF/,'').replace(' data-demo-page="true"','');
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{
  const css=fs.readFileSync(path.join('web-demo',file),'utf8').replace(/url\(([^)]+)\)/g,(match,url)=>{
    if(/^(data:|https?:)/.test(url))return match;
    const font=fs.readFileSync(path.resolve('web-demo',path.dirname(file),url));
    return `url(data:font/${path.extname(url).slice(1)};base64,${font.toString('base64')})`;
  });return `<style>${css}</style>`;
});
const scripts=[];
html=html.replace(/<script defer src="([^"]+)"><\/script>/g,(_,file)=>{scripts.push(fs.readFileSync('web-demo/'+file,'utf8'));return '';});
html=html.replace('</body>',()=>scripts.map(js=>`<script>\n${js.replace(/<\/script/gi,'<\\/script')}\n</script>`).join('\n')+'\n</body>');
fs.writeFileSync('slide-lca.html',html,'utf8');
console.log(`Built slide-lca.html (${Buffer.byteLength(html)} bytes); no external runtime assets.`);
