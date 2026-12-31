// 친구와 함께 하기: 방장이 적을 움직이고 모두에게 알린다. 기사는 각자 움직이고, 맞았는지도 각자 정한다. 보상도 각자 받는다
import {T} from './touch.js';
import * as THREE from 'three';
import {LINK} from './link.js';
import {Actor,weapon,capeColor} from './chars.js';
import {Cape} from './fx.js';
import {play as snd,setMode} from './audio.js';
import {rec,wield,wieldBff} from './game.js';
import * as P from './rpg.js';
import {DUN} from './dungeon.js';
import {JOBS,JOBL} from './jobs.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),r2=v=>Math.round(v*100)/100,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),num=v=>Number.isFinite(+v)?+v:0,HZ=1/15;
const COL=['#ffd45e','#7fd0ff','#8fe08a','#ff9ac0'],CAPE=[null,0x2a5a9a,0x2f7a3a,0x8a3a6a],$=q=>document.querySelector(q);
const an=a=>a.cur?[a.name,a.once?1:0,a.seq||0,r2(a.cur.timeScale),r2(a.cur.time)]:null;
// 받은 동작을 그대로 이어 튼다
const act=(o,q)=>{if(!q)return;const[n,once,seq,sp,t]=q;if(o.sq!==seq){o.sq=seq;o.a.play(n,{once:!!once,restart:true,speed:sp,at:num(t),fade:.12})}else if(o.a.cur)o.a.cur.timeScale=num(sp)};
export class Coop{constructor(g,ui,me){this.g=g;this.ui=ui;this.who=me;this.link=null;this.host=false;this.mates=new Map;this.ep=0;this.t=0;this.buf=[];this.code='';this.msg='';this.names=new Map;this.ok=false}
 get guest(){return!this.host}
 get here(){return[...this.mates.values()].filter(m=>m.here)}
 many(){return this.here.length>0}
 name(){return LINK.cleanName(this.who()||(this.nick||='기사'+(10+Math.floor(Math.random()*90))))}
 // 메뉴 한 장: 제목 화면과 Esc 메뉴에서 함께 쓴다
 rows(play){const g=this.g,num=this.num||'';if(!this.link)return[{h:'방 만들기',r:'번호를 친구에게 알려 주기',act:()=>this.make()},{h:'번호로 들어가기',r:`<span class="num">${(num+'____').slice(0,4).split('').join(' ')}</span>`,typ:c=>{this.num=c?(num+c).slice(-4):num.slice(0,-1);if(this.num.length==4&&c)this.join(this.num)},act:()=>num.length==4?this.join(num):this.tell(T.on?'아래 숫자 단추로 네 자리를 누르세요':'이 칸에서 숫자 네 자리를 누르세요')}];
  return[...(this.host&&play?[{h:'모험 시작',r:this.names.size?`${this.names.size+1}명`:'혼자 먼저 시작해도 돼요',dis:!this.code,act:play}]:[]),{h:'방 나가기',act:()=>{this.leave();this.redraw()}}]}
 desc(){const L=this.link?[[0,this.host?this.name()+' (나)':this.names.get(0)],...(this.host?[...this.names]:[...this.mates.values()].filter(m=>m.id).map(m=>[m.id,m.name])),...(this.host||!this.names.size?[]:[[9,this.name()+' (나)']])].filter(x=>x[1]):[];
  return(this.host&&this.code?`<h2>방 번호</h2><p class="code">${this.code}</p>`:'<h2>친구와 함께 하기</h2>')+(this.msg?`<p class="g">${this.msg}</p>`:'')+(L.length?`<ul>${L.map(([i,n])=>`<li style="color:${COL[i]||'#fff'}">${n}</li>`).join('')}</ul>`:'')+'<p class="dim">네 명까지 함께 싸울 수 있어요. 던전은 다 같이 들어가고, 아이템과 경험치는 각자 받아요. 쓰러진 친구 옆에서 '+(T.on?'큰 단추를':'F 를')+' 누르면 일으킬 수 있어요.</p>'}
 // ---------- 방 ----------
 redraw(){if(this.ui.scr?.party||this.ui.scr?.tabs?.[this.ui.scr.tab]?.party)this.ui.draw()}
 tell(t){this.msg=t;this.redraw()}
 make(){this.leave();this.host=true;this.tell('방을 만드는 중…');const k=this.tok={},my=f=>(...a)=>{if(this.tok===k)f(...a)};
  this.link=LINK.host(this.name(),{code:my(c=>{this.code=c;this.tell('친구에게 이 번호를 알려 주세요')}),
   join:my((id,n)=>{this.names.set(id,n);this.ui.toast(`<b class="g">${n}</b> 님이 들어왔어요`);snd('quest');if(this.g.net)this.link.to(id,{t:'go'});this.redraw()}),
   msg:my((id,o)=>this.on(id,o)),drop:my(id=>{const m=this.mates.get(id);if(m)this.hide(m);this.ui.toast(`${this.names.get(id)} 님을 기다리는 중…`)}),back:my(id=>{if(this.g.net)this.link.to(id,{t:'go'})}),
   gone:my(id=>{this.ui.toast(`${this.names.get(id)} 님이 나갔어요`);this.names.delete(id);this.drop(id);this.link.send({t:'x',id});this.redraw()}),fail:my(w=>{this.end();this.tell(LINK.WHY[w]||LINK.WHY.blocked)})});
  if(this.g.state=='play')this.live()}
 join(code){this.leave();this.host=false;this.tell('방을 찾는 중…');const k=this.tok={},my=f=>(...a)=>{if(this.tok===k)f(...a)};this.code=code;
  this.link=LINK.guest(code,this.name(),{ready:my(n=>{this.names.set(0,n);this.tell(`${n} 님의 방에 들어왔어요. 방장이 시작하면 함께 시작해요`);snd('quest')}),msg:my(o=>this.on(0,o)),drop:my(()=>{this.ok=false;this.ui.toast('연결이 끊겨 다시 잇는 중…',5)}),back:my(()=>{if(this.g.net)this.link.send({t:'hello'})}),fail:my(w=>{const t=LINK.WHY[w]||LINK.WHY.blocked;this.end();this.tell(t);this.ui.toast(t,6)})})}
 // 실제로 함께 노는 상태로 들어간다
 live(){const g=this.g;if(!this.link||g.net)return;if(this.guest){if(g.dun)g.leave();g.clearFoes();this.ok=false}else{this.ok=true;for(const e of g.en)g.tag(e)}g.net=this;this.link.send(this.host?{t:'go'}:{t:'hello'})}
 leave(){if(!this.link)return;this.link.close();this.end();this.msg=''}
 end(){const g=this.g,on=g.net==this,guest=this.guest;this.tok=null;this.link=null;this.code='';this.names.clear();this.hold=null;this.wait=false;for(const id of[...this.mates.keys()])this.drop(id);this.ok=false;this.buf=[];this.host=false;$('#party').innerHTML='';this.pk='';if(on){g.net=null;if(g.state=='play'){if(guest){if(g.dun)g.leave();else g.clearFoes()}if(g.p.st=='dead')this.ui.dead(0)}}this.redraw()}
 ev(...a){if(this.host)this.link?.send({t:'e',a})}
 // ---------- 주고받기 ----------
 on(id,o){const g=this.g;if(o.t=='go'){if(this.host||g.net)return this.guest&&this.link.send({t:'hello'});if(g.state=='play'){this.ui.close();this.live()}else if(!this.wait){this.wait=true;this.ui.start(null,()=>{this.wait=false;this.live()})}return}
  if(!g.net)return;const old=rec(null);try{this.take(id,o)}catch(e){console.error(e)}finally{rec(old)}}
 take(id,o){const g=this.g;
  if(this.host){
   if(o.t=='hello')return this.link.to(id,this.state());
   if(o.t=='m'){for(const q of this.names.keys())if(q!=id)this.link.to(q,{...o,id});return this.mate(id,o)}
   if(o.t=='hit'){const e=g.en.find(e=>e.nid==o.e),m=this.mates.get(id);if(!e||e.st=='dead'||!m)return;if(!e.co)e.tg=m;g.harm(e,Math.max(1,Math.min(1e6,num(o.n))),num(o.d),{big:o.b,kb:num(o.k)||2.2,frz:num(o.f),br:Math.min(60,num(o.br)),x:o.x,sub:o.s});return}
   if(o.t=='go2'&&!g.dun&&P.WAY)return this.ui.fade(()=>{if(g.net==this&&!g.dun&&Object.hasOwn(DUN,o.id)){this.ui.close();g.enter(o.id,Math.max(0,Math.min(o.id=='arena'?7:2,num(o.k)|0)))}});
   if(o.t=='out'&&g.dun)return this.ui.fade(()=>{if(g.net==this&&g.dun){this.ui.close();g.leave()}});
   if(o.t=='up')return o.to==0?g.raised():this.link.to(o.to,{t:'up'});return}
  if(o.t=='st'){this.hold=null;return this.sync(o)}if(!this.ok)return;if(this.hold&&(o.t=='e'||o.t=='w')){if(o.t=='e'&&o.a[0]=='lv'){this.hold=null}else{if(o.t=='e')this.hold.push(o);return}}
  if(o.t=='m'||o.t=='w')this.mate(o.t=='w'?0:o.id,o);
  if(o.t=='w'&&o.ep==this.ep)for(const q of o.E){const e=g.en.find(e=>e.nid==q[0]);if(e&&e.st!='dead')this.foe(e,q)}
  else if(o.t=='x')this.drop(o.id);else if(o.t=='up')g.raised();
  else if(o.t=='hurt'&&o.ep==this.ep&&o.r){const p=g.me;if(p.st=='roll'&&p.inv>0)g.hurt(num(o.d),{pos:{x:num(o.x),z:num(o.z)}},{})}else if(o.t=='hurt'&&o.ep==this.ep)g.hurt(num(o.d),{pos:{x:num(o.x),z:num(o.z)}},{heavy:o.h});
  else if(o.t=='e')this.event(...o.a)}
 event(k,...a){const g=this.g,d=g.dun;
  if(k=='lv'){const[ep,id,tier,seed]=a;this.ep=ep;this.ui.close();if(id){const H=this.hold=[];g.clearFoes();this.ui.fade(()=>{if(this.hold!==H||g.net!=this)return;g.enter(id,tier,seed);this.hold=null;for(const o of H)this.take(0,o)})}else if(d)g.leave();return}
  if(k=='sp')return this.born(a[0]);if(k=='bn')return this.ui.banner(a[0],a[1]||'');if(k=='rw')return g.reward(num(a[0]),num(a[1]),num(a[2]),a[3]),g.bty('event',0);if(k=='wv')return d&&g.waveEnd(num(a[0]));if(k=='ch')return d&&g.roomChest(num(a[0]),num(a[1]));const e=g.en.find(e=>e.nid==a[0]);
  if(k=='k'){if(e&&e.st!='dead')g.kill(e,num(a[1]))}else if(k=='fr'){if(e){g.freeE(e);g.en=g.en.filter(o=>o!==e)}}
  else if(d&&k=='og'){for(const i of a[0]){d.openGate(i);if(d.rooms[i-1])d.rooms[i-1].clear=true}snd('gate')}else if(d&&k=='rm')this.gather(a[0],V(a[1],0,a[2]))}
 // 싸움이 시작되면 문이 잠기니 떨어져 있던 사람도 불러들인다
 gather(i,pos){const g=this.g,d=g.dun,r=d.rooms[i],p=g.me;d.closeGate(i);r.seen=true;snd('gate');if(r.kind=='boss'){snd('roar');setMode('boss');this.ui.banner(P.ENE[d.def.boss].n,d.def.desc)}if(!g.inside(p,r)&&p.st!='dead'){p.pos.set(pos.x,0,pos.z);p.inv=1;g.snap=true;g.fx.smoke(p.pos,8);this.ui.toast('친구 곁으로 이동했어요')}}
 raw(e){return[e.nid,e.id,r2(e.pos.x),r2(e.pos.z),e.lv,Math.round(e.hp),e.mhp,e.room??-1,r2(e.yaw),e.el||0]}
 born([nid,id,x,z,lv,hp,mhp,room,yaw,el]){const g=this.g;if(!P.ENE[id]||g.en.some(e=>e.nid==nid))return;const e=g.spawn(id,x,z,lv,{room:room<0?undefined:room,nid,el:el||undefined});e.hp=hp;e.mhp=mhp;e.yaw=yaw;e.net=[x,z,yaw,0]}
 state(){const g=this.g,d=g.dun,p=g.me.pos;return{t:'st',ep:this.ep,d:d&&{id:d.id,tier:d.tier,seed:d.seed,g:d.gates.map(q=>[q.room,q.want?1:0]),x:d.exit?1:0},E:g.en.filter(e=>e.st!='dead').map(e=>this.raw(e)),x:r2(p.x),z:r2(p.z)}}
 sync(o){const g=this.g,p=g.me;this.ep=o.ep;this.ui.close();if(g.dun&&!(o.d&&g.dun.seed==o.d.seed))g.leave();else g.clearFoes();if(o.d&&!g.dun)g.enter(o.d.id,o.d.tier,o.d.seed);if(o.d){for(const[k,w]of o.d.g)w?g.dun.openGate(k):g.dun.closeGate(k);if(o.d.x&&!g.dun.exit){const r=g.dun.rooms.at(-1);g.dun.exit={x:r.x,z:r.z};g.fx.ring(g.level,r.x,r.z,1.6,{c:0x70c0ff,life:9e5,mode:2,a:1.3})}}
  {const a=Math.random()*6.28;p.pos.set(o.x+Math.sin(a)*1.6,0,o.z+Math.cos(a)*1.6)}g.level.col.push(p.pos,.36,0);p.pos.y=g.level.h(p.pos.x,p.pos.z);p.vel.set(0,0,0);p.inv=2;g.snap=true;g.field.lx=1e9;for(const q of o.E)this.born(q);this.ok=true;this.ui.banner('함께 하기',`${this.names.get(0)||'방장'} 님과 만났어요`)}
 foe(e,q){const[,x,z,up,yaw,hp,fl,a,bk]=q;e.brk=num(bk);if(fl&8&&e.st!='stun')e.t=4;if(hp<e.hp-1)e.a.u.fl.value=Math.max(e.a.u.fl.value,.3);if(hp<e.mhp)e.seen=Math.max(e.seen||0,hp<e.hp?3:0);e.hp=hp;e.net=[x,z,yaw,up];e.frz=fl&1;e.a.u.gk.value=fl&1?0:fl&2?2:1;e.st=fl&4?'idle':fl&8?'stun':'chase';act(e,a)}
 // 손님 쪽 적: 받은 자리로 부드럽게 옮긴다
 updG(e,dt){const g=this.g,n=e.net,a=e.a,k=1-Math.exp(-dt*13);g.aura(e,dt);if(e.st=='stun')e.t-=dt;a.u.fl.value=Math.max(0,a.u.fl.value-dt*5);if(n){const far=Math.hypot(n[0]-e.pos.x,n[1]-e.pos.z)>5;e.pos.x+=(n[0]-e.pos.x)*(far?1:k);e.pos.z+=(n[1]-e.pos.z)*(far?1:k);e.yaw+=wrap(n[2]-e.yaw)*k;e.up=(e.up||0)+(n[3]-(e.up||0))*k;if(e.up<.03)e.up=0}e.pos.y=g.level.h(e.pos.x,e.pos.z)+e.up;const d=D2(g.me.pos,e.pos);a.far(d>13);a.root.visible=d<75;if(!e.frz)a.update(dt);a.root.rotation.y=e.yaw}
 // ---------- 다른 기사 ----------
 mate(id,o){let m=this.mates.get(id);const g=this.g,[x,y,z,yaw,a,st,hp,vx,vz,look,rar,lv]=o.p;if(!m){m={id,mate:true,pos:V(x,y,z),vel:V(),st:'move',yaw,inv:0,sq:-1,here:false,tag:document.createElement('div')};m.tag.className='mt';m.tag.style.color=COL[id];$('#pops').append(m.tag);this.mates.set(id,m)}
  m.name=LINK.cleanName(o.n);m.ep=o.ep;const key=look+'/'+rar+'/'+(o.p[12]|0);if(m.key!=key){m.key=key;m.a?.dispose();m.a=new Actor('hero'+Math.max(1,Math.min(4,look|0)));m.w=rar>5?wieldBff(m.a,Math.min(2,(rar|0)-6)):wield(m.a,JOBS[JOBL[o.p[12]|0]]||JOBS.none,Math.max(0,Math.min(5,rar|0)));m.sq=-1;m.cape||=new Cape(g.scene);m.cape.color(CAPE[id]||capeColor(look)||0x7a1f1c);m.here=false}
  const jump=D2(m.pos,{x,z})>5;m.pos.set(num(x),num(y),num(z));m.vel.set(num(vx),0,num(vz));m.yaw=num(yaw);m.st=st==2?'dead':st==1?'roll':'move';m.hp=num(hp);m.lv=lv;
  if(m.ep!=this.ep){this.hide(m);return}if(!m.here||m.sc!=g.scene){m.here=true;m.sc=g.scene;g.scene.add(m.a.root,m.cape.m);m.a.root.visible=true;m.cape.m.visible=true;m.cape.fresh=true;m.a.root.position.copy(m.pos)}else if(jump){m.a.root.position.copy(m.pos);m.cape.fresh=true}act(m,a);if(Array.isArray(o.F))this.replay(o.F,m)}
 hide(m){m.here=false;m.a?.root.removeFromParent();m.cape?.m.removeFromParent();m.tag.style.opacity=0}
 drop(id){const m=this.mates.get(id);if(!m)return;this.hide(m);m.tag.remove();this.mates.delete(id)}
 hurt(m,d,e,o){if(m.st=='dead')return false;if(m.st=='roll'){if((m.hr||0)<this.g.t){m.hr=this.g.t+.3;this.link.to(m.id,{t:'hurt',r:1,ep:this.ep,d:r2(d),x:r2(e.pos.x),z:r2(e.pos.z)})}return false}if((m.hi||0)>this.g.t)return 0;m.hi=this.g.t+.3;this.link.to(m.id,{t:'hurt',ep:this.ep,d:r2(d),x:r2(e.pos.x),z:r2(e.pos.z),h:o.heavy?1:0});return 1}
 raise(m){snd('heal');if(this.host)this.link.to(m.id,{t:'up'});else this.link.send({t:'up',to:m.id})}
 // ---------- 매 순간 ----------
 tick(dt){const g=this.g,p=g.me,s=g.s;for(const m of this.mates.values())if(m.here){const q=m.a.root;m.pos.addScaledVector(m.vel,dt);const k=1-Math.exp(-dt*14);q.position.lerp(m.pos,k);q.rotation.y+=wrap(m.yaw-q.rotation.y)*Math.min(1,k*1.3);const d=D2(p.pos,q.position);m.a.far(d>16);q.visible=d<90;m.a.update(dt);if(d<25){q.updateMatrixWorld(true);m.cape.update(dt,m.a,m.vel)}m.cape.m.visible=d<25}
  if(this.host&&g.dun&&this.many()){if(g.all().every(q=>q.st=='dead')){this.wipe=(this.wipe||0)+dt;if(this.wipe>3){this.wipe=0;this.ui.toast('모두 쓰러졌다…',4);g.leave()}}else this.wipe=0}
  const hz=(this.host?[...this.names.keys()].some(i=>this.link.relay(i)):this.link.relay)?.22:HZ;this.t+=dt;if(this.t<hz||!this.ok)return;this.t=Math.min(hz,this.t-hz);const F=this.buf.slice(0,70);this.buf=[];
  const me=[r2(p.pos.x),r2(p.pos.y),r2(p.pos.z),r2(p.yaw+(p.spin||0)),an(p.a),p.st=='dead'?2:p.st=='roll'||p.inv>.1?1:0,r2(s.hp/g.d.hp),r2(p.vel.x),r2(p.vel.z),P.look(s.eq.armor),s.eq.weapon?.bff?6+(s.eq.weapon.el||0):s.eq.weapon?.rar||0,s.lv,Math.max(0,JOBL.indexOf(s.job))],o={ep:this.ep,p:me,F,n:this.name()};
  if(this.host){const E=g.en.filter(e=>e.st!='dead').map(e=>[e.nid,r2(e.pos.x),r2(e.pos.z),r2(e.up||0),r2(e.yaw),Math.round(e.hp),(e.frz>0?1:0)|(e.ph2?2:0)|(e.st=='idle'||e.st=='back'?4:0)|(e.st=='stun'?8:0),an(e.a),Math.round(e.brk||0)]);this.link.send({t:'w',E,...o})}else this.link.send({t:'m',...o})}
 // 다른 컴퓨터에서 일어난 효과를 다시 보여 준다
 replay(F,m){const g=this.g,fx=g.fx,p=g.me.pos,far=(x,z)=>Math.hypot(x-p.x,z-p.z),wp=id=>{if(id=='me')return m.w;return g.en.find(e=>'e'+e.nid==id)?.a.wp};
  for(const[k,...a]of F.slice(0,70)){if(k=='a'){const d=far(a[2],a[3]);if(d<45)snd(a[0],a[1]*(1-d/45));if(a[0]=='boom'&&d<12)g.shake=Math.max(g.shake,.28)}
   else if(k=='ring'){if(far(a[0],a[1])<70)fx.ring(g.level,...a)}else if(k=='beam'){if(far(a[0],a[2])<70)fx.beam(...a)}
   else if(k=='flash'||k=='burst'||k=='smoke'){const[q,...r]=a;if(far(q[0],q[2])<45)fx[k](V(...q),...r)}
   else if(k=='trail'){const w=wp(a[0]);if(w)fx.trail(w,a[1],a[2])}else if(k=='end'){const w=wp(a[0]);if(w)fx.endTrail(w)}
   else if(k=='warn'){const e=g.en.find(e=>e.nid==a[0]);if(e)g.warn(e)}else if(k=='say')this.ui.say(a[0]);
   else if(k=='shoot')g.shoot(V(...a[0]),V(...a[1]),{...a[2],from:'x'});else if(k=='meteor')g.meteor(a[0],a[1],a[2],null,0,a[3])}}
 hud(cam,w,h){const v=this._v||=V();for(const m of this.mates.values()){if(!m.here){m.tag.style.opacity=0;continue}v.copy(m.a.root.position);v.y+=2.15;v.project(cam);if(v.z>1||!m.a.root.visible){m.tag.style.opacity=0;continue}m.tag.style.opacity=1;m.tag.style.transform=`translate(${(v.x*.5+.5)*w|0}px,${(-v.y*.5+.5)*h|0}px) translate(-50%,-100%)`;const t=m.name+(m.st=='dead'?' ✚':'');if(m.tt!=t)m.tag.textContent=m.tt=t}
  const k=this.code+[...this.mates.values()].map(m=>m.id+m.name+m.lv+(m.hp*50|0)+m.st+m.here).join();if(k!=this.pk){this.pk=k;$('#party').innerHTML=`<em>방 ${this.code}</em>`+[...this.mates.values()].map(m=>`<div style="--c:${COL[m.id]}"><b>${m.name}</b><small>${m.here?m.st=='dead'?'쓰러짐':'Lv.'+(m.lv|0):'기다리는 중'}</small><u><i style="width:${Math.max(0,Math.min(1,m.hp))*100}%"></i></u></div>`).join('')}}}
