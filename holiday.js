// Apex holiday header: Christmas until 31 Dec, New Year from 00:00 on 1 Jan (Kenya time).
(function () {
  var XMAS = Date.parse('2026-12-01T00:00:00+03:00');
  var NEWYEAR = Date.parse('2027-01-01T00:00:00+03:00');
  var END = Date.parse('2027-01-07T00:00:00+03:00');
  var preview = new URLSearchParams(location.search).get('holiday'); // ?holiday=xmas or newyear

  function mode() {
    if (preview === 'xmas' || preview === 'newyear') return preview;
    var t = Date.now();
    if (t < XMAS || t >= END) return null;
    return t < NEWYEAR ? 'xmas' : 'newyear';
  }
  var header = document.querySelector('header');
  if (!header || !mode()) return;

  var css = document.createElement('style');
  css.textContent =
    '#apxHol{position:relative;overflow:hidden;border-radius:20px;margin-bottom:16px;padding:52px 14px 16px;background:linear-gradient(160deg,#14532d,#0b2a1c);border:1px solid rgba(251,191,36,.35)}' +
    '#apxHol svg.wire{position:absolute;top:0;left:0;width:100%;height:26px}' +
    '#apxHol .bulbs{position:absolute;top:14px;left:6px;right:6px;display:flex;justify-content:space-between}' +
    '#apxHol .bulbs i{width:12px;height:17px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;background:var(--c);box-shadow:0 0 10px 3px var(--c);animation:apxGlow 1.4s ease-in-out infinite alternate}' +
    '@keyframes apxGlow{from{opacity:.35;box-shadow:0 0 2px var(--c)}to{opacity:1;box-shadow:0 0 16px 5px var(--c)}}' +
    '#apxHol .row{display:flex;align-items:center;gap:12px}' +
    '#apxHol .av{position:relative;width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#10b981,#06b6d4);display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;flex:none}' +
    '#apxHol .hat{position:absolute;top:-19px;right:-12px;width:42px;transform:rotate(18deg)}' +
    '#apxHol .hi{font-weight:800;color:#fff;font-size:17px}#apxHol .nm{color:#d1fae5;font-size:15px}' +
    '#apxHol .deco{margin-left:auto;font-size:34px;animation:apxSwing 2.2s ease-in-out infinite alternate;transform-origin:top center}' +
    '@keyframes apxSwing{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}' +
    '.apxFlake{position:fixed;top:-12px;z-index:60;pointer-events:none;border-radius:50%;background:#fff;animation:apxFall linear infinite}' +
    '@keyframes apxFall{to{transform:translate(30px,105vh)}}' +
    '@media (prefers-reduced-motion:reduce){#apxHol *{animation:none!important}.apxFlake{display:none}}';
  document.head.appendChild(css);

  var colors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8'];
  var bulbs = '';
  for (var i = 0; i < 11; i++) bulbs += '<i style="--c:' + colors[i % 4] + ';animation-delay:' + (i % 4) * 0.35 + 's"></i>';

  var box = document.createElement('div');
  box.id = 'apxHol';
  box.innerHTML =
    '<svg class="wire" viewBox="0 0 400 26" preserveAspectRatio="none"><path d="M0 6 Q50 24 100 8 T200 8 T300 8 T400 6" fill="none" stroke="#94a3b8" stroke-width="1.5"/></svg>' +
    '<div class="bulbs">' + bulbs + '</div>' +
    '<div class="row"><div class="av"><span></span>' +
    '<svg class="hat" viewBox="0 0 48 36"><path d="M6 28C10 8 28 0 44 18L34 28Z" fill="#dc2626"/><rect x="3" y="26" width="34" height="8" rx="4" fill="#fff"/><circle cx="43" cy="19" r="5" fill="#fff"/></svg></div>' +
    '<div><div class="hi"></div><div class="nm"></div></div><div class="deco"></div></div>';
  header.parentNode.insertBefore(box, header);

  function update() {
    var m = mode();
    if (!m) { box.remove(); return; }
    var name = '';
    try { name = (JSON.parse(localStorage.getItem('apexTaskStudioProfile')) || {}).full_name || ''; } catch (e) {}
    var first = name.trim().split(/\s+/)[0] || 'friend';
    box.querySelector('.hi').textContent = m === 'xmas' ? 'Merry Christmas,' : 'Happy New Year 2027,';
    box.querySelector('.nm').textContent = first + (m === 'xmas' ? ' 🎄' : ' 🎉');
    box.querySelector('.av span').textContent = first.charAt(0).toUpperCase();
    box.querySelector('.hat').style.display = m === 'xmas' ? '' : 'none';
    box.querySelector('.deco').textContent = m === 'xmas' ? '🎁' : '🎆';
  }
  update();
  setInterval(update, 1000);

  for (var s = 0; s < 22; s++) {
    var f = document.createElement('span');
    f.className = 'apxFlake';
    var size = 2 + Math.random() * 4;
    f.style.cssText = 'left:' + Math.random() * 100 + 'vw;width:' + size + 'px;height:' + size + 'px;opacity:.6;animation-duration:' +
      (7 + Math.random() * 8) + 's;animation-delay:-' + Math.random() * 10 + 's';
    document.body.appendChild(f);
  }
  setTimeout(function () {
    document.querySelectorAll('.apxFlake').forEach(function (f) { f.remove(); });
  }, 30000); // snow stops after 30 seconds so it never gets in the way
})();
