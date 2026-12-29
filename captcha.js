// Cloudflare Turnstile check before email login, sign-up, resend and password reset.
(function () {
  var SITE_KEY = '0x4AAAAAAHHIP5MFOisUAqiP';
  var loading;
  function load() {
    if (window.turnstile) return Promise.resolve();
    loading = loading || new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = ok;
      s.onerror = function () { loading = null; s.remove(); no(new Error('Could not load the security check. Check your internet.')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  // shows the check and resolves with a one-time token
  function token() {
    return load().then(function () {
      return new Promise(function (ok, no) {
        var cover = document.createElement('div');
        cover.style.cssText = 'position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(5,8,14,.92);color:#f1f5f9;font:14px system-ui,sans-serif';
        cover.innerHTML = '<p>Checking you are human…</p><div></div><button type="button" style="background:none;border:0;color:#94a3b8;text-decoration:underline">Cancel</button>';
        document.body.appendChild(cover);
        var id, finished = false;
        function done(value, problem) {
          if (finished) return;
          finished = true;
          try { window.turnstile.remove(id); } catch (e) {}
          cover.remove();
          if (problem) no(new Error(problem)); else ok(value);
        }
        cover.querySelector('button').onclick = function () { done(null, 'Security check cancelled.'); };
        id = window.turnstile.render(cover.querySelector('div'), {
          sitekey: SITE_KEY, theme: 'dark',
          callback: function (t) { done(t); },
          'error-callback': function (code) { done(null, 'Security check failed (' + code + '). Please try again.'); }
        });
      });
    });
  }
  // adds the token to every protected call of a Supabase client
  window.apxGuard = function (client) {
    var auth = client.auth;
    function wrap(name, addToken) {
      var original = auth[name].bind(auth);
      auth[name] = function (a, b) {
        return token().then(
          function (t) { return original.apply(null, addToken(a, b, t)); },
          function (e) { return { data: { user: null, session: null }, error: e }; });
      };
    }
    function inOptions(a, b, t) { return [Object.assign({}, a, { options: Object.assign({}, a.options, { captchaToken: t }) })]; }
    wrap('signUp', inOptions);
    wrap('signInWithPassword', inOptions);
    wrap('resend', inOptions);
    wrap('resetPasswordForEmail', function (email, options, t) { return [email, Object.assign({}, options, { captchaToken: t })]; });
    return client;
  };
})();
