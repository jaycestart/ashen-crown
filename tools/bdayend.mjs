// 1월 1일이 지나면 하늘이 원래대로 돌아오는지. 시계만 앞뒤로 돌린다
export default async({ev,shot,wait})=>{let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'통과':'실패',n,x)};for(let i=0;i<160&&!await ev('AC.all');i++)await wait(300);
const at=t=>ev(`Date.now=()=>Date.parse('${t}');0`),sky=s=>ev(`for(let i=0;i<${s*20};i++){AC.step(3);AC.bday.update(.05,false,720,true)}AC.draw();0`);
await at('2027-01-01T23:59:50+09:00');await ev(`AC.hold=true;AC.Acc.user={id:'someone'};AC.start({lv:8,q:4,time:99});AC.ui.perk=()=>{};0`);await sky(4);ok('1월 1일 밤에는 켜져 있음',await ev('AC.bday.k>.9&&AC.bday.w.visible'));
await at('2027-01-02T00:00:01+09:00');await sky(9);await shot('bd_end');ok('1월 2일에는 꺼짐',await ev('AC.bday.k==0&&!AC.bday.w.visible&&!AC.bday.m.visible'));ok('밝기가 원래대로',await ev('Math.abs(AC.r.toneMappingExposure-1.36)<1e-6'),await ev('AC.r.toneMappingExposure'));
await ev(`AC.g.s.eq.weapon={id:9,slot:'weapon',rar:5,lv:60,plus:30,n:'bff forever bro',atk:1200,crit:60,ls:15,fx:'boom',price:999999,bff:1,el:0};AC.g.s.bff=1;AC.P.save(AC.g.s);AC.start(AC.P.load());AC.step(60);0`);ok('받은 검은 남음',await ev('AC.g.s.eq.weapon.bff==1&&AC.g.d.atk>4000'));console.log('실패',bad)}
