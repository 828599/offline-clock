// 全螢幕：支援的裝置直接切換，不支援的裝置說明限制
export function setupFullscreen(button, note) {
  const root = document.documentElement;
  const say = (text) => { note.textContent = text; note.hidden = !text; };

  if (!document.fullscreenEnabled || !root.requestFullscreen) {
    button.textContent = '全螢幕說明';
    button.addEventListener('click', () => say(note.hidden
      ? 'iPhone 不支援網頁全螢幕。請從主畫面開啟並橫放手機。'
      : ''));
    return;
  }

  button.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
      say('');
    } catch {
      say('系統未允許全螢幕');
    }
  });
  document.addEventListener('fullscreenchange', () => {
    button.textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕';
  });
}
