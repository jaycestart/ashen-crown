// 터치 조작: 떠다니는 조이스틱, 단추, 밀어서 시점. 처음 화면을 만지면 켜지고 키보드를 누르면 꺼진다
// 자판을 뗀 윈도우 태블릿은 터치 단추만 켜고 화질은 PC 그대로 둔다
const MT=matchMedia('(hover:none) and (pointer:coarse)').matches;
export const T={on:false,phone:MT&&!/Windows NT|CrOS/.test(navigator.userAgent)};
const $=q=>document.querySelector(q),BT={atk:'⚔️',roll:'',jump:'',bag:'🎒',esc:'☰',tab:'◎'},NAME={atk:'공격',roll:'구르기',jump:'점프',bag:'가방',esc:'메뉴',tab:'대상'};
export function touch({K,ui,game,sound,ready,onMode}){
 const h=$('#hud'),pad=document.createElement('div');pad.id='pad';pad.innerHTML='<div id="stick"><i></i></div>'+Object.keys(BT).map(k=>`<div class="tb" id="t-${k}" data-k="${k}" aria-label="${NAME[k]}"><em>${BT[k]||(k=='roll'?'<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 0 8 8M20 5v7h-7" /></svg>':'<svg viewBox="0 0 24 24"><path d="M5 13l7-7 7 7M5 20l7-7 7 7" /></svg>')}</em><s>${NAME[k]}</s></div>`).join('');h.append(pad);
 [['k0','s0'],['k1','s1'],['k2','s2'],['k6','s3'],['k7','s4'],['k8','s5'],['k3','pot'],['k4','mpot'],['k5','fury'],['mini','map'],['sp','skill'],['act','act']].forEach(([i,k])=>$('#'+i).dataset.k=k);
 const st=$('#stick'),nub=st.firstChild,F=new Map,R=()=>Math.max(44,Math.min(68,Math.min(innerWidth,innerHeight)*.14));
 const mode=v=>{if(T.on==v)return;T.on=v;document.body.classList.toggle('touch',v);if(!v)clear();onMode(v)};
 const stop=()=>{K.on=K.run=false;K.x=K.y=0;st.classList.remove('on')};
 const clear=()=>{for(const f of F.values())f.el?.classList.remove('dn');F.clear();stop();K.roll=false};
 const playing=()=>{const g=game();return ready()&&!ui().scr&&!g.cine?.on&&g.state=='play'};
 const go={bag:()=>ui().pause(0),skill:()=>{const u=ui();if(!game().s.sp&&u.picks())u.perk();else u.pause(1)},map:()=>ui().pause(3),esc:()=>ui().pause(7)};
 const down=e=>{if(window.PV?.isOpen||e.target.closest?.('.pv-bg,.pv-pill'))return;mode(true);sound();if(!playing())return;e.preventDefault();const g=game();
  for(const t of e.changedTouches){const el=t.target.closest?.('[data-k]'),k=el?.dataset.k,f={k,el,x:t.clientX,y:t.clientY,ox:t.clientX,oy:t.clientY,t:performance.now()};
   if(k){el.classList.add('dn');if(go[k]){el.classList.remove('dn');if(g.p.st!='dead'){clear();go[k]()}return}if(k=='roll')K.roll=true;g.press(k=='act'&&g.p.st=='dead'?'atk':k);f.k=k}
   else if(t.clientX<innerWidth*.45&&![...F.values()].some(q=>q.k=='stick')){f.k='stick';const r=R();st.style.setProperty('--r',r+'px');st.style.transform=`translate(${t.clientX}px,${t.clientY}px)`;nub.style.transform='';st.classList.add('on')}
   else f.k='look';F.set(t.identifier,f)}};
 const move=e=>{if(!F.size)return;e.preventDefault();const g=game();for(const t of e.changedTouches){const f=F.get(t.identifier);if(!f)continue;
   if(f.k=='stick'){let x=t.clientX-f.ox,y=t.clientY-f.oy,l=Math.hypot(x,y),r=R();
    // 손가락이 멀리 가면 조이스틱이 따라온다. 끝까지 밀면 달린다
    if(l>r*1.7){const m=(l-r*1.7)/l;f.ox+=x*m;f.oy+=y*m;x-=x*m;y-=y*m;l=r*1.7;st.style.transform=`translate(${f.ox}px,${f.oy}px)`}
    const c=Math.min(1,r/(l||1));nub.style.transform=`translate(${x*c}px,${y*c}px)`;K.on=l>r*.16;K.x=x/r;K.y=-y/r;K.run=l>r*1.3;st.classList.toggle('run',K.run)}
   else if(f.k=='look'||(f.k=='atk'&&Math.hypot(t.clientX-f.ox,t.clientY-f.oy)>16)){const c=g.cam_,k=3.4/Math.min(700,Math.max(innerWidth,innerHeight)*.75);c.yaw-=(t.clientX-f.x)*k;c.pitch=Math.max(-.12,Math.min(.85,c.pitch+(t.clientY-f.y)*k*.7));c.man=1.6}
   f.x=t.clientX;f.y=t.clientY}};
 const up=e=>{for(const t of e.changedTouches){const f=F.get(t.identifier);if(!f)continue;F.delete(t.identifier);f.el?.classList.remove('dn');if(f.k=='stick')stop();if(f.k=='roll')K.roll=false}if(!playing()&&F.size)clear();sound()};
 addEventListener('touchstart',down,{passive:false});addEventListener('touchmove',move,{passive:false});addEventListener('touchend',up);addEventListener('touchcancel',up);
 for(const n of['gesturestart','dblclick','contextmenu'])addEventListener(n,e=>{if(T.on&&!e.target.closest?.('.pv-bg'))e.preventDefault()},{passive:false});
 addEventListener('keydown',e=>{if(e.key!='Unidentified'&&!e.target.closest?.('input,textarea'))mode(false)},true);
 // 메뉴: 줄을 누르거나 아래 단추를 누른다
 $('#menu').addEventListener('click',e=>{const u=ui();if(!T.on||!u.scr||!ready())return;const b=e.target.closest('[data-c]'),i=e.target.closest('[data-i]'),a=e.target.closest('[data-t]');if(b){if(b.dataset.r)u.scr.i=+b.dataset.r;u.key(b.dataset.c)}else if(a)u.tab(+a.dataset.t);else if(i)u.tap(+i.dataset.i);else if(u.scr.cls=='talk')u.key('KeyF')});
 if(MT)mode(true);
 let hold=0;return{clear,tick(dt){if(!T.on||!playing())return;const g=game();if((hold-=dt)<0&&[...F.values()].some(f=>f.k=='atk'&&performance.now()-f.t>260)&&!(g.near&&!g.fighting(6))){hold=.12;g.press('atk')}}}}
