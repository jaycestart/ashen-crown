// 시작점: 화질 조절, 입력, 그리기 순서
import * as THREE from 'three';
import {loadChars,Actor,model,weapon} from './chars.js';
import {Field,sky,skyCrown,regAt,SUN,G,archMat} from './world.js';
import {Post} from './post.js';
import {Cine,INTRO} from './story.js';
import {DMAT} from './dungeon.js';
import {Game} from './game.js';
import {UI} from './ui.js';
import {start as sound,suspend,vol} from './audio.js';
import * as P from './rpg.js';
import {REG} from './realm.js';
import {account} from './account.js';
import {Coop} from './coop.js';
import {T,touch} from './touch.js';
const $=q=>document.querySelector(q),wait=()=>new Promise(r=>setTimeout(r)),say=(t,k)=>{$('#ld').textContent=t;$('#lb').style.width=k+'%'};
const hash=new URLSearchParams(location.search);
// 화질: 픽셀 수 상한(백만), 풀 포기, 진짜 나무 거리, 그림자 크기
const QL=[{px:.6,gn:55,gr:15,near:15,sh:768},{px:.9,gn:110,gr:22,near:26,sh:1024},{px:1.45,gn:210,gr:30,near:36,sh:1536},{px:2.6,gn:330,gr:38,near:52,sh:2048}];
const PH=T.phone,S={q:0,fps:false,full:true,fs(){const d=document.documentElement;if(S.full&&T.phone&&!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},apply(){localStorage.setItem('ashen-crown-set',JSON.stringify({q:S.q,fps:S.fps,full:S.full,m:vol.m,s:vol.s}));quality()}};try{const o=JSON.parse(localStorage.getItem('ashen-crown-set'));if(o){S.q=o.q;S.fps=o.fps;S.full=o.full!==false;vol.m=o.m;vol.s=o.s}}catch(e){}
const r=new THREE.WebGLRenderer({canvas:$('#cv'),antialias:T.phone,powerPreference:'high-performance',stencil:false});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.18;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;r.info.autoReset=false;const post=T.phone?null:new Post(r);if(T.phone)DMAT.std=false;
const cam=new THREE.PerspectiveCamera(56,1,.12,640),sF=new THREE.Scene(),sD=new THREE.Scene();
let auto=PH?1:2,scale=1,W=1,H=1,dirty=true,field,g,ui,lvl=2;
function quality(){lvl=S.q?S.q%4:auto;const q=QL[lvl];if(field){field.q.nearR=q.near;field.q.gn=q.gn;field.q.gr=q.gr;field.lx=1e9}for(const l of lights)if(l.shadow.mapSize.x!=q.sh){l.shadow.mapSize.set(q.sh,q.sh);l.shadow.map?.dispose();l.shadow.map=null}dirty=true;$('#fps').hidden=!S.fps}
// 해상도는 그리기 바로 직전에만 바꾼다(그린 뒤 바꾸면 빈 화면이 깜빡인다)
function size(){dirty=false;W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,Math.sqrt(QL[lvl].px*1e6/(W*H)))*scale;r.setPixelRatio(d);r.setSize(W,H,false);post?.size(W*d,H*d,[0,2,2,4][lvl]);cam.aspect=W/H;cam.fov=W<H?72:56;cam.updateProjectionMatrix();g?.fx.a.u.hh&&(g.fx.a.u.hh.value=g.fx.s.u.hh.value=H*d/(2*Math.tan(cam.fov*Math.PI/360)))}
addEventListener('resize',()=>dirty=true);
const lights=[];function sun(sc,c,i,sz){const d=new THREE.DirectionalLight(c,i);d.castShadow=true;d.shadow.mapSize.set(1536,1536);const k=d.shadow.camera;k.left=k.bottom=-sz;k.right=k.top=sz;k.near=1;k.far=190;d.shadow.bias=-.0005;d.shadow.normalBias=.045;d.userData.sz=sz;sc.add(d,d.target);lights.push(d);return d}
const Lf=sun(sF,0xffc78c,5.4,34),Ld=sun(sD,0xb4c4e4,1.5,20),dv=new THREE.Vector3(-.35,.9,.28).normalize();
const PF=[0,1].map(()=>{const l=new THREE.PointLight(0xff9040,0,17,1.7);sF.add(l);return l}),PD=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xff9040,0,19,1.55);sD.add(l);return l}),hemi=new THREE.HemisphereLight(0x8090a8,0x40342a,2.3);sD.add(hemi);sF.add(new THREE.HemisphereLight(0xa9bcd8,0x6a5a42,1.4));sF.fog=new THREE.FogExp2(new THREE.Color(.21,.21,.2),.0040);sD.fog=new THREE.FogExp2(0x0b0e13,.019);sD.background=new THREE.Color(0x0b0e13);
sD.userData.set=d=>{sD.fog.color.set(d.fog);sD.background.set(d.fog);hemi.color.set(d.amb)};
// 그림자 무늬가 떨리지 않게 칸에 맞춰 옮긴다
const tmp=new THREE.Vector3,qi=new THREE.Quaternion,qj=new THREE.Quaternion;function follow(l,dir,p,ahead){const sz=l.userData.sz,st=sz*2/l.shadow.mapSize.x;tmp.copy(p).add(ahead);qi.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);qj.copy(qi).invert();tmp.applyQuaternion(qj);tmp.x=Math.round(tmp.x/st)*st;tmp.y=Math.round(tmp.y/st)*st;tmp.applyQuaternion(qi);l.target.position.copy(tmp);l.position.copy(tmp).addScaledVector(dir,90)}
// 불빛은 개수를 고정하고 가까운 불로 옮겨 다닌다
const own1=new THREE.PointLight(0xffc890,13,15,1.5);sD.add(own1);function lamps(L,fires,dt){const T=(fires||[]).slice(0,L.length);for(const l of L){if(l.userData.f&&!T.includes(l.userData.f)){l.userData.k=(l.userData.k||0)-dt*4;if(l.userData.k<=0)l.userData.f=null}else if(l.userData.f)l.userData.k=Math.min(1,(l.userData.k||0)+dt*3)}for(const f of T)if(!L.some(l=>l.userData.f==f)){const l=L.find(l=>!l.userData.f);if(l){l.userData.f=f;l.userData.k=0}}const t=G.time.value;for(const l of L){const f=l.userData.f;if(!f){l.intensity=0;continue}l.position.set(f.p.x,f.p.y+.55*f.s,f.p.z);l.color.set(f.c||0xff8a35);l.intensity=(f.kind=='torch'?95:42*f.s)*l.userData.k*(.88+.1*Math.sin(t*11+f.p.x)+.06*Math.sin(t*23+f.p.z))}}
const K={};const MAP={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowLeft:'camL',ArrowRight:'camR',ArrowUp:'camU',ArrowDown:'camD',ShiftLeft:'roll',ShiftRight:'roll',KeyK:'roll'},PR={KeyF:'atk',KeyJ:'atk',ShiftLeft:'roll',ShiftRight:'roll',KeyK:'roll',Space:'jump',KeyQ:'s0',KeyE:'s1',KeyR:'s2',KeyZ:'s3',KeyX:'s4',KeyC:'s5',KeyV:'fury',Digit1:'pot',Digit2:'mpot',Tab:'tab',Enter:'act'};
addEventListener('keydown',e=>{if(e.ctrlKey&&!/Key[WASD]/.test(e.code)||e.metaKey||/^F\d+$/.test(e.key))return;if(!booted)return;e.preventDefault();sound();const c=e.code;if(cine?.on){if(!e.repeat)cine.key(c);return}if(ui.scr){if(!e.repeat||/KeyW|KeyS|Arrow/.test(c))ui.key(c);for(const k in K)K[k]=false;return}if(MAP[c])K[MAP[c]]=true;if(e.repeat&&c!='KeyF'&&c!='KeyJ')return;if(PR[c])return g.press(PR[c]);if(g.state!='play'||g.p.st=='dead')return;if(c=='Escape')ui.pause(0);else if(c=='KeyI')ui.pause(0);else if(c=='KeyT'){if(!g.s.sp&&ui.picks())ui.perk();else ui.pause(1)}else if(c=='KeyM')ui.pause(3)});
addEventListener('keyup',e=>{if(MAP[e.code])K[MAP[e.code]]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false;if(g?.state=='play'&&!ui.scr&&!cine?.on&&g.p.st!='dead'&&!window.AC.hold)ui.pause(0)});document.addEventListener('visibilitychange',()=>suspend(document.hidden));
const tch=touch({K,ui:()=>ui,game:()=>g,sound,ready:()=>booted,onMode(){if(ui?.scr)ui.draw();if(ui)ui.c['#act']=ui.c['#sp']=null}});let full1=false;addEventListener('click',()=>{if(T.on&&!full1&&ui?.scr?.cls=='title'){full1=true;S.fs()}},true);document.addEventListener('visibilitychange',()=>{if(document.hidden&&T.on&&g?.state=='play'&&!ui.scr&&!cine?.on&&!g.net&&g.p.st!='dead'&&!window.AC.hold)ui.pause(0)});
let cine;let booted=false,last=0,acc=0,n=0,fr=0;const ahead=new THREE.Vector3;
let party;function title(){cine.on=cine.on&&(cine.on.end=null,cine.stop(),null);g.state='title';party?.leave();g.net=null;g.clearFoes();if(g.dun){for(const c of g.dun.chests)c.g.removeFromParent();g.dun.dispose();g.dun=null;g.level=field;if(g.p)g.move(sF)}ui.title(async(s,done)=>{if(!all){ui.close();$('#load').hidden=false;while(!all)await new Promise(r=>setTimeout(r,60));$('#load').hidden=true}ui.close();ui.fade(()=>{s||=P.load()||P.fresh();g.begin(s);ui.level(g);if(s.time<3){const hi=()=>ui.banner('여명 마을','노란 ◆ 표시를 따라가세요');!g.net&&!party.link?cine.play(INTRO,()=>setTimeout(hi,400)):setTimeout(hi,700)}done?done():party.link&&party.host&&party.live()})})}
// 계정: 제목 화면 칸, 기록이 바뀌면 제목으로, 주기적인 저장
const home=()=>{if(!ui.scr?.home)return;const k=h=>h=='계정'?'로그인':h,was=k(ui.scr.at);ui.title(ui.start);ui.scr.i=Math.max(0,ui.rows().findIndex(r=>k(r.h)==was));ui.draw()},Acc={user:null,msg:'',open(){Acc.msg='연결하는 중…';home();link().then(PV=>{Acc.msg='';home();PV.open()},()=>{Acc.msg='인터넷 연결을 확인하세요';home()})}};
const link=()=>account({swap(){if(!g)return;for(const k in K)K[k]=false;const was=g.state=='play';if(was){ui.close();title()}else if(ui.scr?.cls=='title')ui.title(ui.start);if(was)window.PV.toast('기록이 바뀌어 처음 화면으로 돌아왔어요')},change(u){Acc.user=u;home()}});
const keep=()=>{if(g?.state=='play'&&g.s)P.save(g.s)};setInterval(()=>{if(!window.AC.hold&&!window.PV?.isOpen)keep()},15000);document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});addEventListener('pagehide',keep);
function step(dt){if(window.PV?.isOpen&&g.state=='play'){for(const k in K)K[k]=false;if(!g.net)return}if(cine?.on&&g.state=='play'){G.time.value+=dt;cine.step(dt);if(!g.dun){field.update(dt,cam.position);g.reg=regAt(cam.position.x,cam.position.z);if(cine.on?.t<.1)mist(9)}mist(dt);for(const e of g.en)if(!e.gone)e.a.update(dt);if(!g.dun)for(const n of g.npc)n.a.update(dt);if(fr%20==0&&!g.dun)g.fires=g.fx.fires(field.fires,cam.position);g.fx.update(dt);return}if(g.state=='play'){if(!ui.scr||g.p.st=='dead'||g.net){g.update(dt);g.updCam(dt);mist(dt)}else G.time.value+=dt}else{G.time.value+=dt;const t=G.time.value*.03,x=Math.sin(t)*9,z=112+Math.cos(t)*4;cam.position.set(-7+x*.25,field.h(-7,171)+3.4,171+Math.cos(t)*1.5);cam.lookAt(4,field.h(0,150)+15,130);field.update(dt,tmp.set(-3,0,106));for(const n of g.npc)n.a.update(dt);if(fr%20==0)g.fires=g.fx.fires(field.fires,{x:0,z:140});g.fx.update(dt)}}
const mc=new THREE.Color;// 지역마다 다른 화면 빛깔: 색조, 채도, 밝기
const LOOK={C:[1.02,1,.95,.92,1],S:[1.08,1,.86,.95,1],SW:[.92,1.03,.93,.72,.88],W:[.95,.97,1.05,.6,.86],SE:[1.04,.98,.92,.62,.98],E:[1.07,1.01,.9,.86,.92],NW:[.93,.99,1.09,.8,.92],N:[.92,1,1.1,.84,.88],NE:[1.12,.95,.88,.84,.92],D:[1,.99,.98,.94,1.4]},lookNow=[1,1,1,1,1];
function mist(dt){if(!g.dun)sF.fog.color.lerp(mc.set(REG[g.reg||'C'].fog).multiplyScalar(.66),Math.min(1,dt*.7));const L=LOOK[g.dun?'D':g.reg||'C'];if(post){L.forEach((v,i)=>lookNow[i]+=(v-lookNow[i])*Math.min(1,dt*(g.dun?9:.8)));post.look.tint.set(lookNow[0],lookNow[1],lookNow[2]);post.look.sat=lookNow[3];post.look.exp=lookNow[4]}}
const crown=skyCrown();sF.add(crown);
function draw(dt){const dun=!!g.dun&&g.state=='play',sc=dun?sD:sF,p=g.state=='play'&&(!cine?.on||dun)?g.p.pos:cam.position;if(dirty)size();cam.getWorldDirection(ahead);ahead.y=0;ahead.setLength(dun?5:g.state=='play'?16:30);const every=lvl==3?1:lvl?2:3;if(fr%every==0){dun?follow(Ld,dv,p,ahead):follow(Lf,SUN,p,ahead);r.shadowMap.needsUpdate=true}lamps(dun?PD:PF,g.fires,dt);if(dun)own1.position.set(p.x,2.9,p.z);r.info.reset();if(!dun){crown.position.set(cam.position.x*.55+30,cam.position.y*.6+118,cam.position.z-430);crown.visible=g.s?.end!=1||g.state!='play'||!!cine?.on}const gq=gpuIn();post&&!post.off?post.draw(sc,cam,{sun:dun?null:SUN,ao:lvl>1,time:G.time.value}):r.render(sc,cam);gpuOut(gq);if(g.state=='play'&&!cine?.on)ui.hud(g,cam,dt,W,H);fr++}
// 화질 맞추기: 프레임 수만 보면 절전 모드(크롬이 30프레임으로 묶음)나 다른 프로그램 탓에도 화질을 낮추게 된다.
// 그래픽카드가 실제로 쓴 시간을 재서, 정말 그래픽이 버거울 때만 낮추고 여유가 생기면 되돌린다
const gl=r.getContext(),TQ=gl.getExtension('EXT_disjoint_timer_query_webgl2'),GP={q:[],a:[],n:0,ms:0};
function gpuIn(){if(!TQ||++GP.n%5||GP.q.length>3)return null;const q=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,q);return q}
function gpuOut(q){if(q){gl.endQuery(TQ.TIME_ELAPSED_EXT);q.at=scale;GP.q.push(q)}while(GP.q[0]&&gl.getQueryParameter(GP.q[0],gl.QUERY_RESULT_AVAILABLE)){const o=GP.q.shift();if(!gl.getParameter(TQ.GPU_DISJOINT_EXT)&&o.at==scale)GP.a.push(gl.getQueryParameter(o,gl.QUERY_RESULT)/1e6);gl.deleteQuery(o)}}
let bad=0,calm=0,low=0,good=0,lvAt=0,lock30=0,told=false,trial=null,tried=-1e9,gap=4000;const setScale=v=>{v=Math.max(.7,Math.min(1,v));if(Math.abs(v-scale)<.015)return;scale=v;dirty=true;GP.a.length=0;calm=2};
const setAuto=v=>{auto=v;lvAt=performance.now();low=good=0;quality();GP.a.length=0;calm=3};
function adapt(ms){if(!all||ms>(PH?300:70))return;acc+=ms;n++;if(ms>21)bad++;if(acc<1000)return;const a=acc/n,b=bad/n;acc=n=bad=0;const G=GP.a.splice(0).sort((x,y)=>x-y);if(G.length>3)GP.ms=G[G.length>>1];const g1=G.length>3?GP.ms:0;
 $('#fps').textContent=`${Math.round(1000/a)} fps · ${Math.round(scale*100)}% · ${['가장 낮음','낮음','중간','높음'][lvl]}${g1?' · 그래픽 '+g1.toFixed(0)+'ms':''}`;
 // 여유가 있는데도 30프레임에 딱 붙어 있으면 절전 모드다. 한 번만 알려 준다
 // (30프레임일 때는 그래픽카드도 천천히 일해서 시간이 길게 나온다)
 const at30=a>31.5&&a<35.5&&b>.9&&g1<25;lock30=at30?lock30+1:0;if(lock30>4&&!told&&g.state=='play'){told=true;navigator.getBattery?.().then(q=>{if(!q.charging)ui.toast('배터리 절약 때문에 30프레임으로 묶여 있어요.<br>충전기를 꽂으면 부드러워져요',8)}).catch(()=>{})}
 if(calm>0){calm--;return}const slow=a>18.4&&b>.12,up=k=>performance.now()-lvAt>k;
 if(TQ){if(!g1)return;
  if(slow&&!at30&&g1>11&&g1>a*.5){good=0;gap=performance.now()-tried<9000?Math.min(gap*3,90000):4000;if(scale>.7)setScale(scale*Math.max(.82,Math.sqrt(10/g1)));else if(!S.q&&auto>(PH?0:1)&&++low>3)setAuto(auto-1)}
  else{low=0;if(scale<1){if(g1*1.17<(at30?25:9.5)||(!slow&&g1*1.17<11.5))setScale(scale*1.08+.005);else if(a<17.6&&g1<14&&performance.now()-tried>gap){tried=performance.now();setScale(scale*1.08+.005)}}else if(!S.q&&auto<2&&g1<6&&++good>8&&up(45000))setAuto(auto+1)}return}
 // 시간을 잴 수 없는 그래픽카드: 낮춰 보고 나아지지 않으면 되돌린다
 if(trial){const t=trial;trial=null;if(a>t.a*.92){setScale(t.s);lvAt=performance.now();return}}
 if(PH&&slow&&!lock30&&scale<=.76&&!S.q&&auto>0&&up(5000)){setAuto(auto-1);setScale(1);return}
 if(slow&&!lock30&&scale>.7&&up(PH?5000:30000)){trial={a,s:scale};setScale(scale*.88)}else if(!slow&&scale<1&&++good>5){good=0;setScale(scale*1.06)}}
function loop(t){requestAnimationFrame(loop);if(window.AC.hold){last=t;return}const ms=t-last;last=t;if(ms<=0||ms>400)return;if(!document.hidden)adapt(ms);const dt=Math.min(.05,ms/1000),T=window.AC.tm;if(!T){tch.tick(dt);step(dt);return draw(dt)}const a=performance.now(),pr=r.info.programs.length,ge=r.info.memory.geometries,tx=r.info.memory.textures,en=g.en.length;step(dt);const b=performance.now();draw(dt);T.push([ms,b-a,performance.now()-b,r.info.programs.length-pr,r.info.memory.geometries-ge,r.info.memory.textures-tx,g.en.length-en,scale])}
// 함께 할 때는 다른 창을 보고 있어도 세상이 멈추지 않게 한다
{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));let t=0;w.onmessage=()=>{const n=performance.now(),d=Math.min(.25,(n-t)/1000);t=n;if(document.hidden&&g?.net&&!window.AC.hold){last=n;for(let k=d;k>0;k-=.05)step(Math.min(.05,k))}}}
let all=false;
async function boot(){const T=performance.now();quality();size();say('기사와 괴물을 부르는 중',6);await loadChars();mark('chars');say('하늘을 그리는 중',22);await wait();const k=sky(r);mark('sky');sF.background=k.bg;sF.environment=sD.environment=k.env;sF.environmentIntensity=.75;sD.environmentIntensity=.28;
 field=await new Field({small:PH,bump:true,trees:900,near:110,nearR:52,gcell:330,gn:210,gr:30}).make(t=>{say(t,Math.min(80,+$('#lb').style.width.replace('%','')+14))});sF.add(field.group);mark('field');field.impostors(r);mark('imp');say('마을 사람을 깨우는 중',86);await wait();ui=new UI(S);ui.toTitle=title;g=new Game(cam,ui,K);g.setup(field,sF,sD);cine=g.cine=new Cine(g,cam);quality();
 // 미리 컴파일해 두어 처음 나오는 순간에 멈추지 않게 한다
 mark('game');say('빛을 고르는 중',94);await wait();const dm=[new Actor('hero1'),new THREE.Mesh(g.chestM.b,archMat(DMAT)),weapon('sword')];dm[0].root.position.y=-50;const D=new THREE.Group;D.add(dm[0].root,dm[1],dm[2]);D.children.forEach(c=>c.castShadow=true);sD.add(D);const vis=[];g.fx.root.traverse(o=>{if(!o.visible){vis.push(o);o.visible=true}});sD.add(g.fx.root,g.cape.m);cam.position.set(0,5,8);cam.lookAt(0,0,0);r.setRenderTarget(post?.rt||null);{const p1=r.compileAsync(sD,cam);sF.add(g.fx.root,g.cape.m,D);const p2=r.compileAsync(sF,cam);r.setRenderTarget(null);await Promise.all([p1,p2,post?.compile()])}mark('async');sD.add(g.fx.root,g.cape.m,D);warm(sD);mark('warmD');D.removeFromParent();sF.add(g.fx.root,g.cape.m,D);warm(sF);D.removeFromParent();vis.forEach(o=>o.visible=false);
 mark('compile');ui.acc=Acc;ui.party=party=new Coop(g,ui,()=>Acc.user?.id);title();booted=true;link().catch(()=>{});$('#load').hidden=true;last=performance.now();requestAnimationFrame(loop);window.AC.ready=true;console.log(mk.join(' | '));console.log('boot',Math.round(performance.now()-T)+'ms');
 // 나머지 모습은 제목 화면이 떠 있는 동안 하나씩 만든다
 const make=async(m,T)=>{await new Promise(r=>setTimeout(r,16));const a=new Actor(m);if(T)g.arm(a,T);const pk=T?m+'/'+(T.w||''):m;(MADE[pk]||=[]).push(a);if(MADE[pk].length>1)return;
  // 한 번 아주 작게 그려서 그래픽카드에 올려 둔다. 가까운 몸과 먼 몸 둘 다
  a.root.scale.setScalar(.002);cam.getWorldDirection(a.root.position).multiplyScalar(2).add(cam.position);sF.add(a.root);a.far(false);await new Promise(r=>setTimeout(r,34));a.far(true);await new Promise(r=>setTimeout(r,34));a.far(false);a.root.removeFromParent();a.root.scale.setScalar(1)};const MADE={};
 for(const m of['hero2','hero3','hero4'])await make(m);{const N={};for(const T of Object.values(P.ENE)){const k=T.m+'/'+(T.w||''),n=T.k=='boss'?1:/^(bandit|skel|orc|dead)$/.test(T.m)?5:/golem|ice/.test(T.m)?2:3;if(!N[k]||N[k][1]<n)N[k]=[T,n]}for(const[T,n]of Object.values(N))for(let i=n;i--;)await make(T.m,T)}
 for(const m in MADE)(g.pool[m]||=[]).push(...MADE[m]);
 all=true;window.AC.all=true}
function warm(sc){const L=[];sc.traverse(o=>{if(o.isLight||!(o.isMesh||o.isPoints||o.isGroup||o.isLine))return;L.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});const w=r.domElement.width,h=r.domElement.height;r.setPixelRatio(1);r.setSize(160,90,false);post?.size(160,90,[0,2,2,4][lvl]);r.shadowMap.needsUpdate=true;post?post.draw(sc,cam,{sun:SUN}):r.render(sc,cam);for(const[o,v,f]of L){o.visible=v;o.frustumCulled=f}dirty=true}
const mk=[];const mark=n=>mk.push(n+' '+Math.round(performance.now()));window.AC={mk,post,T,hold:hash.has('hold'),ready:false,get g(){return g},get ui(){return ui},get field(){return field},get party(){return party},gpu:{get log(){return GP.a}},K,P,cam,r,S,lock(l,v=1){S.q=l;scale=v;quality()},step(n=1,dt=1/60){for(let i=0;i<n;i++)step(dt)},draw(){draw(1/60)},info:()=>({...r.info.render,scale,lvl,px:r.domElement.width+'x'+r.domElement.height}),start(s){ui.close();g.begin(Object.assign(P.fresh(),s));ui.level(g)}};
boot().catch(e=>{console.error(e);$('#ld').textContent='불러오지 못했습니다: '+e.message});
