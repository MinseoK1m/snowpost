// 효과음: 파일 없이 브라우저에서 직접 합성해요 (저작권 걱정 없음, 용량 0)
const KEY = "snowpost-sound";

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastLand = 0;

export function isSoundOn() {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(KEY) !== "off"; // 기본은 켜짐
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // 저장이 막혀 있어도 이번 방문에는 동작해요
  }
  window.dispatchEvent(new Event("snowpost-sound"));
}

export function subscribeSound(cb: () => void) {
  window.addEventListener("snowpost-sound", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("snowpost-sound", cb);
    window.removeEventListener("storage", cb);
  };
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || !isSoundOn()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  return ctx;
}

// 화면을 처음 누를 때 소리를 쓸 수 있게 준비해요 (폰 브라우저 규칙)
export function unlockAudio() {
  getCtx();
}

function chime(c: AudioContext, t0: number, freq: number, dur: number, vol: number) {
  if (!master) return;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(master);
  // 기본음 + 유리 같은 배음
  for (const [mult, rel] of [[1, 1], [2.76, 0.3], [5.4, 0.1]] as const) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * mult;
    const og = c.createGain();
    og.gain.value = rel;
    o.connect(og).connect(g);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
}

function noiseBuffer(c: AudioContext, dur: number) {
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

const TWINKLE = [2093, 2349.3, 2637, 3136]; // C7 D7 E7 G7 (아주 작은 반짝임용)

// 잡음을 좁은 대역으로 걸러내면 소리가 많이 줄어서, 그만큼 키워 줘요
const NOISE_BOOST = 5;

let longNoise: AudioBuffer | null = null;
function sharedNoise(c: AudioContext) {
  if (!longNoise || longNoise.sampleRate !== c.sampleRate) longNoise = noiseBuffer(c, 2);
  return longNoise;
}

// 스노우볼을 흔들 때: 포근한 눈이 샤라라락 흩날리는 소리
export function playShake(power = 1) {
  const c = getCtx();
  if (!c || !master) return;
  const p = Math.min(1.6, power);
  const t = c.currentTime;
  const noise = sharedNoise(c);

  // 1) 포근하게 깔리는 바람 같은 바닥 소리
  {
    const src = c.createBufferSource();
    src.buffer = noise;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1500;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 260;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09 * p * NOISE_BOOST * 0.6, t + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    src.connect(hp).connect(lp).connect(g).connect(master);
    src.start(t, Math.random() * 0.5, 1.7);
  }

  // 2) 샤라라락: 아주 짧고 고운 알갱이들이 흩어져요
  const grains = 16 + Math.round(p * 6);
  for (let i = 0; i < grains; i++) {
    const k = i / grains;
    const at = t + 0.02 + k * 0.95 + Math.random() * 0.04;
    const dur = 0.05 + Math.random() * 0.08;
    const src = c.createBufferSource();
    src.buffer = noise;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2600 + Math.random() * 4400; // 폰 스피커에서도 들리게 너무 높지 않게
    bp.Q.value = 1.6 + Math.random() * 1.6;
    const g = c.createGain();
    const vol = (0.11 + Math.random() * 0.09) * p * (1 - k * 0.6) * NOISE_BOOST;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(bp).connect(g).connect(master);
    src.start(at, Math.random() * 1.5, dur + 0.02);
  }

  // 3) 눈에 반짝 빛이 스치는 듯한 아주 작은 소리
  for (let i = 0; i < 3; i++) {
    const f = TWINKLE[Math.floor(Math.random() * TWINKLE.length)];
    chime(c, t + 0.1 + i * 0.22 + Math.random() * 0.1, f, 0.55, 0.02);
  }
}

// 장식이 눈 위에 내려앉을 때: 폭신
export function playLand() {
  const c = getCtx();
  if (!c || !master) return;
  const now = performance.now();
  if (now - lastLand < 80 || Math.random() < 0.4) return;
  lastLand = now;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = sharedNoise(c);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900 + Math.random() * 500;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.07 * NOISE_BOOST * 0.6, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(lp).connect(g).connect(master);
  src.start(t, Math.random() * 1.5, 0.12);
}

// 편지를 부칠 때: 쓱 + 딩동
export function playSend() {
  const c = getCtx();
  if (!c || !master) return;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.3);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(500, t);
  bp.frequency.exponentialRampToValueAtTime(2600, t + 0.26);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.1 * NOISE_BOOST * 0.5, t + 0.12);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  src.connect(bp).connect(g).connect(master);
  src.start(t);
  chime(c, t + 0.26, 1568, 0.9, 0.08);
  chime(c, t + 0.4, 2093, 1.3, 0.08);
}

// 폴라로이드를 열 때: 바스락
export function playOpen() {
  const c = getCtx();
  if (!c || !master) return;
  const t = c.currentTime;
  for (let i = 0; i < 6; i++) {
    const start = t + i * 0.04 + Math.random() * 0.03;
    const dur = 0.03 + Math.random() * 0.04;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, dur);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2200 + Math.random() * 1500;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.05, start + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(hp).connect(g).connect(master);
    src.start(start);
  }
}

// 켜기 버튼을 눌렀을 때 들려주는 작은 소리
export function playPreview() {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  chime(c, t, 1760, 0.7, 0.07);
  chime(c, t + 0.1, 2349.3, 0.9, 0.07);
}
