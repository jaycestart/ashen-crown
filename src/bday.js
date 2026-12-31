// 생일 선물: 하루 동안 모두의 하늘이 밤이 되고 불꽃놀이로 글자를 쓴다. 주인공 계정에는 하늘에서 검이 떨어진다
import * as THREE from 'three';
import './world.js';
import {play} from './audio.js';
import * as P from './rpg.js';
const DAY='2026-12-31',WHO=['pfr1cz'],WORDS='상문아 생일 축하해',R=Math.random,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// 개발용 컴퓨터에서 ?bday 를 붙이면 nam 계정으로도 시험할 수 있다. 공개 주소에서는 통하지 않는다
const TEST=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]bday/.test(location.search);if(TEST)WHO.push('nam');
const today=()=>TEST||new Date(Date.now()+9*3600e3).toISOString().slice(0,10)==DAY;
// 밤에는 안개 속 햇빛 번짐도 함께 어두워진다
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('*fsn,fogFactor)','*fsn*min(1.,dot(fogColor,vec3(2.))),fogFactor)');

// ---------- 검의 세 가지 속성 ----------
export const EL=[{n:'불',k:'🔥',h:0xff5a18,c:[3,1,.25],d:'맞은 자리가 터지고 불이 옮겨붙는다'},{n:'물',k:'💧',h:0x28a0ff,c:[.4,1.5,3],d:'물결이 주위를 휩쓸어 얼리고 체력을 채운다'},{n:'전기',k:'⚡',h:0xffe040,c:[2.6,2.4,1],d:'번개가 주위 여덟 적에게 튄다'}];
export const gift=()=>({id:Date.now(),slot:'weapon',rar:5,lv:60,plus:30,n:'bff forever bro',atk:1200,crit:60,ls:15,fx:'boom',price:999999,bff:1,el:0});
export const bffHit=(g,e,crit)=>{const w=g.s.eq.weapon;if(!w?.bff||(g.bffT||0)>g.t)return;g.bffT=g.t+.16;const el=w.el||0,E=EL[el],at=e.pos.clone();
 g.co.push(function*(){yield .05;const near=(r,n)=>g.en.filter(q=>q.st!='dead'&&D2(q.pos,at)<r+q.r).slice(0,n),up=at.clone().add(V(0,1,0));
  if(el==0){g.sfx('fire',.6);g.fx.flash(up,E.h,30);g.fx.ring(g.level,at.x,at.z,4.5,{c:E.h,life:.45,mode:1,a:1.4});g.fx.burst(up,26,{c:E.c,sp:8,up:3,size:.2,life:.6});for(const q of near(4.5,12))g.hit(q,.9,{sub:1});for(let i=0;i<3;i++){yield .35;if(e.st!='dead'){g.fx.burst(e.pos.clone().add(V(0,1,0)),8,{c:E.c,sp:2,up:3,size:.16,life:.5,grav:-2});g.hit(e,.45,{sub:1,kb:.1})}}}
  else if(el==1){g.sfx('ice',.6);g.fx.flash(up,E.h,24);g.fx.ring(g.level,at.x,at.z,6.5,{c:E.h,life:.6,mode:1,a:1.6});for(let i=0;i<28;i++){const a=i/28*6.283;g.fx.a.add(at.x+Math.sin(a),at.y+.4,at.z+Math.cos(a),Math.sin(a)*9,3+R()*2,Math.cos(a)*9,{c:E.c,size:.26,life:.6,grav:9})}for(const q of near(6.5,14))g.hit(q,.8,{sub:1,kb:5,frz:1.6});g.heal(g.d.hp*.04,1)}
  else{g.sfx('bolt',.6);for(const q of near(12,8)){g.fx.beam(q.pos.x,q.pos.y,q.pos.z,.55,14,E.h,.28);g.fx.burst(q.pos.clone().add(V(0,1,0)),12,{c:E.c,sp:7,size:.13,life:.35});g.hit(q,1.2,{sub:1,br:16});yield .03}}}())};

// ---------- 불꽃놀이 ----------
const N=12,K=230,VSH=`attribute vec4 aD;attribute float aI;uniform vec4 uS[${N}];uniform vec3 uC[${N}];uniform float uT,uH,uG;varying vec4 c;
void main(){int i=int(aI+.5);vec4 s=uS[i];float t=uT-s.w,rise=1.1,e=t-rise,k=aD.w;vec3 p;float a,z;
if(t<0.||e>2.9){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;c=vec4(0.);return;}
if(e<0.){float q=max(0.,t-k*.28)/rise,y=1.-pow(1.-q,2.);p=s.xyz+vec3(aD.x*.5,(y-1.)*95.,aD.z*.5);a=(1.-k)*(1.-k)*.16;z=1.5;c=vec4(vec3(2.,1.3,.6)*uG,a);}
else{float r=(30.+14.*fract(aI*.37))*(1.-exp(-2.3*e));p=s.xyz+aD.xyz*r-vec3(0.,e*e*3.2,0.);a=min(1.,.05+e*4.)*pow(1.-e/2.9,1.4)*(.65+.35*sin(uT*30.+k*90.)*step(1.2,e)+.0);z=2.9+2.*exp(-e*3.);c=vec4(mix(vec3(3.),mix(uC[i],uC[i].brg,step(.72,k)),min(1.,e*5.+.15))*uG,a);}
vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.5,z*uH/-m.z);}`,FSH=`varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c.rgb*c.a*(a*a*.8+smoothstep(.55,.1,d)),1.);}`;
const TSH=`attribute vec2 aP;attribute float aR;uniform float uT,uH,uG,uK;varying vec4 c;
void main(){float q=clamp((uT-aR*.55)/1.1,0.,1.),o=1.-pow(1.-q,3.),f=smoothstep(8.6,11.,uT+aR*1.4),tw=.72+.28*sin(uT*7.+aR*80.);
vec3 p=vec3(aP*mix(.04,1.,o),0.)*uK;p+=vec3((aR-.5)*7.,-f*(10.+aR*22.),(fract(aR*17.)-.5)*8.)*f;p.y+=(1.-o)*(-10.);
float h=aP.x*2.2+uT*.12;vec3 col=mix(vec3(3.,2.1,.7),.5+.5*cos(6.283*(h+vec3(0.,.33,.67))),.12)*1.3;
c=vec4(mix(vec3(3.),col,min(1.,uT*.7))*uG,step(.001,q)*(1.-f)*tw);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(2.,.0085*uK*uH/-m.z);}`;
const COLS=[[3,.5,.4],[3,1.7,.4],[.5,2.6,.8],[.4,1.3,3],[2.2,.6,3],[3,.8,1.9],[.5,2.6,2.8],[3,2.6,1.4]];
export class Bday{constructor(sF,r,cam,post,sun,hemi){Object.assign(this,{sF,r,cam,post,sun,hemi});this.k=0;this.t=0;this.next=1;this.i=0;this.tt=-2;this.force=false;this.exp=r.toneMappingExposure;this.si=sun.intensity;this.sc=sun.color.clone();this.hi=hemi.intensity;this.ei=.75;
  const add={blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false},d=[],id=[];for(let i=0;i<N;i++)for(let j=0;j<K;j++){const y=1-2*(j+.5)/K,a=j*2.39996,s=Math.sqrt(1-y*y),q=.82+R()*.22;d.push(Math.cos(a)*s*q,y*q,Math.sin(a)*s*q,R());id.push(i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*K*3),3));g.setAttribute('aD',new THREE.Float32BufferAttribute(d,4));g.setAttribute('aI',new THREE.Float32BufferAttribute(id,1));
  this.u={uS:{value:[...Array(N)].map(()=>new THREE.Vector4(0,0,0,-99))},uC:{value:[...Array(N)].map(()=>V(1,1,1))},uT:{value:0},uH:{value:500},uG:{value:1}};this.m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:this.u,vertexShader:VSH,fragmentShader:FSH,...add}));
  // 글자를 그림으로 그린 뒤 점으로 바꾼다
  const cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true}),F='900 110px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';x.font=F;const w=cv.width=Math.ceil(x.measureText(WORDS).width)+20,h=cv.height=150;x.font=F;x.fillStyle='#fff';x.textBaseline='middle';x.fillText(WORDS,10,78);const D=x.getImageData(0,0,w,h).data,p=[],q=[];for(let b=0;b<h;b+=4)for(let a=(b/4%2)*2;a<w;a+=4)if(D[(b*w+a)*4+3]>120){p.push((a-w/2)/w,(h/2-b)/w);q.push(R())}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.BufferAttribute(new Float32Array(q.length*3),3));e.setAttribute('aP',new THREE.Float32BufferAttribute(p,2));e.setAttribute('aR',new THREE.Float32BufferAttribute(q,1));
  this.v={uT:{value:0},uH:this.u.uH,uG:this.u.uG,uK:{value:200}};this.w=new THREE.Points(e,new THREE.ShaderMaterial({uniforms:this.v,vertexShader:TSH,fragmentShader:FSH,...add,depthTest:false}));
  for(const o of[this.m,this.w]){o.frustumCulled=false;o.renderOrder=9;o.visible=false;sF.add(o)}}
 get on(){return this.force||today()}
 yaw(){const d=this.cam.getWorldDirection(this.d??=V());return Math.atan2(d.x,d.z)}
 // 다음 글자를 지금 보는 쪽 하늘에 바로 쏘아 올린다
 words(wait=0){this.tt=-wait}
 // 매 장면 그리기 직전에 부른다
 update(dt,dun,H,quiet){const go=this.on;this.k+=((go?1:0)-this.k)*Math.min(1,dt*1.2);if(!go&&this.k<.01)this.k=0;if(go&&!this.t)this.k=1;const k=dun?0:this.k,{r,sF,cam}=this;
  if(!this.k&&!this.was)return;this.was=this.k>0;r.toneMappingExposure=this.exp*(1-.18*k);sF.backgroundIntensity=1-.93*k;sF.environmentIntensity=this.ei*(1-.45*k);this.sun.intensity=this.si*(1-.6*k);this.sun.color.copy(this.sc).lerp((this.mc??=new THREE.Color(0x9cc0ff)),k);this.hemi.intensity=this.hi*(1-.35*k);
  this.m.visible=this.w.visible=k>.3;if(k<=.3)return;this.t+=dt;this.u.uT.value=this.t;this.u.uH.value=H/(2*Math.tan(cam.fov*Math.PI/360));this.u.uG.value=this.post?.8:.8;const cp=cam.position;this.m.position.copy(cp);
  const yw=this.yaw(),hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect);
  if(this.t>this.next){this.next=this.t+(R()<.3?.12:.35+R()*.6);const i=this.i=(this.i+1)%N,a=yw+(R()*2-1)*hf*1.15,q=210+R()*70,el=Math.max(.1,Math.asin(this.d.y)+R()*cam.fov*Math.PI/360*1.05);this.u.uS.value[i].set(Math.sin(a)*q,Math.tan(el)*q,Math.cos(a)*q,this.t);this.u.uC.value[i].fromArray(COLS[Math.floor(R()*COLS.length)]);if(!quiet&&this.t>(this.snd||0)){this.snd=this.t+1.6;setTimeout(()=>play('boom',.07),1350)}}
  this.tt+=dt;if(this.tt>13)this.tt=0;if(this.tt>=0&&!this.set||this.tt<this.lt&&this.tt>=0){this.set=1;const d=this.d,el=Math.max(.1,Math.min(.75,Math.asin(d.y)+Math.atan(Math.tan(cam.fov*Math.PI/360)*.7))),q=230;this.off??=V();this.off.set(Math.sin(yw)*Math.cos(el),Math.sin(el),Math.cos(yw)*Math.cos(el)).multiplyScalar(q);this.v.uK.value=Math.min(330,2*q*Math.tan(hf)*(cam.aspect<1?.86:.58));this.w.rotation.set(0,yw+Math.PI,0)}
  this.lt=this.tt;this.w.visible=this.tt>=0&&!!this.set;if(this.off)this.w.position.copy(cp).add(this.off);this.v.uT.value=Math.max(0,this.tt)}}

// ---------- 하늘에서 떨어지는 검 ----------
const TOP=95,T1=1.7,T2=2.7,T3=4.6;
export class Gift{constructor(g,ui,cine,who,sky,mk){Object.assign(this,{g,ui,cine,who,sky,mk});this.st='';this.t=0;this.c=0}
 can(){const g=this.g,s=g.s,p=g.me;return g.state=='play'&&s&&!s.bff&&!g.dun&&!this.ui.scr&&!this.cine.on&&p&&p.st=='move'&&!p.air&&WHO.includes(this.who())&&!g.fighting(20)}
 clear(){this.m?.removeFromParent();this.m=null;this.st='';this.t=0;this.c=0}
 spot(){const g=this.g,p=g.me.pos,y=g.cam_.yaw,h0=g.level.h(p.x,p.z);for(const a of[0,.5,-.5,1,-1,1.8,-1.8,3.1])for(const d of[5.5,4,7]){const x=p.x+Math.sin(y+a)*d,z=p.z+Math.cos(y+a)*d,h=g.level.h(x,z);if(Math.abs(h-h0)<1.2&&!g.level.col.at(x,h+.6,z))return V(x,h,z)}return null}
 update(dt){const g=this.g;if(!this.st){if((this.c+=dt)<1.5)return;if(!this.can()){this.c=1;return}const a=this.spot();if(!a){this.c=0;return}this.a=a;this.st='fall';this.t=0;this.hit=0;this.sky.force=true;this.m=this.mk(0);this.m.scale.setScalar(1.7);this.m.rotation.set(Math.PI,.5,.1);g.sF.add(this.m);this.ui.banner('하늘을 보세요','무언가 떨어지고 있어요');g.sfx('roar',.35);return}
  if(g.state!='play'||g.dun||!WHO.includes(this.who())||g.s.bff)return this.clear();
  this.t+=dt;const t=this.t,a=this.a,m=this.m,E=EL[Math.floor(t*2)%3],end=a.y+1.35*1.7-.42;
  if(this.st=='fall'){g.me.inv=Math.max(g.me.inv,.5);const q=Math.min(1,Math.max(0,(t-T1)/(T2-T1)));m.position.set(a.x,end+TOP*(1-q*q),a.z);m.rotation.y=.5+(1-q)*14;m.scale.setScalar(1.7+(1-q)*7);
   if(!this.hit){for(let i=0;i<3;i++)g.fx.a.add(a.x+(R()-.5)*.8,m.position.y+R()*3,a.z+(R()-.5)*.8,(R()-.5)*2,6+R()*8,(R()-.5)*2,{c:EL[i].c,size:.5+R()*.5,life:.7});if(q>=1){this.hit=1;g.shake=.9;g.slow=.35;for(const n of['boom','bolt','crit'])g.sfx(n,1);const b=a.clone().add(V(0,.4,0));g.fx.flash(b,0xffffff,90);for(let i=0;i<3;i++){g.fx.ring(g.level,a.x,a.z,4+i*3.5,{c:EL[i].h,life:.7+i*.25,mode:1,a:2});g.fx.burst(b,40,{c:EL[i].c,sp:11,up:6,size:.2,life:.9})}g.fx.smoke(b,26,{sp:5,up:1.6,size:1.5,life:1.6,a:.5,r:.8});g.fx.beam(a.x,a.y,a.z,1.6,40,0xfff0c0,1.6);this.sky.words(.4)}}
   if(t>T3){this.st='stuck';this.ui.banner('상문아 생일 축하해!','땅에 꽂힌 검을 뽑으세요');this.ui.toast('검 앞에서 <b class="g">F</b> 를 누르세요',6)}}
  else if((this.c+=dt)>.5){this.c=0;g.fx.beam(a.x,a.y,a.z,.22,16,E.h,.7);g.fx.burst(a.clone().add(V(0,1.4,0)),6,{c:E.c,sp:1.5,up:1.5,size:.12,life:.8,grav:-1})}}
 // 떨어지는 동안 카메라가 하늘의 검을 따라간다
 look(cam){if(this.st!='fall')return;const t=this.t,k=Math.min(1,t/.8)*Math.min(1,Math.max(0,(T3-t)/.9)),e=k*k*(3-2*k);if(e<=0)return;const q=(this.q??=new THREE.Quaternion).copy(cam.quaternion);cam.lookAt(this.a.x,Math.min(this.m.position.y,this.a.y+(t<T1?60:95)),this.a.z);cam.quaternion.slerpQuaternions(q,(this.q2??=new THREE.Quaternion).copy(cam.quaternion),e)}
 take(){if(this.st!='stuck')return;const g=this.g,s=g.s,a=this.a;s.bff=1;this.clear();this.ui.equip(gift());g.sfx('level',1);g.sfx('bolt',.8);g.shake=.5;for(const E of EL)g.fx.burst(a.clone().add(V(0,1.2,0)),34,{c:E.c,sp:7,up:5,size:.2,life:1});g.fx.beam(a.x,a.y,a.z,1.3,30,0xfff0c0,1.2);g.fury?.call&&(g.me.fury=100);P.save(s);this.ui.banner('bff forever bro','불 · 물 · 전기를 마음대로 바꾸는 검');this.ui.toast('<b class="g">G</b> 를 누르면 속성이 바뀌어요',8);this.sky.words(.5)}}
