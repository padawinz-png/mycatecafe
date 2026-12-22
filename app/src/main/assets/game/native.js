// Thin wrapper over the Android bridge (MainActivity.Bridge). Falls back to browser features so the game also runs in a desktop browser.
const N = window.Native;
const listeners = {};
window.onNative = (event, data) => (listeners[event] || []).forEach((fn) => fn(data));

export const native = {
  isApp: !!N,
  on(event, fn) { (listeners[event] ||= []).push(fn); },
  info() { return N ? JSON.parse(N.info()) : { versionName: 'browser', versionCode: 0, device: navigator.userAgent }; },
  load() { return N ? N.load() : localStorage.getItem('save') || ''; },
  save(json) { if (N) N.save(json); else localStorage.setItem('save', json); },
  buzz(ms = 12) { if (N) N.buzz(ms); },
  copy(text) { if (N) N.copy(text); else navigator.clipboard?.writeText(text).catch(() => {}); },
  checkUpdate(branch) { if (N) N.checkUpdate(branch); else setTimeout(() => window.onNative('update', { state: 'error', message: 'Updates only work in the Android app.' }), 200); },
  downloadUpdate() { N?.downloadUpdate(); },
  installUpdate() { N?.installUpdate(); },
  restart() { if (N) N.restart(); else location.reload(); },
};
