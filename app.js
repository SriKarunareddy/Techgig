import { Stopwatch, Timer, Alarm } from './modules/time.js';
import { initWeather } from './modules/weather.js';

const panels = {
  alarm: document.getElementById('alarmPanel'),
  stopwatch: document.getElementById('stopwatchPanel'),
  timer: document.getElementById('timerPanel'),
  weather: document.getElementById('weatherPanel'),
};
const banner = document.getElementById('modeBanner');

const alarm = new Alarm(
  document.getElementById('alarmTime'),
  document.getElementById('setAlarmBtn'),
  document.getElementById('cancelAlarmBtn'),
  document.getElementById('alarmStatus'),
  document.getElementById('beep')
);
const sw = new Stopwatch(
  document.getElementById('swDisplay'),
  document.getElementById('swStart'),
  document.getElementById('swPause'),
  document.getElementById('swReset')
);
const timer = new Timer(
  document.getElementById('timerDisplay'),
  document.getElementById('timerMin'),
  document.getElementById('timerSec'),
  document.getElementById('tStart'),
  document.getElementById('tPause'),
  document.getElementById('tReset'),
  document.getElementById('beep')
);

function setMode(mode, detail='') {
  Object.values(panels).forEach(p => p.classList.add('hidden'));
  banner.textContent = `${mode.toUpperCase()} ${detail}`;
  if (mode === 'alarm') panels.alarm.classList.remove('hidden');
  if (mode === 'stopwatch') panels.stopwatch.classList.remove('hidden');
  if (mode === 'timer') panels.timer.classList.remove('hidden');
  if (mode === 'weather') panels.weather.classList.remove('hidden');
}

function routeByOrientation(type) {
  if (type.startsWith('portrait')) {
    if (type.endsWith('primary')) setMode('alarm', '· portrait upright');
    else setMode('timer', '· portrait upside down');
  } else {
    if (type.endsWith('primary')) setMode('stopwatch', '· landscape right-side');
    else setMode('weather', '· landscape left-side');
  }
}

async function detectOrientation() {
  if (screen.orientation?.type) routeByOrientation(screen.orientation.type);
  else routeByOrientation(window.matchMedia('(orientation: portrait)').matches ? 'portrait-primary' : 'landscape-primary');
}

window.addEventListener('orientationchange', detectOrientation);
screen.orientation?.addEventListener?.('change', detectOrientation);

let lastType = null;
function iosTiltFallback(e) {
  const isPortrait = window.matchMedia('(orientation: portrait)').matches;
  let type = isPortrait ? 'portrait-primary' : 'landscape-primary';
  if (isPortrait && e.beta < -45) type = 'portrait-secondary';
  if (!isPortrait && e.gamma < 0) type = 'landscape-secondary';
  if (type !== lastType) { lastType = type; routeByOrientation(type); }
}
async function enableIOSMotionIfNeeded() {
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') {
    document.body.addEventListener('click', async function once() {
      try { const res = await D.requestPermission(); if (res === 'granted') window.addEventListener('deviceorientation', iosTiltFallback); }
      catch {}
      document.body.removeEventListener('click', once);
    }, { once: true });
  } else {
    window.addEventListener('deviceorientation', iosTiltFallback);
  }
}

document.getElementById('retryWeather')?.addEventListener('click', () => initWeather());

window.addEventListener('load', async () => {
  await detectOrientation();
  enableIOSMotionIfNeeded();
  initWeather();
});