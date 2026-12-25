// Apex message sounds, generated in the browser (no audio files).
(function () {
  var ctx;
  function ready() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = ctx || new A();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // phones only allow sound after the person has touched the page
  ['pointerdown', 'keydown'].forEach(function (e) { document.addEventListener(e, ready); });

  function tone(freq, start, length) {
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + length);
  }
  window.apxSound = function (type) {
    if (localStorage.getItem('apxMute') === '1') return;
    if (!ready()) return;
    if (type === 'sent') tone(520, 0, 0.09);           // short low tick
    else { tone(880, 0, 0.12); tone(1320, 0.1, 0.18); } // two rising notes
  };
})();
