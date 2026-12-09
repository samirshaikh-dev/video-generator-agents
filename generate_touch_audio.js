// Audio Generator for "Touch Before You Buy" (VID-2026-0015)
// Generates per-beat voiceover clips, warm plucked acoustic guitar bed, and all SFX WAVs.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const AUDIO_DIR = path.join(__dirname, "remotion-project", "public", "audio", "touch");
if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

// ---------------------------------------------------------------------------
// 1. VOICEOVER CLIPS (phonetic "Milday" for "meelTe" per script.md Section 6)
// ---------------------------------------------------------------------------
const VO_CLIPS = [
  {
    id: "vo_01_priya",
    lang: "hi",
    durSec: 2.2,
    text: "Parcel toota hai, andar sab choor!",
  },
  {
    id: "vo_02a_neha",
    lang: "hi",
    durSec: 2.5,
    text: "Toota mug? Milday download kar le!",
  },
  {
    id: "vo_02b_priya",
    lang: "hi",
    durSec: 2.8,
    text: "Par photo dekh ke kaise bharosa karun?",
  },
  {
    id: "vo_03_neha",
    lang: "hi",
    durSec: 4.5,
    text: "Milday pe paas ki dukaan ka offer aur address dekh, jaake le!",
  },
  {
    id: "vo_04_priya",
    lang: "hi",
    durSec: 4.0,
    text: "Meera Mitti Ghar... pehle haath mein dekh ke loongi!",
  },
  {
    id: "vo_05a_priya",
    lang: "hi",
    durSec: 4.0,
    text: "Meera ji, Milday pe yeh mug offer dekha, yehi chahiye tha!",
  },
  {
    id: "vo_05b_meera",
    lang: "hi",
    durSec: 2.0,
    text: "Khud dekh kar lijiye!",
  },
  {
    id: "vo_06_cta",
    lang: "en-in",
    durSec: 5.5,
    text: "Download the Milday app. Now available on Play Store and App Store.",
  },
];

async function generateTTS(clip) {
  const outWav = path.join(AUDIO_DIR, `${clip.id}.wav`);
  const outMp3 = path.join(AUDIO_DIR, `${clip.id}.mp3`);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${clip.lang}&client=tw-ob&q=${encodeURIComponent(clip.text)}`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(outMp3, buf);
    console.log(`[TTS OK] ${clip.id}.mp3 (${buf.length} bytes)`);
    return true;
  } catch (err) {
    console.warn(`[TTS HTTPS SKIP] ${clip.id}: ${err.message} — generating valid silent WAV (${clip.durSec}s)`);
    const silent = new Float32Array(Math.floor(clip.durSec * SAMPLE_RATE));
    writeWav(`${clip.id}.wav`, silent);
    return false;
  }
}

// ---------------------------------------------------------------------------
// 2. PROCEDURAL 16-BIT WAV SYNTHESIS (MUSIC BED & SFX)
// ---------------------------------------------------------------------------
const SAMPLE_RATE = 44100;

function writeWav(filename, floatSamples) {
  const numSamples = floatSamples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, floatSamples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }

  const outPath = path.join(AUDIO_DIR, filename);
  fs.writeFileSync(outPath, buffer);
  console.log(`[WAV OK] ${filename} (${(numSamples / SAMPLE_RATE).toFixed(2)}s)`);
}

// Warm plucked acoustic guitar note (Karplus-Strong inspired + harmonic decay)
function addGuitarPluck(buf, startSec, freq, amp, durSec = 1.6) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  const delayLen = Math.max(2, Math.round(SAMPLE_RATE / freq));
  const ring = new Float32Array(delayLen);

  // Warm finger-pluck excitation (filtered noise + fundamental)
  for (let i = 0; i < delayLen; i++) {
    ring[i] =
      0.55 * (Math.random() * 2 - 1) +
      0.45 * Math.sin((2 * Math.PI * i) / delayLen);
  }

  let ptr = 0;
  let prev = 0;
  for (let i = 0; i < len && startIdx + i < buf.length; i++) {
    const cur = ring[ptr];
    // Low-pass damping filter for warm nylon/acoustic body
    const next = 0.994 * (0.5 * cur + 0.5 * prev);
    prev = cur;
    ring[ptr] = next;
    ptr = (ptr + 1) % delayLen;

    const env = Math.min(1, i / (0.006 * SAMPLE_RATE)) * Math.exp((-2.2 * i) / len);
    buf[startIdx + i] += cur * amp * env;
  }
}

function generateAcousticGuitarBed() {
  // 31.2 seconds (covers 3.0s to 34.0s cleanly)
  const durationSec = 31.2;
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const buf = new Float32Array(totalSamples);

  // Warm reassuring progression: Cmaj7 -> G6 -> Am7 -> Fmaj7 (100 BPM = 0.6s per beat, 2.4s per bar)
  const chords = [
    [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
    [98.0, 146.83, 196.0, 246.94, 329.63],  // G6
    [110.0, 164.81, 220.0, 261.63, 329.63], // Am7
    [87.31, 130.81, 174.61, 220.0, 329.63], // Fmaj7
  ];

  const beat = 0.3; // eighth-note arpeggio
  let t = 0.0;
  let barIdx = 0;
  while (t < durationSec - 0.5) {
    const chord = chords[barIdx % chords.length];
    const pattern = [0, 1, 2, 3, 4, 3, 2, 1];
    for (let step = 0; step < pattern.length; step++) {
      const noteTime = t + step * beat;
      if (noteTime >= durationSec - 0.3) break;
      const freq = chord[pattern[step]];
      // Swell gently after 22s (which corresponds to 25s in video)
      const swell = noteTime > 22.0 ? 0.34 : 0.24;
      addGuitarPluck(buf, noteTime, freq, swell, 1.4);
    }
    t += pattern.length * beat;
    barIdx++;
  }

  // Gentle fade-in (0.8s) and clean cut/fade at 31.0s
  const fadeIn = Math.floor(0.8 * SAMPLE_RATE);
  for (let i = 0; i < fadeIn; i++) {
    buf[i] *= i / fadeIn;
  }
  const fadeOutStart = Math.floor(30.8 * SAMPLE_RATE);
  const fadeOutLen = totalSamples - fadeOutStart;
  for (let i = 0; i < fadeOutLen; i++) {
    buf[fadeOutStart + i] *= 1 - i / fadeOutLen;
  }

  writeWav("music_guitar.wav", buf);
}

function generateBoxThudAndRattle() {
  // 1.4s: dull cardboard thud + subtle broken ceramic rattle
  const dur = 1.4;
  const buf = new Float32Array(Math.floor(dur * SAMPLE_RATE));

  // Thud at 0.1s (low pitch drop 130Hz -> 42Hz)
  for (let i = Math.floor(0.1 * SAMPLE_RATE); i < Math.floor(0.45 * SAMPLE_RATE); i++) {
    const t = (i - 0.1 * SAMPLE_RATE) / SAMPLE_RATE;
    const freq = 42 + 90 * Math.exp(-t * 18);
    const env = Math.exp(-t * 12);
    buf[i] += Math.sin(2 * Math.PI * freq * t) * 0.7 * env;
  }

  // Ceramic shard clink/rattle bursts at 0.35s, 0.52s, 0.65s
  const clinks = [
    { t: 0.35, f1: 2650, f2: 4120, amp: 0.22 },
    { t: 0.50, f1: 3180, f2: 4890, amp: 0.18 },
    { t: 0.63, f1: 2420, f2: 3750, amp: 0.12 },
  ];
  for (const c of clinks) {
    const start = Math.floor(c.t * SAMPLE_RATE);
    for (let i = 0; i < Math.floor(0.22 * SAMPLE_RATE); i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-t * 28);
      buf[start + i] +=
        (Math.sin(2 * Math.PI * c.f1 * t) * 0.6 +
          Math.sin(2 * Math.PI * c.f2 * t) * 0.4) *
        c.amp *
        env;
    }
  }

  writeWav("sfx_box_thud_rattle.wav", buf);
}

function generateDoorbellChime() {
  // Soft boutique door-bell chime ("ting!")
  const dur = 1.3;
  const buf = new Float32Array(Math.floor(dur * SAMPLE_RATE));
  for (let i = 0; i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.005);
    const env = attack * Math.exp(-t * 3.8);
    // Bright bell partials (B5 + F#6 + B6)
    const sig =
      Math.sin(2 * Math.PI * 987.77 * t) * 0.55 +
      Math.sin(2 * Math.PI * 1975.53 * t) * 0.28 +
      Math.sin(2 * Math.PI * 2960.0 * t) * 0.14;
    buf[i] = sig * env * 0.5;
  }
  writeWav("sfx_doorbell.wav", buf);
}

function generateCeramicTap() {
  // Solid glazed ceramic mug tap ("tok-ting")
  const dur = 0.5;
  const buf = new Float32Array(Math.floor(dur * SAMPLE_RATE));
  for (let i = 0; i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 22);
    const bodyEnv = Math.exp(-t * 45);
    buf[i] =
      (Math.sin(2 * Math.PI * 1420 * t) * 0.5 +
        Math.sin(2 * Math.PI * 2890 * t) * 0.3) *
        env *
        0.5 +
      Math.sin(2 * Math.PI * 320 * t) * bodyEnv * 0.35;
  }
  writeWav("sfx_ceramic_tap.wav", buf);
}

function generateUiTap() {
  // Crisp mobile UI tap pop
  const dur = 0.16;
  const buf = new Float32Array(Math.floor(dur * SAMPLE_RATE));
  for (let i = 0; i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 520 + 600 * Math.exp(-t * 60);
    const env = Math.exp(-t * 38);
    buf[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.55;
  }
  writeWav("sfx_ui_tap.wav", buf);
}

function generateWhoosh() {
  // Smooth filtered noise whoosh for transitions
  const dur = 0.35;
  const buf = new Float32Array(Math.floor(dur * SAMPLE_RATE));
  let lp = 0;
  for (let i = 0; i < buf.length; i++) {
    const t = i / dur / SAMPLE_RATE;
    const env = Math.sin(Math.PI * t);
    const noise = Math.random() * 2 - 1;
    lp = lp * 0.88 + noise * 0.12;
    buf[i] = lp * env * 0.6;
  }
  writeWav("sfx_whoosh.wav", buf);
}

function generateTransitionSting() {
  // Crisp 0.25s transition sting right at 33.8s-34.0s before silence
  const dur = 0.25;
  const buf = new Float32Array(Math.floor(dur * SAMPLE_RATE));
  for (let i = 0; i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 14);
    buf[i] =
      (Math.sin(2 * Math.PI * 659.25 * t) * 0.5 +
        Math.sin(2 * Math.PI * 987.77 * t) * 0.4 +
        Math.sin(2 * Math.PI * 1318.51 * t) * 0.3) *
      env *
      0.55;
  }
  writeWav("sfx_transition_sting.wav", buf);
}

async function main() {
  console.log("--- Generating Voiceover Clips ---");
  for (const clip of VO_CLIPS) {
    await generateTTS(clip);
  }

  console.log("--- Generating Acoustic Guitar Music Bed & SFX ---");
  generateAcousticGuitarBed();
  generateBoxThudAndRattle();
  generateDoorbellChime();
  generateCeramicTap();
  generateUiTap();
  generateWhoosh();
  generateTransitionSting();
  console.log("All audio assets generated in:", AUDIO_DIR);
}

main();
