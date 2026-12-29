// 操作按鈕：閒置 5 秒淡出；隱藏時第一次觸碰只負責顯示
const DELAY = 5000;

export function autoHide(bar) {
  let timer;
  let swallow = false;   // true 表示這次點擊只用來喚出按鈕
  const hidden = () => bar.classList.contains('is-hidden');

  function hide() {
    bar.classList.add('is-hidden');
    document.activeElement?.blur();
  }
  function show() {
    bar.classList.remove('is-hidden');
    clearTimeout(timer);
    timer = setTimeout(hide, DELAY);
  }

  addEventListener('pointerdown', () => { swallow = hidden(); show(); }, true);
  addEventListener('pointermove', show);
  addEventListener('keydown', (e) => {
    swallow = false;
    if (hidden()) e.preventDefault();
    show();
  }, true);
  bar.addEventListener('click', (e) => {
    if (swallow) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  show();
  return show;
}
