// 특성·축복·전설 장비가 함께 쓰는 효과, 정예 적의 성질, 현상금 목록
import {WB2,WBE2,DUN2} from './mobs.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
export const EFF={
 might:{k:'⚔️',n:'괴력',d:l=>`공격력 +${10*l}%`},vigor:{k:'❤️',n:'강골',d:l=>`최대 체력 +${12*l}%`},keen:{k:'🎯',n:'급소 찌르기',d:l=>`치명타 확률 +${6*l}%`},haste:{k:'⏱️',n:'빠른 시전',d:l=>`스킬 재사용 시간 -${10*l}%`},swift:{k:'👢',n:'바람 걸음',d:l=>`이동 속도 +${7*l}%`},leech:{k:'🩸',n:'피의 갈증',d:l=>`준 피해의 ${2*l}% 만큼 체력 회복`},
 boom:{k:'💥',n:'폭발',d:l=>`처치한 적이 터져 주위에 ${90+50*l}% 피해`},chain:{k:'⚡',n:'번개 사슬',d:l=>`때릴 때 ${10+6*l}% 확률로 번개가 주위 둘에게 튄다`},flame:{k:'🔥',n:'불타는 발자국',d:l=>`구른 자리에 불길이 남아 ${25+20*l}% 피해를 거듭 준다`},frozen:{k:'❄️',n:'얼어붙은 칼날',d:l=>`치명타가 ${15+12*l}% 확률로 적을 얼린다`},echo:{k:'🌙',n:'검기',d:l=>`세 번째 베기에서 검기가 나가 ${60+35*l}% 피해`},
 thorn:{k:'🌵',n:'가시 갑옷',d:l=>`맞으면 주위 적에게 ${70+50*l}% 피해`},hunter:{k:'💀',n:'강적 사냥꾼',d:l=>`보스와 정예에게 주는 피해 +${15*l}%`},rage:{k:'👑',n:'들끓는 피',d:l=>`분노가 ${35*l}% 더 빨리 찬다`},riposte:{k:'🗡️',n:'받아치기',d:l=>`완벽 회피 뒤 반격 피해 +${50*l}%`},soul:{k:'👻',n:'영혼 흡수',d:l=>`처치할 때 체력 ${2+l}%와 마나 ${4*l} 회복`},greed:{k:'💰',n:'황금 손',d:l=>`적이 떨어뜨리는 골드 +${30*l}%`},last:{k:'🕯️',n:'꺼지지 않는 불',max:1,d:()=>'쓰러질 피해를 한 번 버틴다 (90초마다)'}};
// 장비에 붙는 것: 숫자만 올리는 효과는 빼고 눈에 보이는 것만
export const GEAR=['boom','chain','flame','frozen','echo','thorn','hunter','rage','riposte','soul','greed','last'];
export const effs=s=>{const E={},add=(k,n=1)=>{if(EFF[k])E[k]=(E[k]||0)+n};for(const k in s.perk||{})add(k,s.perk[k]);for(const k of s.bl||[])add(k);for(const i of Object.values(s.eq||{}))if(i?.fx)add(i.fx);return E};
export const picks=s=>Math.floor(Math.min(40,s.lv)/2)-Object.values(s.perk||{}).reduce((a,b)=>a+b,0);
export const offer=(s,n=3)=>{const E=s.perk||{},L=Object.keys(EFF).filter(k=>(E[k]||0)<(EFF[k].max||3)),o=[];while(o.length<n&&L.length)o.push(L.splice(Math.floor(R()*L.length),1)[0]);return o};
export const ELITE={swift:{n:'질풍의',c:0x7fffb0,sp:1.45},fire:{n:'불타는',c:0xff6a20},frost:{n:'얼음의',c:0x70d0ff},vamp:{n:'피에 굶주린',c:0xff3050},giant:{n:'거대한',c:0xffc040,s:1.3,hp:1.3},call:{n:'망자를 부르는',c:0xb060ff}};
export const elT=(T,el)=>{const A=ELITE[el];if(!A||T.k=='boss')return T;return Object.assign(Object.create(T),{n:A.n+' '+T.n,hp:T.hp*2.7*(A.hp||1),atk:T.atk*1.15,s:(T.s||1)*(A.s||1.14),sp:T.sp*(A.sp||1)})};
export const elite=()=>pick(Object.keys(ELITE));
// 필드 보스
export const WB=[{id:'butcher',x:134,z:50,lv:4},{id:'grom',x:60,z:-11,lv:9},{id:'widow',x:-140,z:-144,lv:13},...WB2];
export const WBE={butcher:{n:'도살자 하르켄',m:'bandit',w:'sword',hp:11,atk:1.25,sp:4.2,k:'boss',s:1.6,c:0xff4020,wb:1,mv:[['leap','charge'],['combo','slam','combo','charge']],say:'"고기가 제 발로 걸어왔군!"'},grom:{n:'파괴자 그롬',m:'orcB',w:'axe',hp:14,atk:1.35,sp:3.8,k:'boss',s:1.95,c:0xffa020,wb:1,mv:[['charge','leap','meteor'],['slam','quake2','combo','charge']],say:'"부순다! 다 부순다!"'},widow:{n:'서리 군주 이르사',m:'dead',w:'sword',hp:16,atk:1.4,sp:4.4,k:'boss',s:1.55,c:0x60c8ff,wb:1,mv:[['dash','wave','spikes'],['combo3','dash','slam','spikes','swords']],say:'"이 고개를 넘은 자는 없다."'},thief:{n:'보물 도둑',m:'bandit',w:'sword',hp:1.7,atk:0,sp:6.6,k:'flee',x:1},...WBE2};
const NM={bandit:'도적',skel:'해골 병사',orc:'오크 전사',dead:'망자 기사',mage:'어둠 술사',skelK:'해골 근위병'};
// 현상금: 끝나면 저절로 보상을 받고 새것으로 바뀐다
export function bounty(s,have=[]){const lv=s.lv,L=[],a=(t,k,c,n,m=1,min=1)=>{if(lv>=min&&!have.some(b=>b.t==t&&b.k==k))L.push({t,k,c,q:0,n,m})};
 a('kill','bandit',8,'도적 8명 쓰러뜨리기',.8);a('kill','skel',10,'해골 병사 10구 쓰러뜨리기',1);a('kill','orc',8,'오크 전사 8마리 쓰러뜨리기',1,5);a('kill','dead',8,'망자 기사 8명 쓰러뜨리기',1.1,8);a('elite',0,lv<6?2:4,`정예 적 ${lv<6?2:4}마리 쓰러뜨리기`,1.4,3);a('perfect',0,8,'완벽 회피 8번 하기',.9);a('exec',0,3,'처형 3번 하기',1.2,3);a('event',0,2,'돌발 사건 2번 해결하기',1.4);a('chest',0,3,'던전 상자 3개 열기',1);a('wave',0,6,'투기장 물결 6번 막아 내기',1.3,3);
 a('clear','crypt',1,'잊힌 지하묘지 깨기',1.5,3);if(s.won?.crypt)a('clear','mine',1,'불타는 광맥 깨기',1.6,7);if(s.won?.mine)a('clear','gate',1,'잿빛 왕의 전당 깨기',1.8,11);for(const k in DUN2)if(lv>=DUN2[k].lv&&lv<DUN2[k].lv+14)a('clear',k,1,DUN2[k].n+' 깨기',1.8);if(lv>9)a('hunt',0,25,'바깥 사냥터 괴물 25마리 쓰러뜨리기',1.4);for(const w of WB)a('wb',w.id,1,WBE[w.id].n+' 쓰러뜨리기',2,w.lv);return pick(L)}
export const bGold=(s,b)=>Math.round((60+26*s.lv)*b.m),bXp=(s,b)=>Math.round((22+11*s.lv)*b.m);
export const ARENA=8,arLv=i=>4+i*4;
