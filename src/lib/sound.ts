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
let unlocked = false;
export function unlockAudio() {
  unlocked = true;
  getCtx();
  syncCarol();
}

// ---- 캐롤 배경음: 징글벨(저작권 만료곡) 후렴을 오르골 소리로 합성해 반복해요 ----
const NOTE = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 } as const;
type Note = [keyof typeof NOTE | "-", number]; // [음, 박자 수]
const JINGLE: Note[] = [
  ["E", 1], ["E", 1], ["E", 2],
  ["E", 1], ["E", 1], ["E", 2],
  ["E", 1], ["G", 1], ["C", 1.5], ["D", 0.5],
  ["E", 4],
  ["F", 1], ["F", 1], ["F", 1.5], ["F", 0.5],
  ["F", 1], ["E", 1], ["E", 1], ["E", 0.5], ["E", 0.5],
  ["D", 1], ["D", 1], ["E", 1], ["D", 1],
  ["G", 2], ["-", 2],
  ["-", 2],
];
const BEAT = 0.52; // 느긋한 속도 (약 115BPM)

let carolWanted = false;
let carolTimer: number | null = null;
let carolGain: GainNode | null = null;
let carolIdx = 0;
let carolNext = 0;

function carolShouldPlay() {
  return carolWanted && unlocked && isSoundOn();
}

function scheduleCarol() {
  const c = ctx;
  if (!c || !carolGain || c.state !== "running") return;
  if (carolNext < c.currentTime) carolNext = c.currentTime + 0.05;
  while (carolNext < c.currentTime + 0.9) {
    const [n, beats] = JINGLE[carolIdx];
    if (n !== "-") chime(c, carolNext, NOTE[n], 1.3, 0.13, carolGain);
    carolNext += beats * BEAT;
    carolIdx = (carolIdx + 1) % JINGLE.length;
  }
}

function startCarol() {
  const c = getCtx();
  if (!c || !master || carolTimer !== null) return;
  if (!carolGain) {
    carolGain = c.createGain();
    carolGain.connect(master);
  }
  carolGain.gain.cancelScheduledValues(c.currentTime);
  carolGain.gain.setValueAtTime(0.0001, c.currentTime);
  carolGain.gain.linearRampToValueAtTime(0.8, c.currentTime + 1.5); // 천천히 들어와요
  carolNext = c.currentTime + 0.3;
  scheduleCarol();
  carolTimer = window.setInterval(scheduleCarol, 250);
}

function stopCarol() {
  if (carolTimer !== null) {
    window.clearInterval(carolTimer);
    carolTimer = null;
  }
  if (ctx && carolGain) {
    carolGain.gain.cancelScheduledValues(ctx.currentTime);
    carolGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2); // 부드럽게 줄어들어요
  }
}

function syncCarol() {
  if (carolShouldPlay()) startCarol();
  else stopCarol();
}

// 편지가 10통 이상인 스노우볼이 화면에 있을 때 켜요
export function setCarolWanted(on: boolean) {
  carolWanted = on;
  syncCarol();
}

if (typeof window !== "undefined") {
  window.addEventListener("snowpost-sound", syncCarol);
}

function chime(
  c: AudioContext,
  t0: number,
  freq: number,
  dur: number,
  vol: number,
  dest: AudioNode | null = master,
) {
  if (!dest) return;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(dest);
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
  const bus = c.createGain();
  bus.gain.value = 0.55;
  bus.connect(master);

  // 폭닥폭닥: 베개나 눈덩이를 폭신하게 토닥이는 소리.
  // 낮은 "둥" 소리(사인파)에 부드러운 바람 소리를 살짝 얹어요. 긁히는 높은 소리는 쓰지 않아요.
  const puffs = 5 + Math.round(p * 2);
  let at = t + 0.01;
  for (let i = 0; i < puffs; i++) {
    const fade = 1 - (i / puffs) * 0.55; // 뒤로 갈수록 조금씩 작아져요
    const vol = (0.8 + Math.random() * 0.2) * fade * Math.min(1, 0.6 + p * 0.4);

    // 둥: 짧게 떨어지는 낮은 소리 (폰 스피커에서도 들리는 높이)
    const o = c.createOscillator();
    o.type = "sine";
    const f0 = 210 + Math.random() * 50;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.55, at + 0.2);
    const og = c.createGain();
    og.gain.setValueAtTime(0.0001, at);
    og.gain.linearRampToValueAtTime(0.5 * vol, at + 0.025); // 느린 시작 = 폭신함
    og.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    o.connect(og).connect(bus);
    o.start(at);
    o.stop(at + 0.3);

    // 푸: 눈이 눌리는 듯한 아주 부드러운 숨소리
    const src = c.createBufferSource();
    src.buffer = noise;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 650 + Math.random() * 200;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, at);
    ng.gain.linearRampToValueAtTime(0.35 * vol * NOISE_BOOST * 0.35, at + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    src.connect(lp).connect(ng).connect(bus);
    src.start(at, Math.random() * 1.5, 0.24);

    at += 0.15 + Math.random() * 0.1;
  }

  // 샤라라라락: 하프를 쓸어내리듯 포근한 음들이 차례로 흩날려요.
  // 잡음이 아니라 부드러운 음이라 긁히지 않고, 중간 높이라 날카롭지 않아요.
  const SPARKLE = [523.3, 587.3, 659.3, 784, 880, 1046.5]; // C5 D5 E5 G5 A5 C6
  const notes = 9 + Math.round(p * 3);
  const rise = Math.random() < 0.5;
  for (let i = 0; i < notes; i++) {
    const k = i / (notes - 1);
    const idx = Math.min(
      SPARKLE.length - 1,
      Math.floor((rise ? k : 1 - k) * SPARKLE.length * 0.999),
    );
    const when = t + 0.12 + k * 0.85 + Math.random() * 0.03;
    const loud = 0.13 * (0.55 + 0.45 * Math.sin(Math.PI * k)); // 가운데가 제일 커요
    chime(c, when, SPARKLE[idx], 0.9, loud, bus);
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

// 롤링페이퍼에 쪽지를 톡 붙일 때: 아주 작고 포근한 소리
export function playStick(pitch = 1) {
  const c = getCtx();
  if (!c || !master) return;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.4, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  g.connect(master);
  // 폰 스피커는 낮은 소리를 거의 못 내서, 아래 두 음 모두 500Hz 위쪽으로 잡아요
  for (const [mult, rel] of [[1, 1], [1.5, 0.35]] as const) {
    const o = c.createOscillator();
    o.type = "sine";
    const f0 = 520 * pitch * mult;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.75, t + 0.16);
    const og = c.createGain();
    og.gain.value = rel;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + 0.22);
  }
  // 종이가 닿는 아주 작은 바스락
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.05);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2200;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.linearRampToValueAtTime(0.12, t + 0.008);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  src.connect(lp).connect(ng).connect(master);
  src.start(t);
}

// 켜기 버튼을 눌렀을 때 들려주는 작은 소리
export function playPreview() {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  chime(c, t, 1760, 0.7, 0.07);
  chime(c, t + 0.1, 2349.3, 0.9, 0.07);
}
