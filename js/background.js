// 背景：選擇、顯示、恢復、清除
import { saveFile, loadFile, deleteFile } from './storage.js';

// 移除舊元素並釋放記憶體
function release(el) {
  if (el.tagName === 'VIDEO') { el.pause(); el.removeAttribute('src'); el.load(); }
  URL.revokeObjectURL(el.dataset.url);
  el.remove();
}

export function setupBackground({ layer, input, pick, clear, sound, say }) {
  let latest = 0;   // 只套用最後一次的選擇
  const current = () => layer.querySelector('video:not(.loading)');
  // 有影片而且靜音時，才顯示聲音按鈕
  const sync = () => { const v = current(); sound.hidden = !v || !v.muted; };
  const play = () => layer.querySelectorAll('video').forEach((v) => v.play().catch((e) => {
    if (e.name !== 'NotAllowedError' || v.muted) return;
    v.muted = true;   // 系統不允許有聲播放時，退回靜音
    v.play().catch(() => {});
    sync();
  }));

  function show(file) {
    const id = ++latest;
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|m4v)$/i.test(file.name);
    const el = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) Object.assign(el, { muted: true, loop: true, autoplay: true, playsInline: true, preload: 'auto' });
    else el.alt = '';
    el.className = 'loading';

    return new Promise((resolve) => {
      el.addEventListener(isVideo ? 'loadedmetadata' : 'load', () => {
        if (id !== latest) { release(el); return resolve(false); }
        [...layer.children].filter((c) => c !== el).forEach(release);
        el.className = '';
        clear.hidden = false;
        sync();
        play();
        resolve(true);
      }, { once: true });
      el.addEventListener('error', () => { release(el); resolve(false); }, { once: true });
      el.src = el.dataset.url = URL.createObjectURL(file);
      layer.append(el);
    });
  }

  pick.addEventListener('click', () => input.click());

  sound.addEventListener('click', async () => {
    const v = current();
    if (!v) return;
    // 支援的系統上，指定為媒體播放
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    v.muted = false;   // 必須在點擊事件內直接執行
    try {
      await v.play();
      say('');
    } catch {
      v.muted = true;
      play();
      say('無法開啟聲音，請再試一次');
    }
    sync();
  });

  input.addEventListener('change', async () => {
    const file = input.files[0];
    input.value = '';   // 讓同一個檔案可以再選一次
    if (!file) return;
    say('載入中…');
    if (!await show(file)) return say('無法讀取這個檔案');
    try {
      await saveFile(file);
      navigator.storage?.persist?.();
      say('');
    } catch {
      say('背景已套用，但無法儲存，下次開啟不會恢復');
    }
  });

  clear.addEventListener('click', async () => {
    latest++;
    [...layer.children].forEach(release);
    clear.hidden = true;
    sync();
    try { await deleteFile(); say(''); } catch { say('無法刪除已儲存的背景'); }
  });

  // 影片被系統暫停後，回到前景或觸碰時繼續播放
  addEventListener('pointerdown', play);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });

  loadFile()
    .then(async (file) => {
      if (file && latest === 0 && !await show(file)) say('無法恢復上次的背景');
    })
    .catch(() => say('無法讀取已儲存的背景'));
}
