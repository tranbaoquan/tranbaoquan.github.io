/* Bảng xếp hạng dùng chung cho các trò. Điểm cất ở Google Sheet, xem D:\tro-choi\bxh\Code.gs */
window.BXH = (() => {
  const API = location.hostname === 'localhost' ? '/api' : 'https://script.google.com/macros/s/AKfycbxMPfpLq8SNxXISdYousM4b-3Rwz_hsWquUJOwp4iOJQJKofW_TVLviIchTlRLyT5WbVg/exec';
  const TOP = 10, mmss = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
  const SHOW = { vanphong: mmss, jewel: n => n.toLocaleString('vi'), flappy: n => String(n) };
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const tidy = s => typeof s === 'string' ? [...s.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').replace(/^[\s=+\-@']+/, '')].slice(0, 12).join('').trim() : '';
  const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== '') e.textContent = text; return e; };
  const button = (text, fn) => { const b = el('button', '', text); b.type = 'button'; b.onclick = fn; return b; };
  let data = null, loading = null;

  async function ask(body) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000);
    try {
      // không đặt header để trình duyệt khỏi hỏi trước (Google không trả lời câu hỏi đó)
      const r = await fetch(API, { signal: stop.signal, ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}) }), d = await r.json();
      if (!r.ok || !d || d.error) throw new Error(d?.error || 'http');
      for (const g in SHOW) d[g] = (Array.isArray(d[g]) ? d[g] : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[1] > 0).slice(0, TOP);
      return data = d;
    } finally { clearTimeout(t); }
  }
  const top = () => !API ? Promise.reject(new Error('off')) : loading ||= ask().finally(() => { loading = null; });
  const hold = (g, n, s) => { const w = get('bxh-cho') || {}; if (!(w[g]?.s >= s)) { w[g] = { n, s }; set('bxh-cho', w); } };
  async function send(g, n, s) { // gửi hỏng thì cất lại, lần sau mở trò gửi tiếp
    hold(g, n, s);
    const d = await ask({ g, n, s }), now = get('bxh-cho') || {};
    if (now[g] && now[g].s <= s) { delete now[g]; set('bxh-cho', Object.keys(now).length ? now : null); }
    return d;
  }
  if (API) (async () => { const w = get('bxh-cho') || {}; for (const g in w) if (SHOW[g]) try { await send(g, w[g].n, w[g].s); } catch {} })();

  function table(g, mine) {
    const list = data?.[g] || []; if (!list.length) return el('p', '', 'Chưa có ai. Bạn mở hàng đi!');
    const t = el('table'); t.append(el('caption', '', 'Top 10'));
    list.forEach(([n, s], i) => { const tr = el('tr', mine && n.toLowerCase() === mine.toLowerCase() ? 'me' : ''); tr.append(el('td', '', i + 1), el('td', '', n), el('td', '', SHOW[g](s))); t.append(tr); });
    return t;
  }
  const state = new WeakMap();
  // Trò gọi hàm này mỗi lần vẽ lại bảng: mode là 'dead' thì xét điểm, 'start' và 'pause' thì để nút xem, còn lại thì dọn
  function panel(box, g, mode, score = 0) {
    if (!API || !box) return;
    const kind = mode === 'dead' ? 'dead' : mode === 'start' || mode === 'pause' ? 'idle' : '';
    if (state.get(box)?.kind === kind) return;
    const me = { kind }; state.set(box, me); const live = () => state.get(box) === me, put = (...x) => { if (live()) box.replaceChildren(...x); };
    box.className = 'bxh'; box.onkeydown = e => e.stopPropagation(); // gõ tên không điều khiển trò
    if (!kind) return put();
    const fail = again => put(el('p', '', 'Chưa tải được bảng xếp hạng.'), button('Thử lại', again));
    const view = async () => { put(el('p', '', 'Đang tải bảng xếp hạng…')); try { await top(); put(table(g, get('bxh-ten'))); } catch { fail(view); } };
    if (kind === 'idle') return put(button('Bảng xếp hạng', view));
    const save = async name => {
      put(el('p', '', 'Đang ghi điểm…'));
      try { await send(g, name, score); put(table(g, name), button('Đổi tên', () => form(name))); }
      catch { put(el('p', '', 'Chưa ghi được điểm, lần sau mở trò sẽ tự gửi lại.'), button('Thử lại', () => save(name))); }
    };
    const form = (name = '') => {
      const f = el('form'), l = el('label', '', 'Lọt top 10! Ghi tên bạn'), i = el('input'), r = el('div', 'r'), b = el('button', '', 'Ghi');
      i.maxLength = 12; i.value = name; i.autocomplete = 'nickname'; i.spellcheck = false; i.enterKeyHint = 'done'; r.append(i, b); l.append(r); f.append(l, el('small', '', 'Tên và điểm ai cũng xem được.'));
      f.onsubmit = e => { e.preventDefault(); const n = tidy(i.value); if (!n) return i.focus(); set('bxh-ten', n); i.blur(); save(n); };
      put(f, table(g, ''));
    };
    const over = async () => {
      put(el('p', '', 'Đang tải bảng xếp hạng…'));
      try { await top(); } catch { const n = tidy(get('bxh-ten')); if (n && score > 0) hold(g, n, score); return fail(over); }
      if (!live()) return;
      const name = tidy(get('bxh-ten')), list = data[g], old = list.find(x => x[0].toLowerCase() === name.toLowerCase());
      const enough = score > 0 && (list.length < TOP || score > list.at(-1)[1]) && !(name && old && old[1] >= score);
      if (!enough) return put(table(g, name));
      name ? save(name) : form(tidy(get('caro-ten')) || tidy(get('tala-ten')));
    };
    over();
  }
  const css = el('style'); css.textContent = `.bxh{margin-top:14px;text-align:left}.bxh:empty{display:none}.bxh p{margin:0 0 8px;text-align:center}.bxh button{display:block;margin:0 auto}
.bxh table{width:100%;border-collapse:collapse;font-size:21px;line-height:1.1;margin:0 0 10px}.bxh caption{font-size:23px;padding-bottom:4px}
.bxh td{padding:2px 6px;border-top:2px solid #0002}.bxh td:first-child{width:2em;text-align:right}.bxh td:last-child{text-align:right}.bxh .me{background:#ffc83d}
.bxh form{margin:0 0 12px}.bxh .r{display:flex;gap:8px;margin-top:4px}.bxh .r button{margin:0}.bxh small{display:block;font-size:18px;margin-top:8px}
.bxh input{font:inherit;color:inherit;flex:1;min-width:0;height:44px;padding:0 10px;border:3px solid;background:#fff;border-radius:0;-webkit-user-select:text;user-select:text;touch-action:auto}`;
  document.head.append(css);
  return { panel, top, show: SHOW, on: !!API };
})();
