// Kiểu trang: thường, ảnh dán (kéo, xoay, crop) và thư tay có chữ ký.
window.DiaryForms = (() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const url = (u) => u.url || u.dataUrl || u.src || u;
  const today = () => { const x = new Date(); return `ngày ${x.getDate()} tháng ${x.getMonth() + 1} năm ${x.getFullYear()}`; };
  const blank = () => ({ kind: 'plain', photos: [], letter: { date: today(), to: 'Gửi người thương,', bye: 'Thương yêu,', sign: '' } });
  const spot = (i) => ({ x: 4 + (i % 2) * 48, y: 3 + Math.floor(i / 2) * 32, w: 44, r: i % 2 ? 4 : -4, z: 1, px: 50, py: 50, a: '3/4' });
  const n = (v) => Number(v) || 0;
  const photo = (u, p, i) => `<figure data-i="${i}" style="left:${n(p.x)}%;top:${n(p.y)}%;width:${n(p.w)}%;aspect-ratio:${esc(p.a)};transform:rotate(${n(p.r)}deg)"><img src="${esc(url(u))}" draggable="false" style="object-position:${n(p.px)}% ${n(p.py)}%;transform:scale(${n(p.z)});transform-origin:${n(p.px)}% ${n(p.py)}%"></figure>`;
  const board = (imgs, ps) => `<div class="sc-board">${imgs.map((u, i) => photo(u, ps[i] || spot(i), i)).join('')}</div>`;
  const ink = (d) => String(d || '').replace(/[^ML0-9 ]/g, '');
  let d = blank(), sel = 0;

  document.head.insertAdjacentHTML('beforeend', `<style>
.sc-board{position:relative;aspect-ratio:3/4;max-width:420px;margin:10px auto;overflow:hidden}
.sc-board figure{position:absolute;margin:0;overflow:hidden;border:5px solid #fff;box-shadow:0 4px 10px #0004;touch-action:none}
.sc-board img{width:100%;height:100%;object-fit:cover}
#diaryForm .sc-board figure.on{outline:2px dashed var(--accent)}
.fm-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.fm-row button{border:1px solid #0002;border-radius:99px;padding:5px 12px;background:none;color:inherit}
.fm-row button.on{background:var(--accent);color:#fff}
.fm-row label{flex:1 1 40%;font-size:.8rem}.fm-row input[type=range]{width:100%}
.lt input{width:100%;border:0;background:none;color:inherit;font:inherit}
.lt canvas{width:100%;max-width:300px;border:1px dashed #0004;touch-action:none;display:block;margin-left:auto}
.lt-end{text-align:right}.lt-end svg{width:180px;display:inline-block}
</style>`);

  const form = $('#diaryForm'), ta = $('#entryContent');
  form.insertAdjacentHTML('afterbegin', `<div class="fm-row fm-kind"><button type="button" data-k="plain">Trang thường</button><button type="button" data-k="scrap">Ảnh dán</button><button type="button" data-k="letter">Thư tay</button></div>`);
  ta.insertAdjacentHTML('beforebegin', `<div class="lt lt-top"><input data-l="date" style="text-align:right" placeholder="Nơi viết, ngày tháng năm"><input data-l="to" placeholder="Lời chào đầu thư"></div>`);
  const slider = (k, t, a, b, s = 1) => `<label>${t}<input type="range" data-p="${k}" min="${a}" max="${b}" step="${s}"></label>`;
  ta.insertAdjacentHTML('afterend', `<div class="lt lt-bot"><input data-l="bye" class="lt-end" placeholder="Lời kết"><canvas width="300" height="100"></canvas><div class="fm-row" style="justify-content:flex-end"><small>Ký tên vào ô trên</small><button type="button" data-clear>Ký lại</button></div></div>
<div class="sc"><small>Bấm “Ảnh” để thêm, rồi kéo ảnh để đặt vị trí.</small><div class="sc-host"></div><div class="fm-row"><button type="button" data-a="3/4">Dọc</button><button type="button" data-a="4/3">Ngang</button><button type="button" data-a="1/1">Vuông</button><button type="button" data-turn>Xoay 90°</button></div><div class="fm-row">${slider('r', 'Xoay', -180, 180)}${slider('w', 'Cỡ ảnh', 20, 100)}${slider('z', 'Phóng để cắt', 1, 3, 0.05)}${slider('px', 'Cắt ngang', 0, 100)}${slider('py', 'Cắt dọc', 0, 100)}</div></div>`);

  const canvas = form.querySelector('canvas'), g = canvas.getContext('2d'), host = form.querySelector('.sc-host');
  const sign = () => { g.clearRect(0, 0, 300, 100); g.lineWidth = 2.5; g.lineCap = 'round'; g.strokeStyle = '#2b3a67'; g.stroke(new Path2D(ink(d.letter.sign))); };
  const cur = () => (d.photos[sel] ||= spot(sel));
  function draw() {
    host.innerHTML = board(state.uploadedImages, d.photos);
    host.querySelector(`[data-i="${sel}"]`)?.classList.add('on');
    form.querySelectorAll('[data-p]').forEach((el) => { el.value = cur()[el.dataset.p]; });
  }
  function show() {
    form.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === d.kind));
    form.querySelectorAll('.lt').forEach((el) => { el.hidden = d.kind !== 'letter'; });
    form.querySelector('.sc').hidden = d.kind !== 'scrap';
    form.querySelectorAll('[data-l]').forEach((el) => { el.value = d.letter[el.dataset.l]; });
    sign();
    if (d.kind === 'scrap') draw();
  }

  form.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.k) { d.kind = b.dataset.k; show(); }
    if (b.dataset.a) { cur().a = b.dataset.a; draw(); }
    if ('turn' in b.dataset) { cur().r = ((cur().r + 270) % 360) - 180; draw(); }
    if ('clear' in b.dataset) { d.letter.sign = ''; sign(); }
  });
  form.addEventListener('input', (e) => {
    const { p, l } = e.target.dataset;
    if (l) d.letter[l] = e.target.value;
    if (p) { cur()[p] = Number(e.target.value); draw(); }
  });
  host.addEventListener('pointerdown', (e) => {
    const f = e.target.closest('figure');
    if (!f) return;
    e.preventDefault();
    sel = Number(f.dataset.i);
    draw();
    const p = cur(), r = host.firstChild.getBoundingClientRect(), from = { x: e.clientX, y: e.clientY, px: p.x, py: p.y };
    const move = (m) => {
      p.x = Math.max(-10, Math.min(90, from.px + ((m.clientX - from.x) / r.width) * 100));
      p.y = Math.max(-10, Math.min(90, from.py + ((m.clientY - from.y) / r.height) * 100));
      draw();
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  const at = (e) => { const r = canvas.getBoundingClientRect(); return `${Math.max(0, Math.round((e.clientX - r.left) * 300 / r.width))} ${Math.max(0, Math.round((e.clientY - r.top) * 100 / r.height))}`; };
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); d.letter.sign += `M${at(e)}L${at(e)}`; sign(); };
  canvas.onpointermove = (e) => { if (canvas.hasPointerCapture(e.pointerId) && d.letter.sign.length < 6000) { d.letter.sign += `L${at(e)}`; sign(); } };
  new MutationObserver(() => { if (d.kind === 'scrap') draw(); }).observe($('#imagePreviewGrid'), { childList: true });

  return {
    get: () => ({ kind: d.kind, photos: d.kind === 'scrap' ? d.photos : [], letter: d.kind === 'letter' ? d.letter : null }),
    load(ps) {
      const b = blank();
      d = { kind: ps?.kind || 'plain', photos: (ps?.photos || []).map((p) => p && { ...p }), letter: { ...b.letter, ...ps?.letter } };
      sel = 0;
      show();
    },
    head(entry) {
      const s = entry.postStyle;
      return s?.kind === 'letter' && s.letter ? `<div style="text-align:right;font-style:italic">${esc(s.letter.date)}</div><p>${esc(s.letter.to)}</p>` : '';
    },
    tail(entry) {
      const s = entry.postStyle;
      if (s?.kind === 'scrap') return board(entry.images || [], s.photos || []);
      if (s?.kind !== 'letter' || !s.letter) return '';
      return `<div class="lt-end"><p>${esc(s.letter.bye)}</p><svg viewBox="0 0 300 100"><path d="${ink(s.letter.sign)}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg><div>${esc(entry.authorName || entry.author_name)}</div></div>`;
    },
  };
})();
