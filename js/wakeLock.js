// 螢幕長亮
let lock = null;
let pending = false;

export async function keepAwake(onChange) {
  if (!('wakeLock' in navigator)) return onChange(false);
  if (pending || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
  pending = true;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => onChange(false));
    onChange(true);
  } catch {
    onChange(false);   // 系統拒絕時只顯示提示
  } finally {
    pending = false;
  }
}
