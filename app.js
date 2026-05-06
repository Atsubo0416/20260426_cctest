const clockEl   = document.getElementById('clock');
const alarmInput = document.getElementById('alarmTime');
const setBtn     = document.getElementById('setBtn');
const alarmList  = document.getElementById('alarmList');
const overlay    = document.getElementById('overlay');
const ringTime   = document.getElementById('ringTime');
const stopBtn    = document.getElementById('stopBtn');

let alarms = [];
let audioCtx = null;
let alarmNode = null;

function pad(n) {
  return String(n).padStart(2, '0');
}

function currentHHMM() {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function tick() {
  const now = new Date();
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const hhmm = currentHHMM();
  if (alarms.includes(hhmm) && now.getSeconds() === 0) {
    triggerAlarm(hhmm);
  }
}

setInterval(tick, 1000);
tick();

setBtn.addEventListener('click', () => {
  const val = alarmInput.value;
  if (!val || alarms.includes(val)) return;
  alarms.push(val);
  renderList();
  alarmInput.value = '';
});

function renderList() {
  alarmList.innerHTML = '';
  alarms.forEach(t => {
    const item = document.createElement('div');
    item.className = 'alarm-item';
    item.innerHTML = `
      <span class="time">${t}</span>
      <button class="delete-btn" data-time="${t}">✕</button>
    `;
    alarmList.appendChild(item);
  });

  alarmList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      alarms = alarms.filter(t => t !== btn.dataset.time);
      renderList();
    });
  });
}

function triggerAlarm(time) {
  ringTime.textContent = time;
  overlay.classList.remove('hidden');
  playBeep();
}

stopBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  stopBeep();
});

function playBeep() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  function beep() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  }

  beep();
  alarmNode = setInterval(beep, 800);
}

function stopBeep() {
  clearInterval(alarmNode);
  alarmNode = null;
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
}
