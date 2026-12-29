// 새 지역의 괴물·보스·던전. 몸은 있던 것을 빛깔(tn)과 크기만 바꿔 다시 써서 가볍다
const M=(n,m,w,hp,atk,sp,k,tn,o={})=>({n,m,w,hp,atk,sp,k,tn,...o});
export const MOBS={
 fox:M('금빛 숲 사냥꾼','banditA','bow',.75,.85,3.4,'bow',[1.7,1.1,.5]),raider:M('도적 두목','bandit','sword',1.5,1.05,3.8,'heavy',[1.5,.7,.5],{s:1.16}),
 drown:M('물에 잠긴 병사','skel','sword',.95,.95,3,'melee',[.55,.95,.6],{bone:1,und:1}),bogA:M('늪의 궁수','skelA','bow',.7,.9,2.9,'bow',[.55,.95,.6],{bone:1,und:1}),witch:M('늪의 주술사','mage','staff',.9,1.15,2.7,'mage',[.7,1.5,.7],{c:0x60ff80}),bogorc:M('늪 오크','orc','axe',1.6,1.1,3.3,'heavy',[.6,1,.55],{s:1.18}),
 guardK:M('묘지기 병사','skelK','axe',1.5,1.1,2.9,'heavy',[.8,.8,1.05],{bone:1,s:1.1,und:1}),guardA:M('묘원 궁수','skelA','bow',.75,.95,3,'bow',[.8,.8,1.1],{bone:1,und:1}),grave:M('되살아난 기사','dead','sword',1.6,1.1,3.6,'melee',[1.1,.95,.8],{s:1.05,und:1}),wight:M('묘원의 망령','mage','staff',.95,1.2,2.9,'mage',[.8,.9,1.4],{c:0x90a0ff,und:1}),
 redorc:M('붉은 오크','orc','axe',1.5,1.1,3.7,'heavy',[1.9,.7,.5],{s:1.14}),redorcB:M('붉은 오크 투사','orcB','axe',2,1.25,3.5,'heavy',[1.7,.7,.55],{s:1.24}),shaman:M('오크 주술사','mage','staff',1,1.2,2.8,'mage',[2,.8,.6],{c:0xff5030}),
 sandK:M('모래 병사','skel','sword',1.1,1.05,3.3,'melee',[1.5,1.1,.55],{bone:1,und:1}),sandA:M('모래 궁수','skelA','bow',.8,1,3.1,'bow',[1.5,1.1,.55],{bone:1,und:1}),sandB:M('신전 파수꾼','skelK','axe',1.8,1.2,3,'heavy',[1.8,1.3,.5],{bone:1,s:1.2,und:1}),priestS:M('태양 사제','mage','staff',1,1.25,2.8,'mage',[3.4,2.4,1],{c:0xffc040}),
 frostK:M('서리 기사','dead','sword',1.7,1.15,3.7,'melee',[.75,1,1.4],{s:1.07}),frostA:M('서리 궁수','banditA','bow',.85,1.05,3.4,'bow',[.7,1,1.6]),jarl:M('봉우리 전사','orcB','axe',2,1.25,3.5,'heavy',[.8,1,1.5],{s:1.2}),iceM:M('눈보라 술사','frost','staff',1,1.25,2.8,'mage',[1.2,1.4,1.8],{c:0x60d0ff}),
 iceK:M('얼음 망자','dead','sword',1.8,1.2,3.8,'melee',[.6,1.25,1.9],{s:1.1,und:1}),iceA:M('얼음 궁수','skelA','bow',.85,1.1,3.1,'bow',[.7,1.2,1.7],{bone:1,und:1}),icegol:M('얼음 골렘','ice','',2.6,1.3,2.5,'heavy',[1,1.1,1.2],{s:1.5,fist:1}),
 emberK:M('잿불 기사','dead','sword',1.9,1.2,3.9,'melee',[1.7,.6,.4],{s:1.1}),emberM:M('화염 술사','mage','staff',1.05,1.3,2.9,'mage',[2.4,.7,.4],{c:0xff6a20}),emberA:M('잿불 궁수','skelA','bow',.9,1.1,3.2,'bow',[1.2,.6,.45],{bone:1,und:1}),emberB:M('화염 투사','orcB','axe',2.2,1.3,3.6,'heavy',[1.5,.5,.35],{s:1.26}),lavagol:M('용암 골렘','golem','',2.7,1.35,2.5,'heavy',[1,1,1],{s:1.5,fist:1}),
 shade:M('공허의 그림자','dead','sword',2,1.3,4.1,'melee',[.75,.45,1.5],{s:1.1,und:1}),voidM:M('공허 술사','mage','staff',1.2,1.35,3,'mage',[1.3,.7,2.2],{c:0xb060ff})};
const B=(n,m,w,hp,atk,sp,s,c,tn,far,near,say,o={})=>({n,m,w,hp,atk,sp,k:'boss',hard:1.45,s,c,tn,mv:[far.split(' '),near.split(' ')],say,...o});
for(const k in MOBS)MOBS[k].hard=1;
export const BOSS2={
 raven:B('도적왕 카르온','bandit','sword',15,1.25,4.8,1.4,0xffb040,[.7,.6,.6],'dash blink','combo3 spin dash fan','"이 숲의 금은 전부 내 것이다!"'),
 moira:B('늪의 마녀 모르가','mage','staff',15,1.3,3.4,1.55,0x60ff80,[.7,1.6,.7],'nova rain pools','pools nova blink summon','"늪이 널 삼키기를 기다렸단다."',{sm:['drown','bogA']}),
 osric:B('묘원의 대왕 오스릭','skelK','axe',18,1.35,3.5,1.9,0x9fb0ff,[1.1,1.1,1.4],'leap spikes rain','slam combo summon quake2','"왕의 잠을 깨운 대가를 치러라."',{bone:1,und:1,sm:['guardK','guardA']}),
 urgash:B('대족장 우르가쉬','orcB','axe',20,1.4,3.9,2.05,0xff5030,[1.8,.6,.45],'charge leap meteor','slam combo quake2 spin','"피다! 협곡을 피로 채워라!"'),
 neferu:B('태양왕 네페르','king','great',20,1.4,3.6,1.85,0xffd040,[1.7,1.2,.45],'wave rain swords','combo nova summon slam','"태양은 지지 않는다. 너만 질 뿐."',{bone:1,und:1,sm:['sandK','sandA']}),
 volk:B('서리 간수 볼크','dead','sword',21,1.4,4.5,1.7,0x60c8ff,[.7,1.1,1.7],'dash wave spikes','combo3 spin slam nova','"이 감옥에서 나간 자는 없다."'),
 hrim:B('얼음 거인 흐림','ice','',23,1.45,2.9,2.5,0x50d0ff,[1,1.1,1.25],'rain charge spikes','slam2 punch quake nova','흐림이 울부짖자 천장에서 얼음이 떨어진다!'),
 ignar:B('화염 군주 이그나르','ash','great',24,1.45,4.6,1.6,0xff5010,[1.6,.5,.35],'dash meteor wave rain','combo combo3 spin swords nova','"모든 것은 재로 돌아간다."'),
 nihil:B('공허의 왕 니힐','ash','great',28,1.5,4.9,1.7,0xb060ff,[.7,.5,1.8],'blink nova rain wave','combo3 spin blink swords pools nova','"왕관은 처음부터 비어 있었다."',{und:1})};
export const WB2=[{id:'gruk',x:-268,z:368,lv:11},{id:'colossus',x:284,z:300,lv:17},{id:'khamsin',x:356,z:120,lv:21},{id:'jotun',x:-300,z:-356,lv:25},{id:'cinder',x:300,z:-392,lv:34}];
export const WBE2={
 gruk:B('늪의 폭군 그룩','orc','axe',13,1.35,3.6,2.1,0x60ff60,[.5,1.1,.5],'leap charge pools','slam combo pools quake2','"진흙 속에 묻어 주마!"',{wb:1}),
 colossus:B('협곡의 거상','golem','',16,1.4,2.8,2.6,0xff6a30,[1.7,.8,.55],'meteor charge','slam2 punch quake','협곡의 바위가 일어선다!',{wb:1}),
 khamsin:B('모래폭풍 캄신','mage','staff',14,1.4,4,1.7,0xffc040,[3.2,2.3,1],'rain nova wave','blink nova pools rain','"모래가 네 이름을 지울 것이다."',{wb:1}),
 jotun:B('봉우리의 요툰','ice','',18,1.45,3,2.7,0x60c8ff,[.9,1,1.3],'charge rain spikes','slam2 punch quake nova','요툰의 포효에 눈사태가 인다!',{wb:1}),
 cinder:B('잿불의 기사 신더','ash','great',19,1.5,4.7,1.6,0xff7020,[1.8,.8,.5],'dash wave meteor','combo combo3 spin dash','"불꽃이여, 나를 먹어라!"',{wb:1})};
const D=(n,lv,prop,wall,floor,pil,fire,amb,fog,mobs,boss,desc,o={})=>({n,lv,prop,wall,floor,pil,fire,amb,fog,mobs,boss,desc,...o});
export const DUN2={
 den:D('도적왕의 소굴',6,'den','rock','dirt','wood',0xffa040,0xa88a68,0x140f0a,['bandit','fox','raider','raider'],'raven','도적왕이 금을 쌓아 두고 웃고 있다',{ft:0xffffff}),
 temple:D('가라앉은 사원',10,'swamp','moss','moss','moss',0x60ff90,0x4a7a5c,0x07120c,['drown','bogA','witch','bogorc'],'moira','초록 불빛 속에서 마녀가 노래한다',{wt:0xb0d0b0}),
 tomb:D('왕들의 무덤',14,'tomb','brick','floor','brick',0x9fb0ff,0x606a8a,0x0a0b12,['grave','guardA','guardK','wight'],'osric','열두 왕 가운데 하나가 눈을 떴다'),
 fort:D('붉은 요새',17,'den','brick','dirt','wood',0xff5030,0x8a5a4a,0x140806,['redorc','redorcB','shaman','redorcB'],'urgash','북소리가 멈추지 않는다',{wt:0xe0a088,ft:0xf0b090}),
 sand:D('태양 신전',21,'sand','plaster','floor','plaster',0xffc040,0xa08858,0x1a1408,['sandK','sandA','priestS','sandB'],'neferu','모래 아래에서 태양왕이 깨어났다',{wt:0xd8b880,ft:0xf0d8a0}),
 prison:D('서리 감옥',25,'ice','brick','floor','brick',0x70b8ff,0x5a7a9a,0x081018,['frostK','frostA','iceM','jarl'],'volk','얼어붙은 쇠창살 너머로 발소리가 들린다',{wt:0xb8d0e8,ft:0xc0d8f0}),
 glacier:D('얼음 심장부',29,'ice','rock','snow','rock',0x60d8ff,0x6a90b0,0x0a1822,['iceK','iceA','iceM','icegol'],'hrim','산의 심장이 얼음 속에서 뛴다',{wt:0xa8d0f0,ft:0x9ab4c8}),
 abyss:D('화염 심연',33,'lava','rock','lava','brick',0xff5010,0xb86048,0x1c0804,['emberK','emberA','emberM','lavagol'],'ignar','끝없이 타오르는 옥좌',{wt:0xb09088}),
 rift:D('공허의 틈',38,'void','lava','floor','brick',0xb060ff,0x9070c8,0x0e081a,['shade','voidM','shade','voidM'],'nihil','왕관이 태어난 곳. 돌아온 이가 없다',{wt:0x9080c0,ft:0x9a88c8})};
