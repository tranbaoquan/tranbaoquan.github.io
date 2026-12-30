/* Chat dùng chung cho các trò nhiều người. Trò lo việc chuyển tin (send), ở đây lo khung chat, chống trùng và gửi lại khi lạc.
   send(to, tin): chuyển một tin cho một người; peers(): những người đang nhận tin; onNew(): có tin mới */
window.Chat = ({ send, peers, onNew, top = '8px' }) => {
  const MAX = 120, KEEP = 60, TRIES = 20, QUICK = ['Nhanh lên!', 'Hay đấy!', 'Haha', 'Chờ tí', 'Ván nữa nhé!'];
  const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== '') e.textContent = text; return e; };
  const btn = (text, fn, cls = '') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const tidy = s => typeof s === 'string' ? [...s.normalize('NFC').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069\s]+/gu, ' ').trim()].slice(0, MAX).join('').trim() : '';
  const okId = s => typeof s === 'string' && /^[a-z0-9]{8,24}$/.test(s);
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), v => (v % 36).toString(36)).join('');
  let room = '', list = [], out = [], seen = new Set(), unread = 0, last = 0, hide = 0;

  /* ---- Khung chat ---- */
  const button = btn('Chat', () => toggle(box.hidden), 'chat-b'), badge = el('i'); badge.hidden = true; button.append(badge); button.setAttribute('aria-expanded', 'false');
  const box = el('section', 'chat'), head = el('div', 'chat-h'), title = el('b', '', 'Chat'), log = el('ol'), quick = el('div', 'chat-q'), form = el('form'), input = el('input'), pop = el('div', 'chat-pop');
  const veil = el('div', 'chat-v'); veil.hidden = true; veil.onclick = () => toggle(false); // chạm ngoài khung là đóng, tấm che giữ cho cú chạm đó không bấm trúng nút phía sau
  box.hidden = pop.hidden = true; box.setAttribute('aria-label', 'Chat'); log.setAttribute('aria-live', 'polite'); pop.setAttribute('role', 'status'); box.style.top = pop.style.top = `max(${top}, env(safe-area-inset-top))`;
  input.maxLength = MAX; input.placeholder = 'Nhắn gì đó…'; input.setAttribute('aria-label', 'Tin nhắn'); input.autocomplete = 'off'; input.enterKeyHint = 'send';
  head.append(title, btn('Đóng', () => toggle(false))); quick.append(...QUICK.map(t => btn(t, () => say(t)))); form.append(input, el('button', 'main', 'Gửi')); box.append(head, log, quick, form); document.body.append(veil, box, pop);
  form.onsubmit = e => { e.preventDefault(); if (say(input.value)) input.value = ''; };
  box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { toggle(false); button.focus(); } }; // gõ chữ không điều khiển trò
  function toggle(on) {
    box.hidden = veil.hidden = !on; button.setAttribute('aria-expanded', on); if (!on) return input.blur();
    unread = 0; pop.hidden = true; draw(); if (matchMedia('(pointer:fine)').matches) input.focus(); // điện thoại thì đừng tự bật bàn phím
  }
  function draw() {
    badge.hidden = !unread; badge.textContent = unread > 9 ? '9+' : unread; button.setAttribute('aria-label', unread ? `Chat, ${unread} tin mới` : 'Chat');
    if (box.hidden) return;
    log.replaceChildren(...(list.length ? list.map(m => {
      const li = el('li', (m.self ? 'me ' : '') + (m.state || '')); if (!m.self) li.append(el('b', '', m.name + ': ')); li.append(m.text);
      if (m.state === 'fail') li.append(' ', btn('Chưa gửi được, gửi lại', () => { m.state = 'wait'; push(m); draw(); })); return li;
    }) : [el('li', 'none', 'Chưa có tin nào.')])); log.scrollTop = log.scrollHeight;
  }
  const save = () => { try { sessionStorage.setItem('chat', JSON.stringify({ room, list })); } catch {} };
  function add(m) { list.push(m); list = list.slice(-KEEP); save(); draw(); }

  /* ---- Gửi và nhận ---- */
  const queue = (to, msg) => { out.push({ to, msg, tries: 1 }); send(to, msg); };
  function push(m) { const to = peers(); if (!to.length) m.state = 'fail'; for (const p of to) queue(p, { t: 'chat', id: m.id, x: m.text }); }
  function say(raw) {
    const text = tidy(raw), now = Date.now(); if (!text || !room || now - last < 500) return false;
    last = now; const m = { id: newId(), text, self: true, state: 'wait' }; seen.add(m.id); push(m); add(m); return true;
  }
  const mark = (id, state) => { const m = list.find(x => x.id === id); if (m?.self && m.state !== 'ok') { m.state = state; save(); draw(); } };
  // Trả về true khi là tin mới, để chủ phòng chuyển tiếp cho người khác
  function receive(from, m, name) {
    if (!room || !okId(m?.id)) return false;
    if (m.t === 'got') { out = out.filter(o => o.to !== from || o.msg.id !== m.id); mark(m.id, 'ok'); return false; }
    const text = tidy(m.x); if (m.t !== 'chat' || !text) return false;
    send(from, { t: 'got', id: m.id }); if (seen.has(m.id)) return false;
    seen.add(m.id); if (box.hidden) { unread++; pop.replaceChildren(el('b', '', name + ': '), text); pop.hidden = false; clearTimeout(hide); hide = setTimeout(() => { pop.hidden = true; }, 5000); }
    add({ id: m.id, name, text }); onNew?.(); return true;
  }
  const relay = (from, m, name) => { for (const p of peers()) if (p !== from) queue(p, { t: 'chat', id: m.id, x: tidy(m.x), by: name }); };
  setInterval(() => {
    if (!out.length) return; const now = peers();
    out = out.filter(o => { if (now.includes(o.to) && o.tries++ < TRIES) { send(o.to, o.msg); return true; } mark(o.msg.id, 'fail'); return false; });
  }, 3000);

  function open(code) { // vào phòng; tải lại trang thì còn tin cũ
    if (room === code) return; close(); room = code;
    try { const o = JSON.parse(sessionStorage.getItem('chat')); if (o?.room === code && Array.isArray(o.list)) list = o.list; } catch {}
    for (const m of list) { seen.add(m.id); if (m.state === 'wait') m.state = 'fail'; } draw();
  }
  function clear() { list = []; out = []; seen = new Set(); unread = 0; pop.hidden = true; save(); draw(); }
  function close() { room = ''; list = []; out = []; seen = new Set(); unread = 0; pop.hidden = box.hidden = veil.hidden = true; button.setAttribute('aria-expanded', 'false'); draw(); }
  const turn = on => { const t = on ? 'Đến lượt bạn!' : 'Chat'; if (title.textContent !== t) title.textContent = t; title.className = on ? 'on' : ''; };

  if (!document.getElementById('chat-css')) {
    const css = el('style'); css.id = 'chat-css'; css.textContent = `.chat-b{position:relative}.chat-b i{position:absolute;top:-10px;right:-8px;min-width:26px;padding:1px 5px;background:#c8232c;color:#fff;border:2px solid var(--ink);font-style:normal;font-size:19px;line-height:1.1;text-align:center}
.chat-v{position:fixed;inset:0;z-index:18;background:#0002;cursor:pointer;touch-action:none}
.chat{position:fixed;z-index:20;left:8px;width:min(400px,calc(100% - 16px));height:min(46vh,380px);display:flex;flex-direction:column;gap:8px;padding:10px;background:var(--paper);color:var(--ink);border:4px solid var(--ink);box-shadow:0 5px 0 var(--ink);font-size:22px;text-align:left}
.chat button{min-height:44px}.chat-h{display:flex;justify-content:space-between;align-items:center}.chat-h b{font-size:27px;font-weight:400;line-height:1;padding:4px 8px 4px 0}.chat-h b.on{background:#ffc83d;padding:4px 8px}
.chat ol{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;list-style:none;margin:0;padding:6px 4px;border-top:2px solid;border-bottom:2px solid;-webkit-user-select:text;user-select:text}
.chat li{width:fit-content;max-width:88%;margin:0 0 6px;padding:3px 9px;background:#fff;border:2px solid;line-height:1.1;overflow-wrap:anywhere}.chat li b{font-weight:400;color:#9c2430}.chat li.me{margin-left:auto;background:#ffe9b0}.chat li.wait{opacity:.6}.chat li.none{border:0;background:none}
.chat li button{min-height:0;border:0;box-shadow:none;background:none;padding:6px 0;color:#9c2430;text-decoration:underline}
.chat-q{display:flex;gap:8px;overflow-x:auto;flex:none;padding-bottom:6px;touch-action:pan-x;scrollbar-width:none}.chat-q button{flex:none;padding:2px 12px;font-size:20px;white-space:nowrap}
.chat form{display:flex;gap:8px;margin:0}.chat input{flex:1;height:46px;text-transform:none;letter-spacing:0}
.chat-pop{position:fixed;z-index:19;left:50%;transform:translateX(-50%);width:max-content;max-width:min(400px,calc(100% - 24px));padding:7px 14px;background:#fff;color:#2a1a18;border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink);font-size:23px;line-height:1.1;pointer-events:none;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow-wrap:anywhere}.chat-pop b{font-weight:400;color:#9c2430}
@media(max-height:520px){.chat{height:calc(100% - 16px);width:min(340px,48%)}}`;
    document.head.append(css);
  }
  return { button, open, close, clear, receive, relay, turn };
};
/* Mỗi máy một cặp khoá, tin chỉ hai bên mở được, máy chủ chuyển tin không đọc được */
Chat.pair = async () => {
  const EC = { name: 'ECDH', namedCurve: 'P-256' }, b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), keys = new Map();
  const own = await crypto.subtle.generateKey(EC, false, ['deriveKey']);
  const keyFor = id => { if (!keys.has(id)) keys.set(id, crypto.subtle.importKey('raw', un64(id), EC, false, []).then(pub => crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, own.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']))); return keys.get(id); };
  return {
    pub: b64(await crypto.subtle.exportKey('raw', own.publicKey)),
    async seal(id, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64([...iv, ...new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(id), new TextEncoder().encode(JSON.stringify(obj))))]); },
    async open(id, d) { const b = un64(d); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await keyFor(id), b.slice(12)))); },
  };
};
