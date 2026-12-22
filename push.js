import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const URL_ = 'https://dwdtvasykhorrvmwmnhb.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR3ZHR2YXN5a2hvcnJ2bXdtbmhiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA5NTUzNzQsImV4cCI6MjEwNjUzMTM3NH0.vt_I7uvUqsjv5e8RTgREMoXJiZqq_80a9fVOqVyW6Lk';

const toBytes = (s) => Uint8Array.from(
  atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')),
  (c) => c.charCodeAt(0));

async function subscribe(db, reg) {
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const res = await fetch(URL_ + '/functions/v1/send-push');
    const { publicKey } = await res.json();
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(publicKey) });
  }
  const { endpoint, keys } = sub.toJSON();
  const { error } = await db.rpc('save_push_subscription',
    { p_endpoint: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth });
  if (error) throw error;
}

function askBar(db, reg) {
  if (Date.now() - Number(localStorage.getItem('apxPushLater') || 0) < 7 * 86400000) return;
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:10px;left:10px;right:10px;max-width:460px;margin:auto;z-index:9000;display:flex;gap:8px;align-items:center;padding:12px;border-radius:14px;background:#0f172a;border:1px solid #10b981;color:#f1f5f9;font:13px Inter,system-ui,sans-serif';
  bar.innerHTML = '<span style="flex:1">🔔 Get alerts for messages, jobs and payments.</span>' +
    '<button data-a="yes" style="padding:8px 14px;border:0;border-radius:8px;background:#10b981;color:#fff;font-weight:700">Turn on</button>' +
    '<button data-a="no" style="border:0;background:none;color:#94a3b8;font-size:20px">×</button>';
  bar.addEventListener('click', async (e) => {
    const a = e.target.dataset.a;
    if (!a) return;
    bar.remove();
    if (a === 'no') { localStorage.setItem('apxPushLater', Date.now()); return; }
    try {
      if (await Notification.requestPermission() === 'granted') await subscribe(db, reg);
    } catch (err) { alert('Could not turn on notifications: ' + err.message); }
  });
  document.body.appendChild(bar);
}

(async () => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
  try {
    const db = createClient(URL_, ANON, { auth: { persistSession: true, detectSessionInUrl: false } });
    await navigator.serviceWorker.register('/sw.js');
    const reg = await navigator.serviceWorker.ready;
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
      // logged out: stop alerts for the previous account on this phone
      const old = await reg.pushManager.getSubscription();
      if (old) await old.unsubscribe();
      return;
    }
    if (Notification.permission === 'granted') await subscribe(db, reg);
    else if (Notification.permission === 'default') askBar(db, reg);
  } catch (e) { console.warn('Push setup:', e); }
})();
