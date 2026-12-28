import { startClock } from './clock.js';
import { keepAwake } from './wakeLock.js';
import { autoHide } from './controls.js';
import { setupFullscreen } from './fullscreen.js';

const $ = (id) => document.getElementById(id);
const tick = startClock($('time'), $('date'));

const showStatus = (awake) => {
  $('status').hidden = awake;
  $('status').textContent = '螢幕長亮未啟用，點一下畫面重試';
};
const awake = () => keepAwake(showStatus);

autoHide($('controls'));
setupFullscreen($('fullscreen'), $('note'));

awake();
document.addEventListener('click', awake);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { tick(); awake(); }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
