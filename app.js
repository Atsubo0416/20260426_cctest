const clockEl  = document.getElementById('clock');
const inputEl  = document.getElementById('alarm-time');
const setBtn   = document.getElementById('set-btn');
const stopBtn  = document.getElementById('stop-btn');
const statusEl = document.getElementById('status');
const alarmAudio = document.getElementById('alarm-sound');

let alarmTime = null;
let ringing   = false;

// AudioContext-based beep (fallback when no audio file)
let audioCtx = null;

function beep() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.6);
}

let beepInterval = null;

function startRinging() {
  ringing = true;
  statusEl.textContent = '⏰ アラーム！';
  statusEl.className = 'status ringing';
  stopBtn.classList.remove('hidden');
  setBtn.disabled = true;

  // Try HTML audio first, fall back to Web Audio beep
  alarmAudio.play().catch(() => {});
  beep();
  beepInterval = setInterval(beep, 1200);
}

function stopRinging() {
  ringing = false;
  alarmTime = null;
  inputEl.value = '';
  statusEl.textContent = 'アラームは設定されていません';
  statusEl.className = 'status';
  stopBtn.classList.add('hidden');
  setBtn.disabled = false;

  alarmAudio.pause();
  alarmAudio.currentTime = 0;
  clearInterval(beepInterval);
  beepInterval = null;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function tick() {
  const now = new Date();
  const hh  = pad(now.getHours());
  const mm  = pad(now.getMinutes());
  const ss  = pad(now.getSeconds());
  clockEl.textContent = `${hh}:${mm}:${ss}`;

  if (alarmTime && !ringing) {
    const current = `${hh}:${mm}:${ss}`;
    if (current === alarmTime) startRinging();
  }
}

setBtn.addEventListener('click', () => {
  const val = inputEl.value;
  if (!val) return;

  // Append :00 if only HH:MM provided
  alarmTime = val.length === 5 ? val + ':00' : val;

  statusEl.textContent = `アラーム設定済み: ${alarmTime}`;
  statusEl.className = 'status active';
});

stopBtn.addEventListener('click', stopRinging);

setInterval(tick, 1000);
tick();
