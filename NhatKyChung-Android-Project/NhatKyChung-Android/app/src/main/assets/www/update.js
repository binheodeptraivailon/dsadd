// Báo "có bản cập nhật mới": so version.json trên máy chủ với bản đang chạy.
(function () {
  let current = null;
  async function check() {
    try {
      const d = await (await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (current === null) { current = d.version; return; }
      if (d.version === current || document.getElementById('updBar')) return;
      const bar = document.createElement('div');
      bar.id = 'updBar';
      const text = document.createElement('span');
      text.textContent = '✨ Có bản cập nhật mới' + (d.note ? ': ' + d.note : '');
      const btn = document.createElement('button');
      btn.textContent = 'Cập nhật';
      btn.onclick = () => location.reload();
      bar.append(text, btn);
      document.body.append(bar);
    } catch (_) {}
  }
  check();
  setInterval(check, 120000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
})();
