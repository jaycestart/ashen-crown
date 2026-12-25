// 던전: 방과 복도를 이어 붙이고 방마다 문을 잠근다
import * as THREE from 'three';
import {Arch,Col,archMat,rockGeo,G} from './world.js';
import {srand,rnd} from './tex.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=2,N=110,H=5.4;
export const DUN={crypt:{n:'잊힌 지하묘지',lv:3,wall:'moss',floor:'floor',pil:'moss',fire:0xff9a40,amb:0x5a6a80,fog:0x0b0e13,mobs:['skel','skelA','skel','skelK'],boss:'king',desc:'죽은 왕 모르간이 다시 일어났다'},
 mine:{n:'불타는 광맥',lv:7,wall:'rock',floor:'lava',pil:'brick',fire:0xff6a20,amb:0x7a5040,fog:0x140805,mobs:['orc','orcB','bandit','mage'],boss:'golem',desc:'깊은 곳에서 용암 거인이 깨어났다'},
 gate:{n:'잿빛 왕의 전당',lv:11,wall:'brick',floor:'floor',pil:'brick',fire:0x6aa8ff,amb:0x58688a,fog:0x090c14,mobs:['dead','frost','skelK','dead'],boss:'ash',desc:'왕관을 쓴 자가 재 속에서 기다린다'}};
let mats=null;
export class Dungeon{constructor(id,tier,q,seed){this.id=id;this.tier=tier;this.q=q;this.def=DUN[id];this.lv=this.def.lv+tier*10;this.group=new THREE.Group;this.fires=[];this.rooms=[];this.gates=[];this.indoor=true;this.seed=seed||1+Math.floor(Math.random()*1e6);while(!this.plan(this.seed))this.seed++;this.make()}
 h(){return 0}slope(){return 0}
 plan(seed){srand(seed);const g=this.grid=new Uint8Array(N*N),R=[];let x=N/2,z=N-16,dir=0;const D=[[0,-1],[1,0],[-1,0]];const carve=(a,b,c,d,v)=>{for(let j=b;j<=d;j++)for(let i=a;i<=c;i++){if(i<3||j<3||i>N-4||j>N-4)return false;if(v>1&&g[j*N+i])return false}for(let j=b;j<=d;j++)for(let i=a;i<=c;i++)g[j*N+i]=g[j*N+i]||v;return true};
  const kinds=['start','mob','mob','chest','mob','boss'];for(let k=0;k<kinds.length;k++){const w=kinds[k]=='boss'?8:kinds[k]=='start'?3:4+Math.floor(rnd()*3),d=kinds[k]=='boss'?8:kinds[k]=='start'?3:4+Math.floor(rnd()*3);let link=null;if(k){const p=R[k-1],o=dir;do dir=Math.floor(rnd()*3);while((o==1&&dir==2)||(o==2&&dir==1)||(k==5&&dir!=0&&rnd()<.6));const[dx,dz]=D[dir],len=4+Math.floor(rnd()*2),px=p.x+dx*(p.w+1),pz=p.z+dz*(p.d+1),ex=px+dx*(len-1),ez=pz+dz*(len-1);x=p.x+dx*(p.w+len+w+1);z=p.z+dz*(p.d+len+d+1);link={px,pz,ex,ez,dx,dz};for(let j=z-d-2;j<=z+d+2;j++)for(let i=x-w-2;i<=x+w+2;i++)if(i<4||j<4||i>N-5||j>N-5||g[j*N+i])return false;for(let t=0;t<len;t++)for(let s=-1;s<=1;s++){const i=px+dx*t+(dz?s:0),j=pz+dz*t+(dx?s:0);if(g[j*N+i])return false}for(let t=0;t<len;t++)for(let s=-1;s<=1;s++)g[(pz+dz*t+(dx?s:0))*N+px+dx*t+(dz?s:0)]=2}
   for(let j=z-d;j<=z+d;j++)for(let i=x-w;i<=x+w;i++)g[j*N+i]=1;R.push({x,z,w,d,kind:kinds[k],link})}this.R=R;return true}
 W(i){return(i-N/2)*C}
 make(){const A=new Arch(36),d=this.def,col=this.col=new Col,g=this.grid,W=i=>this.W(i);const lava=this.id=='mine';
  const at=(i,j)=>g[j*N+i];
  // 바닥·천장: 줄 단위로 합친다
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++)if(at(i,j)&&!at(i-1,j)){let e=i;while(at(e+1,j))e++;for(let a=i;a<=e;a+=6){const n=Math.min(6,e-a+1),x=W(a)+n-1,z=W(j);A.geo(new THREE.PlaneGeometry(n*C,C).rotateX(-Math.PI/2),d.floor,{x,z,uv:q=>[q.x+x,q.z+z],tint:lava?0xc0b0a8:0xd8d4cc});A.geo(new THREE.PlaneGeometry(n*C,C).rotateX(Math.PI/2),d.wall,{x,y:H,z,uv:q=>[q.x+x,q.z+z],tint:0x707070})}i=e}
  const seg=(x,z,hx,hz,len)=>{A.box(hx*2,H,hz*2,d.wall,{x,z,ao:.45});A.box(hx*2+(hx>hz?0:.24),.42,hz*2+(hx>hz?.24:0),d.pil,{x,z,tint:0x9a9a9a});A.box(hx*2+(hx>hz?0:.3),.4,hz*2+(hx>hz?.3:0),d.pil,{x,z,y:H-.5,tint:0x9a9a9a});col.box(x,z,hx,hz)};
  for(let j=1;j<N-1;j++)for(const s of[-1,1])for(let i=1;i<N-1;i++)if(at(i,j)&&!at(i,j+s)){let e=i;while(at(e+1,j)&&!at(e+1,j+s))e++;for(let a=i;a<=e;a+=5){const n=Math.min(5,e-a+1);seg(W(a)+n-1,W(j)+s*(C/2+.4),n*C/2+(a==i||a+5>e?.0:0),.4)}i=e}
  for(let i=1;i<N-1;i++)for(const s of[-1,1])for(let j=1;j<N-1;j++)if(at(i,j)&&!at(i+s,j)){let e=j;while(at(i,e+1)&&!at(i+s,e+1))e++;for(let a=j;a<=e;a+=5){const n=Math.min(5,e-a+1);seg(W(i)+s*(C/2+.4),W(a)+n-1,.4,n*C/2+.0)}j=e}
  const torch=(x,z,nx,nz)=>{A.box(.12,.5,.12,'wood',{x:x+nx*.16,y:2.1,z:z+nz*.16,flip:true});A.box(.24,.1,.24,'gold',{x:x+nx*.2,y:2.55,z:z+nz*.2,tint:0x55504a});this.fires.push({p:V(x+nx*.2,2.62,z+nz*.2),s:.5,kind:'torch',c:d.fire})};
  const pillar=(x,z,r=.55)=>{A.geo(new THREE.CylinderGeometry(r,r*1.06,H,14).translate(0,H/2,0),d.pil,{x,z,uv:e=>[Math.atan2(e.x,e.z)*r,e.y],ao:.4});A.box(r*2.7,.5,r*2.7,d.pil,{x,z});A.box(r*2.7,.5,r*2.7,d.pil,{x,z,y:H-.5});col.circle(x,z,r*1.2)};
  for(const[k,r]of this.R.entries()){const x=W(r.x),z=W(r.z),hw=(r.w+.5)*C,hd=(r.d+.5)*C,o={i:k,x,z,hw,hd,kind:r.kind,clear:r.kind=='start',seen:false};this.rooms.push(o);
   if(r.kind=='boss'){for(const a of[-1,1])for(const b of[-1,0,1])pillar(x+a*(hw-3.2),z+b*(hd-3.6),.8)}else if(r.kind!='start')for(const a of[-1,1])for(const b of[-1,1])pillar(x+a*(hw-1.6),z+b*(hd-1.6));
   const spots=[[0,-1],[0,1],[1,0],[-1,0]];for(const[a,b]of spots)for(const s of r.kind=='boss'?[-.62,.62]:[-.5,.5]){const tx=x+a*hw+(b?s*hw:0),tz=z+b*hd+(a?s*hd:0);const ci=Math.round((tx+a*1)/C+N/2),cj=Math.round((tz+b*1)/C+N/2);if(!at(ci,cj))torch(tx,tz,-a,-b)}
   // 방마다 다른 소품
   if(this.id=='crypt'&&r.kind!='boss'&&r.kind!='start')for(let i=0;i<4;i++){const sx=x+(i%2?1:-1)*(hw-3.6),sz=z+(i>1?1:-1)*hd*.36;A.box(1.1,.75,2.3,'moss',{x:sx,z:sz});A.box(1.25,.2,2.45,'floor',{x:sx+(rnd()<.4?.35:0),y:.75,z:sz,ry:rnd()<.4?.2:0});col.box(sx,sz,.6,1.2,0,1)}
   if(lava){for(let i=0;i<8;i++){const a=rnd()*6.283,sx=x+Math.cos(a)*(hw-1.2),sz=z+Math.sin(a)*(hd-1.2),q=.5+rnd()*1;A.geo(rockGeo(i+3,2,.9).scale(q,q,q),'rock',{x:sx,y:q*.3,z:sz,ry:rnd()*6,tint:0x9a8880});}for(let i=0;i<(r.kind=='boss'?5:2);i++){const a=rnd()*6.283,sx=x+Math.cos(a)*(hw-3.4),sz=z+Math.sin(a)*(hd-3.4);A.geo(new THREE.CircleGeometry(1.1+rnd(),14).rotateX(-1.571),'lava',{x:sx,y:.025,z:sz,glow:9,tint:0xff5a18,sc:.6})}}
   if(this.id=='gate'){A.geo(new THREE.PlaneGeometry(3.4,hd*1.7).rotateX(-1.571),'carpet',{x,y:.02,z,uv:e=>[e.x/3.4*2.2+1.1,e.z]});for(const a of[-1,1])for(const b of[-.35,.35]){A.geo(new THREE.PlaneGeometry(1.5,3.2),'carpet',{x:x+a*(hw-.06),y:3.1,z:z+b*hd,ry:-a*1.571,uv:e=>[e.x/1.5*2.2+1.1,e.y],tint:0xb0c0ff})}}
   if(r.kind=='boss'){const l=r.link,bx=x+l.dx*(hw-1.6),bz=z+l.dz*(hd-1.6);A.box(3.4,.35,3.4,'floor',{x:bx,z:bz});A.box(1.5,.7,1.2,d.pil,{x:bx,y:.35,z:bz,ry:Math.atan2(-l.dx,-l.dz)});A.box(1.5,3,.3,d.pil,{x:bx+l.dx*.6,y:.35,z:bz+l.dz*.6,ry:Math.atan2(-l.dx,-l.dz)});col.box(bx,bz,1,1,0,1.2);o.bx=x+l.dx*hw*.35;o.bz=z+l.dz*hd*.35}
   for(let i=0;i<5;i++){const a=rnd()*6.283,q=.12+rnd()*.22;A.geo(rockGeo(i+30,1).scale(q,q,q),d.wall,{x:x+Math.cos(a)*(hw-1),y:.05,z:z+Math.sin(a)*(hd-1)})}
   if(r.link){const l=r.link,gx=W(l.ex)+l.dx*.9,gz=W(l.ez)+l.dz*.9,ry=l.dx?Math.PI/2:0;o.gx=gx;o.gz=gz;for(const s of[-1,1]){const ox=l.dz?s*2.75:0,oz=l.dx?s*2.75:0;A.box(l.dz?.7:.9,3.9,l.dx?.7:.9,d.pil,{x:gx+ox,z:gz+oz})}A.box(l.dz?6.2:.95,1.7,l.dx?6.2:.95,d.pil,{x:gx,y:3.7,z:gz});
    const B=new Arch(0);for(let i=-5;i<=5;i++)B.geo(new THREE.CylinderGeometry(.045,.045,3.7,6).translate(i*.47,1.85,0),'gold',{tint:0x4a4846,cellAt:'0'});for(const y of[.5,1.7,2.9])B.box(5.2,.1,.09,'gold',{y,tint:0x4a4846,cellAt:'0'});const m=new THREE.Mesh(B.single(),mats?.a||(mats={a:archMat()}).a);m.position.set(gx,0,gz);m.rotation.y=ry;m.castShadow=true;this.group.add(m);const c=col.box(gx,gz,l.dz?2.7:.3,l.dx?2.7:.3,0,99);this.gates.push({m,c,room:k,open:0,want:0})}}
  mats??={a:archMat()};A.build(this.group,mats.a);const s=this.rooms[0];this.start={x:s.x,z:s.z+1};const b=this.rooms[5];this.exit=null}
 openGate(k){const g=this.gates.find(g=>g.room==k);if(g&&!g.want){g.want=1;return g}}
 closeGate(k){const g=this.gates.find(g=>g.room==k);if(g){g.want=0;g.c.off=false}}
 update(dt){for(const g of this.gates)if(g.open!=g.want){g.open+=Math.sign(g.want-g.open)*Math.min(dt/1.1,Math.abs(g.want-g.open));g.m.position.y=g.open*3.75;if(g.open>.6&&g.want)g.c.off=true}}
 dispose(){this.group.traverse(o=>o.geometry?.dispose());this.group.removeFromParent()}}
