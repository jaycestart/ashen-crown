// 모든 파일을 play.html 하나로 묶는다(인터넷·서버 없이 더블클릭으로 실행). node build.mjs
import fs from 'fs';import path from 'path';const M={},P=path.posix;
const res=(s,from)=>s=='three'?'vendor/build/three.module.js':s.startsWith('three/addons/')?'vendor/jsm/'+s.slice(13):P.join(P.dirname(from),s);
const add=f=>{if(M[f])return;M[f]='-';M[f]=fs.readFileSync(f,'utf8').replace(/((?:from|import)\s*)(['"])(\.[^'"\n]+|three(?:\/addons\/[^'"\n]+)?)\2/g,(_,a,q,s)=>{const r=res(s,f);add(r);return`${a}${q}m/${r}${q}`})};add('src/main.js');
const mime={glb:'model/gltf-binary',jpg:'image/jpeg'},A=Object.fromEntries(fs.readdirSync('assets').filter(f=>mime[f.split('.').pop()]).map(f=>[f,`data:${mime[f.split('.').pop()]};base64,`+fs.readFileSync('assets/'+f,'base64')])),js=o=>JSON.stringify(o).replace(/<\//g,'<\\/').replace(/<!--/g,'<\\u0021--');
const boot=`<script>window.ASSETS=${js(A)};{const M=${js(M)},I={};for(const k in M)I['m/'+k]=URL.createObjectURL(new Blob([M[k]],{type:'text/javascript'}));const s=document.createElement('script');s.type='importmap';s.textContent=JSON.stringify({imports:I});document.head.append(s)}</script><script type="module">import 'm/src/main.js'</script>`;
let h=fs.readFileSync('index.html','utf8');const rep=(re,t)=>{if(!(re instanceof RegExp?re.test(h):h.includes(re)))throw Error('index.html 에 없음: '+re);h=h.replace(re,()=>t)};
rep(/<link rel="stylesheet"[^>]*>/,'<style>'+fs.readFileSync('src/style.css','utf8')+'</style>');rep(/<script type="importmap">[\s\S]*?<\/script>/,'');rep(/<script type="module"[^>]*><\/script>/,boot);
fs.writeFileSync('play.html',h);console.log('play.html',(h.length/1048576).toFixed(1)+'MB',Object.keys(M).length+'개 모듈');
