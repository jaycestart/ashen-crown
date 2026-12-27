// RIFTARC 통합 계정: 기사 기록을 계정에 저장한다. 로그인 창과 서버 일은 포털의 account.js 가 맡고, 인터넷이 없으면 이 기기에만 저장한다
import * as P from './rpg.js';
import {T} from './touch.js';
const SRC=(/^(jaycestart\.github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname)?'':'https://jaycestart.github.io')+'/riftarc/account.js?v=2';let p=null;
// swap: 기록이 통째로 바뀌었을 때, change: 로그인 상태가 바뀌었을 때
export const account=({swap,change}={})=>p||(p=new Promise((ok,no)=>{const s=document.createElement('script');s.src=SRC;s.onload=ok;s.onerror=()=>{p=null;s.remove();no(Error('net'))};document.head.append(s)}).then(()=>{const PV=window.PV,get=()=>P.load()||{};
 // 흐른 시간이나 체력만 달라진 것은 새 기록으로 치지 않는다
 const mark=()=>{const{time,hp,mp,...o}=get();return JSON.stringify(o)};let last=mark();
 const put=d=>{P.put(d?.v==1?d:null);last=mark();swap()};
 const S=PV.sync('ashencrown',{name:'잿빛 왕관',get,set:put,played:d=>d.lv>1||d.xp>0||d.q>0,sum:d=>d.v?`레벨 ${d.lv}, 골드 ${(d.gold||0).toLocaleString()}, 퀘스트 ${Math.min(d.q||0,P.QUEST.length)}/${P.QUEST.length}`:'기사 없음',reset:()=>put(null)});
 P.onSave.f=()=>{const n=mark();if(n!=last){last=n;S.touch()}};PV.on(change);
 // 고르는 창도 마우스 없이 쓸 수 있게 알려 준다
 setInterval(()=>{const b=document.querySelector('.pv-two');if(b&&!b.nextSibling){const e=document.createElement('p');if(T.on)return;e.textContent='Tab 으로 고르고 Enter 로 결정';b.after(e)}},200);
 return PV}));
