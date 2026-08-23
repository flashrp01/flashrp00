const tracks = [
  { name: 'Mente Barulhenta', artist: 'MC IG, MC Lele JP', src: 'assets/mente-barulhenta.mp3' },
  { name: 'Notificação No Tela', artist: "MC's Ryan SP, Meno K, GP, Lele JP & Boladin 211", src: 'assets/notificacao-no-tela.mp3' },
  { name: 'Tipo Gringa', artist: 'Menor MC', src: 'assets/tipo-gringa.mp3' }
];

const audio = document.getElementById('audio');
const enterScreen = document.getElementById('enterScreen');
const app = document.getElementById('app');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const muteBtn = document.getElementById('muteBtn');
const volume = document.getElementById('volume');
const progress = document.getElementById('progress');
const currentTime = document.getElementById('currentTime');
const duration = document.getElementById('duration');
const trackName = document.getElementById('trackName');
const trackArtist = document.getElementById('trackArtist');
const equalizer = document.getElementById('equalizer');
const logoWrap = document.getElementById('logoWrap');

let currentTrack = 0;
let entered = false;
audio.volume = Number(localStorage.getItem('flashrp-volume') ?? 0.45);
volume.value = audio.volume;
setRangeFill(volume, audio.volume * 100);

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function setRangeFill(el, value) {
  el.style.setProperty('--fill', `${Math.max(0, Math.min(100, value))}%`);
}

function loadTrack(index, autoplay = true) {
  currentTrack = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrack];
  audio.src = track.src;
  trackName.textContent = track.name;
  trackArtist.textContent = track.artist;
  progress.value = 0;
  setRangeFill(progress, 0);
  currentTime.textContent = '0:00';
  duration.textContent = '0:00';
  if (autoplay) audio.play().catch(() => {});
}

async function enterSite() {
  if (entered) return;
  entered = true;
  enterScreen.classList.add('hidden');
  app.classList.add('visible');
  app.setAttribute('aria-hidden', 'false');
  loadTrack(0, false);
  try { await audio.play(); } catch (_) {}
}

enterScreen.addEventListener('click', enterSite);
enterScreen.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') enterSite();
});

playBtn.addEventListener('click', () => {
  if (audio.paused) audio.play(); else audio.pause();
});
prevBtn.addEventListener('click', () => loadTrack(currentTrack - 1));
nextBtn.addEventListener('click', () => loadTrack(currentTrack + 1));

audio.addEventListener('play', () => {
  playBtn.textContent = '⏸';
  equalizer.classList.remove('paused');
});
audio.addEventListener('pause', () => {
  playBtn.textContent = '▶';
  equalizer.classList.add('paused');
});
audio.addEventListener('ended', () => loadTrack(currentTrack + 1));
audio.addEventListener('loadedmetadata', () => duration.textContent = formatTime(audio.duration));
audio.addEventListener('timeupdate', () => {
  const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  progress.value = pct;
  setRangeFill(progress, pct);
  currentTime.textContent = formatTime(audio.currentTime);
  duration.textContent = formatTime(audio.duration);
});

progress.addEventListener('input', () => {
  const pct = Number(progress.value);
  setRangeFill(progress, pct);
  if (audio.duration) audio.currentTime = (pct / 100) * audio.duration;
});

volume.addEventListener('input', () => {
  audio.volume = Number(volume.value);
  audio.muted = false;
  localStorage.setItem('flashrp-volume', audio.volume);
  setRangeFill(volume, audio.volume * 100);
  updateMuteIcon();
});

muteBtn.addEventListener('click', () => {
  audio.muted = !audio.muted;
  updateMuteIcon();
});

function updateMuteIcon() {
  muteBtn.textContent = (audio.muted || audio.volume === 0) ? '🔇' : (audio.volume < 0.5 ? '🔉' : '🔊');
}
updateMuteIcon();

// Efeito 3D leve na logo com o mouse
logoWrap.addEventListener('mousemove', (e) => {
  const r = logoWrap.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  logoWrap.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) scale(1.02)`;
});
logoWrap.addEventListener('mouseleave', () => {
  logoWrap.style.transform = 'perspective(700px) rotateY(0deg) rotateX(0deg) scale(1)';
});
