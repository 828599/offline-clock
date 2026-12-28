// 時鐘：格式化並更新時間
const pad = (n) => String(n).padStart(2, '0');
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

export function startClock(timeEl, dateEl) {
  let timer;
  function tick() {
    clearTimeout(timer);
    const now = new Date();
    timeEl.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join(':');
    dateEl.textContent = `${now.getFullYear()}:${pad(now.getMonth() + 1)}:${pad(now.getDate())}（星期${WEEK[now.getDay()]}）`;
    // 對齊下一秒的開頭，避免誤差累積
    timer = setTimeout(tick, 1000 - now.getMilliseconds() + 5);
  }
  tick();
  return tick;
}
