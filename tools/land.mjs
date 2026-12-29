// 땅을 정하는 코드가 바뀌었는지 알아보는 지문
import fs from 'fs';import {createHash} from 'crypto';import path from 'path';const R=path.resolve(import.meta.dirname,'..');
export const landHash=()=>{const rd=f=>fs.readFileSync(path.join(R,f),'utf8').replace(/\r/g,''),w=rd('src/world.js'),r=rd('src/realm.js');return createHash('sha1').update(w.slice(0,w.indexOf('this.hTex='))+r.slice(0,r.indexOf('const T={'))).digest('hex')};
