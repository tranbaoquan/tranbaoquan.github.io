/* Giao diện Tết cho sảnh và mọi trò. Hết Tết: đổi BAT thành false là tất cả về như cũ.
   Trò nào vẽ bằng canvas thì hỏi window.TET để đổi màu. */
(() => {
  const BAT = true, TET = Date.UTC(2027, 1, 6) - 7 * 3600e3; // mùng 1 Đinh Mùi, giờ Việt Nam
  if (!BAT) return;
  const MAU = { k: '#4a0f14', p: '#ff8fb0', P: '#e0527f', w: '#fff1f4', y: '#ffd23d', Y: '#e8960f', r: '#d8262f', R: '#9c1420', g: '#4f9c3a', G: '#2f6b2a', n: '#7a4a2a', N: '#54301c', c: '#fff8ea', C: '#e6d3b8', o: '#ffb43d' };
  const DAO = ['..pp...', '.pppp..', 'pppPppp', 'ppPyPpp', '.pPPpp.', '.pppppp', '..p..pp'], MAI = ['..yy...', '.yyyy..', 'yyyYyyy', 'yyYrYyy', '.yYYyy.', '.yyyyyy', '..y..yy'];
  const NU = ['.P.', 'pPp', '.p.'], NUM = ['.y.', 'yYy', '.y.'];
  const DEN = ['......kk......', '......yy......', '...kkkkkkkk...', '..kyyyyyyyyk..', '.krrRrrrrRrrk.', 'krrRrrrrrrRrrk', 'krrRrryyrrRrrk', 'krrRryyyyrRrrk', 'krrRryyyyrRrrk', 'krrRrryyrrRrrk', 'krrRrrrrrrRrrk', '.krrRrrrrRrrk.', '..kyyyyyyyyk..', '...kkkkkkkk...', '.....y..y.....', '.....y..y.....', '.....r..r.....', '.....r..r.....', '.....r..r.....'];
  const BANH = ['kkkkkkkkkkkkkk', 'kgggcggggcgggk', 'kgGgcgGggcgGgk', 'kgggcggggcgggk', 'kcccccccccccck', 'kgggcggggcgggk', 'kgGgcgGggcgGgk', 'kgggcggggcgggk', 'kcccccccccccck', 'kgggcggggcgggk', 'kgGgcgGggcgGgk', 'kGGGcGGGGcGGGk', 'kkkkkkkkkkkkkk'];
  const DE = ['...kk....kk.........', '..kYYk..kYYk........', '..kYkkkkkkYk........', '.kkkcccccckkk.......', 'kCCkcccccckCCk......', '.kkkckccckckk.......', '...kckccckck..kkkk..', '...kccccccckkkcccck.', '...kccppcccccccccckk', '....kcccckccccccccck', '.....kcckrrcccccccck', '.....kCCkrycccccccck', '......kk.kcccccccck.', '.........kcckkkkcck.', '.........kcck..kcck.', '.........kkkk..kkkk.'];
  const svg = (w, h, o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${o.join('')}</svg>`;
  const o = (rows, X = 0, Y = 0) => rows.flatMap((r, y) => [...r.matchAll(/([^.])\1*/g)].map(m => `<path fill="${MAU[m[1]]}" d="M${X + m.index} ${Y + y}h${m[0].length}v1h-${m[0].length}z"/>`));
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const hinh = rows => svg(rows[0].length, rows.length, o(rows));
  // Cành hoa ở góc: thân gấp khúc rồi gắn hoa lên
  const canh = (hoa, nu) => {
    const out = [], ve = (x, y, x2, y2, d) => { const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y)); for (let i = 0; i <= n; i++) { const a = Math.round(x + (x2 - x) * i / n), b = Math.round(y + (y2 - y) * i / n); out.push(`<path fill="${MAU.N}" d="M${a} ${b}h${d}v${d}h-${d}z"/>`); } };
    ve(0, 3, 14, 6, 2); ve(14, 6, 27, 3, 2); ve(27, 3, 40, 6, 1); ve(8, 5, 11, 15, 1); ve(11, 15, 9, 24, 1); ve(20, 5, 24, 11, 1); ve(0, 14, 5, 22, 1);
    for (const [x, y] of [[-2, 0], [9, 2], [20, -1], [31, 2], [6, 11], [-3, 12], [21, 9]]) out.push(...o(hoa, x, y));
    for (const [x, y] of [[40, 5], [17, 7], [8, 23], [4, 21], [28, 9], [15, 1]]) out.push(...o(nu, x, y));
    return svg(44, 28, out);
  };
  const veCv = (rows, z = 1) => { const c = document.createElement('canvas'); c.width = rows[0].length * z; c.height = rows.length * z; const g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((m, x) => { if (MAU[m]) { g.fillStyle = MAU[m]; g.fillRect(x * z, y * z, z, z); } })); return c; };
  window.TET = { dao: veCv(DAO), mai: veCv(MAI), MAU };

  const nenHoa = url(svg(48, 48, [`<g opacity=".16">`, ...o(MAI, 4, 5), ...o(MAI, 28, 29), `</g>`]));
  const lung = url(svg(16, 16, [`<path fill="#b3262e" d="M0 0h16v16H0z"/>`, ...o(MAI, 1, 1), ...o(MAI, 9, 9)]));
  const ten = location.pathname.split('/')[1];
  const nen = { casino: '#8f1522', sam: '#8a1a3c', poker: '#9a1f1c', bacay: '#7a1428', quan: '#9c2c1a', ngua: '#b0232c', tau: '#861624', caro: '#ab1e2a' }[ten] || '#b01c28';
  const css = document.createElement('style');
  css.textContent = `
html.tet body{background:${nen} ${nenHoa} 0 0/144px 144px}
.tet-b,.tet-f{position:fixed;inset:0;overflow:hidden;pointer-events:none}.tet-b{z-index:-1}.tet-b.tren{z-index:auto}.tet-f{z-index:3}
.tet-f i,.tet-b i{position:absolute;background:center/100% 100% no-repeat;image-rendering:pixelated}
.tet-f .c{top:0;width:88px;height:56px}.tet-f .c1{left:0;background-image:${url(canh(DAO, NU))}}.tet-f .c2{right:0;background-image:${url(canh(MAI, NUM))};transform:scaleX(-1)}
.tet-f .d{top:-4px;width:56px;height:76px;background-image:${url(hinh(DEN))};transform-origin:50% 0;animation:tet-du 3.2s ease-in-out infinite alternate;display:none}
.tet-b i{top:-20px;width:14px;height:14px;animation:tet-roi 12s linear infinite}.tet-b i:nth-child(odd){background-image:${url(hinh(DAO))}}.tet-b i:nth-child(even){background-image:${url(hinh(MAI))}}
@keyframes tet-roi{to{transform:translate(70px,calc(100vh + 40px)) rotate(360deg)}}
@keyframes tet-du{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
html.tet-trong body:not(:has(#menu:not([hidden]),#panel:not([hidden]))) :is(.tet-b,.tet-f){display:none}
@media(min-width:760px) and (min-height:560px){.tet-f .c{width:264px;height:168px}.tet-f .d{display:block}.tet-f .d1{left:calc(50% - 330px)}.tet-f .d2{right:calc(50% - 330px)}.tet-b i{width:21px;height:21px}}
@media(max-height:480px){.tet-f .c{width:66px;height:42px}}
@media(prefers-reduced-motion:reduce){.tet-b{display:none}.tet-f .d{animation:none}}
/* sảnh, casino */
html.tet main>header{position:relative;color:#ffe08a}html.tet main>header p,html.tet h1{text-wrap:balance}
html.tet #games a{background:#fff8ea;border-color:#4a0f14;box-shadow:0 5px 0 #4a0f14}html.tet #games a:hover{box-shadow:0 7px 0 #4a0f14}html.tet #games a:active{box-shadow:0 1px 0 #4a0f14}html.tet #games img{border-color:#4a0f14}
html.tet #app{color:#ffe9b0}html.tet #app button{background:#ffc83d;color:#4a0f14}
.tet-s{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:0 0 18px}.tet-s i{width:60px;height:48px;background:${url(hinh(DE))} center/100% 100%}.tet-s i+i{width:42px;height:39px;background-image:${url(hinh(BANH))}}
.tet-s span{background:#ffc83d;color:#4a0f14;border:3px solid #4a0f14;padding:3px 12px 4px;line-height:1.05}
html.tet.tet-sanh main{padding-top:64px}@media(min-width:760px){html.tet.tet-sanh main{padding-top:120px}html.tet.tet-sanh .d{display:none}}
/* trò có bàn */
html.tet #menu{border:10px solid #6f0d17}html.tet :is(.panel,#menu .card){background:#fff8ea;border-color:#4a0f14;box-shadow:inset 0 0 0 4px #ffc83d,0 7px 0 #4a0f14}
html.tet.tet-ban #status{background:#4a0f14;color:#ffe08a}html.tet.tet-ban #ev{color:#fff}html.tet.tet-ban .hole{border-color:#ffffff90}
html.tet :is(.back,.card.back){background:${lung} center/24px 24px}
html.tet #top:has(>.who){background:#b3262e;color:#fff}html.tet #top .who.on{color:var(--ink)}html.tet #top .who{color:#fff}
/* trò vẽ bằng canvas */
html.tet.tet-ve body:has(#pause:not([hidden])) .tet-f{display:none}html.tet.tet-ve body:has(#panel:not([hidden])):has(#pause[hidden]) #score{visibility:hidden}
html.tet #panel{background:#fff8ea;color:#4a0f14;border-color:#4a0f14;box-shadow:inset 0 0 0 4px #ffc83d,0 6px 0 #4a0f14}
html.tet #panel :is(#go,.main,.tabs .on){background:#c8232c;color:#fff}html.tet #hud:has(#hp),html.tet.tet-quyt #hud{background:#7d1019;border-bottom-color:#ffc83d}
`;
  document.head.append(css);
  const goc = document.documentElement; goc.classList.add('tet'); if (ten === 'quyt') goc.classList.add('tet-quyt');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', nen);
  const the = (cls, n) => { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = n; return e; };
  addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('menu'), panel = document.getElementById('panel'), b = the('tet-b', Array.from({ length: 10 }, (_, i) => `<i style="left:${(i * 37 + 4) % 97 - 8}%;animation-duration:${9 + i * 7 % 6}s;animation-delay:-${i * 5 % 13}s"></i>`).join(''));
    const f = the('tet-f', '<i class="c c1"></i><i class="c c2"></i><i class="d d1"></i><i class="d d2"></i>');
    if (menu || panel) goc.classList.add('tet-trong', menu ? 'tet-ban' : 'tet-ve'); else goc.classList.add('tet-sanh');
    if (panel) { b.classList.add('tren'); panel.before(b); } else document.body.prepend(b);
    document.body.append(f);
    const dau = document.querySelector('main>header');
    if (dau && ten === '') {
      const con = Math.ceil((TET - Date.now()) / 864e5), s = the('tet-s', '<i></i><i></i><span></span>'); s.removeAttribute('aria-hidden');
      s.lastChild.textContent = con > 0 ? `Còn ${con} ngày nữa là Tết` : 'Chúc mừng năm mới!'; dau.append(s);
      dau.querySelector('p').textContent = 'Tết này làm vài ván.';
    }
  });
})();
