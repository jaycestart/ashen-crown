# 잿빛 왕관

키보드로도, 휴대폰·태블릿 터치로도 즐기는 3D 액션 RPG. https://jaycestart.github.io/ashen-crown/

- three.js (MIT, `vendor/`). 사람 모델과 동작은 Quaternius (CC0)를 고쳐서 사용
- 땅·돌·나무 질감은 Poly Haven (CC0) 사진으로 만든다: `python art/mats.py` → `assets/mat_*.webp`
- `node build.mjs` 로 한 파일짜리 `play.html` 을 만든다
- 시험: `node tools/shot.mjs tools/keys.mjs shots index.html`

## 친구와 함께 하기

제목 화면이나 Esc 메뉴의 "친구"에서 방을 만들고 번호를 알려 주면 네 명까지 함께 한다. 방장이 적을 움직인다(`src/coop.js`), 연결은 `src/link.js`.
시험: `node tools/net.mjs tools/coop.mjs shots 2` (`DUN=crypt|mine|gate`, `Q=?net=relay`, `URL=주소`)
