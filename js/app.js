import { startClock } from './clock.js';
import { keepAwake } from './wakeLock.js';
import { autoHide } from './controls.js';
import { setupFullscreen } from './fullscreen.js';
import { setupBackground } from './background.js';

const $ = (id) => document.getElementById(id);
const tick = startClock($('time'), $('date'));

const showStatus = (awake) => {
  $('status').hidden = awake;
  $('status').textContent = '螢幕長亮未啟用，點一下畫面重試';
};
const awake = () => keepAwake(showStatus);

const showControls = autoHide($('controls'));
const say = (text) => {
  $('note').textContent = text;
  $('note').hidden = !text;
  if (text) showControls();
};
setupBackground({ layer: $('background'), input: $('file'), pick: $('pick'), clear: $('clear'), sound: $('sound'), say });
setupFullscreen($('fullscreen'), $('note'));

awake();
document.addEventListener('click', awake);
const resume = () => {
  if (document.visibilityState === 'visible') { tick(); awake(); }
};
document.addEventListener('visibilitychange', resume);
addEventListener('pageshow', resume);
setInterval(awake, 30000);   // 長時間執行時定期確認長亮

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
