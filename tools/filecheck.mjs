// 묶은 파일이 켜지는지: FILE=1 node tools/shot.mjs tools/filecheck.mjs shots
export default async({ev,wait,shot})=>{for(let i=0;i<30;i++){const s=await ev('(window.AC?(AC.all?"다 켜짐":AC.mk.join(" ")):"AC 없음")+" | "+document.querySelector("#load")?.textContent?.slice(0,60)');if(i%4==0||/다 켜짐/.test(s))console.log(i,s);if(/다 켜짐/.test(s))break;await wait(1500)}await shot('f_boot')}
