#!/usr/bin/env node
/**
 * Generate timed captions (.srt + 9:16 safe-area .ass) and voiceover audio (.wav)
 * using Google Gemini APIs only (no Remotion).
 *
 * Usage:
 *   node scripts/generate-gemini-audio-captions.mjs
 *   node scripts/generate-gemini-audio-captions.mjs --package outputs/VID-2026-0015/prompt-package-v1.json
 *   node scripts/generate-gemini-audio-captions.mjs --captions-only
 *   node scripts/generate-gemini-audio-captions.mjs --audio-only
 *   node scripts/generate-gemini-audio-captions.mjs --dry-run
 *
 * Environment:
 *   GEMINI_API_KEY      Required (unless --dry-run)
 *   GEMINI_TEXT_MODEL   Optional (default: gemini-2.5-flash)
 *   GEMINI_TTS_MODEL    Optional (default: gemini-2.5-flash-preview-tts)
 *   GEMINI_TTS_VOICE    Optional (default: Kore)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const DEFAULT_PACKAGE = path.join(ROOT_DIR, "outputs", "VID-2026-0015", "prompt-package-v1.json");
const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function parseArgs(argv) {
  const opts = {
    packagePath: DEFAULT_PACKAGE,
    textModel: process.env.GEMINI_TEXT_MODEL || "gemini-3.5-flash-lite",
    ttsModel: process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts",
    voice: process.env.GEMINI_TTS_VOICE || "Kore",
    captionsOnly: false,
    audioOnly: false,
    dryRun: false,
    overwrite: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--package" && argv[i + 1]) opts.packagePath = path.resolve(argv[++i]);
    else if (arg === "--text-model" && argv[i + 1]) opts.textModel = argv[++i];
    else if (arg === "--tts-model" && argv[i + 1]) opts.ttsModel = argv[++i];
    else if (arg === "--voice" && argv[i + 1]) opts.voice = argv[++i];
    else if (arg === "--captions-only") opts.captionsOnly = true;
    else if (arg === "--audio-only") opts.audioOnly = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(`Usage: node scripts/generate-gemini-audio-captions.mjs [options]
  --package <path>     Prompt package JSON (default: outputs/VID-2026-0015/prompt-package-v1.json)
  --text-model <name>  Gemini model for caption timing (default: gemini-2.5-flash)
  --tts-model <name>   Gemini TTS model for voiceover (default: gemini-2.5-flash-preview-tts)
  --voice <name>       Gemini prebuilt voice (default: Kore)
  --captions-only      Only generate .srt and .ass captions
  --audio-only         Only generate .wav voiceover clips
  --overwrite          Overwrite existing audio/caption files
  --dry-run            Validate and write deterministic captions without calling Gemini API`);
      process.exit(0);
    }
  }
  return opts;
}

function formatSrtTime(sec) {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

function formatAssTime(sec) {
  const totalCs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(totalCs / 360000);
  const m = Math.floor((totalCs % 360000) / 6000);
  const s = Math.floor((totalCs % 6000) / 100);
  const cs = totalCs % 100;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

function toSrt(segments) {
  return segments
    .map((seg, i) => `${i + 1}\n${formatSrtTime(seg.start)} --> ${formatSrtTime(seg.end)}\n${seg.text}\n`)
    .join("\n");
}

/**
 * Generates a 9:16 (1080x1920) ASS subtitle file positioned in the Y: 1200-1360px safe area.
 * ASS Alignment=2 (bottom-center) with MarginV=620 places text around Y ~ 1240-1300px.
 */
function toAss(segments) {
  const header = `[Script Info]
Title: meelTe 9:16 Safe-Area Captions
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Poppins,54,&H00FFFFFF,&H0011A7FE,&H001A1A1A,&H99000000,1,0,0,0,100,100,0,0,1,4,2,2,80,80,620,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

  const events = segments.map((seg) => {
    const highlighted = seg.text.replace(/\bmeelTe\b/g, "{\\c&H0011A7FE&}meelTe{\\c&H00FFFFFF&}");
    return `Dialogue: 0,${formatAssTime(seg.start)},${formatAssTime(seg.end)},Default,,0,0,0,,${highlighted}`;
  });

  return `${header}\n${events.join("\n")}\n`;
}

function fallbackSplitBeats(beats) {
  const segments = [];
  for (const beat of beats) {
    const parts = String(beat.caption || "")
      .split(/\s*\/\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length <= 1) {
      segments.push({ start: Number(beat.start), end: Number(beat.end), text: parts[0] || "" });
    } else {
      const span = (Number(beat.end) - Number(beat.start)) / parts.length;
      parts.forEach((text, idx) => {
        segments.push({
          start: Number((Number(beat.start) + idx * span).toFixed(2)),
          end: Number((Number(beat.start) + (idx + 1) * span).toFixed(2)),
          text,
        });
      });
    }
  }
  return segments;
}

async function fetchWithRetry(url, init, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, init);
    if (res.status !== 503 && res.status !== 429) return res;
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    } else {
      return res;
    }
  }
}

async function generateCaptionSegmentsWithGemini({ apiKey, model, beats }) {
  const url = `${API_BASE}/models/${encodeURIComponent(model)}:generateContent`;
  const prompt = `Split each caption beat into crisp, mobile-readable subtitle segments (2 to 6 words per segment) that fit cleanly within the beat's exact start and end timestamps.
Rules:
- Keep every word exact (do NOT rewrite or translate).
- Preserve exact spelling "meelTe".
- Return a JSON array of objects: [{"start": number, "end": number, "text": string}].

Beats:
${JSON.stringify(beats, null, 2)}`;

  const res = await fetchWithRetry(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Gemini caption error (${res.status}): ${JSON.stringify(data)}`);
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini caption response missing text payload.");
  }
  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Gemini caption response did not return a non-empty JSON array.");
  }
  return parsed;
}

function pcmToWavBuffer(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function generateTtsWav({ apiKey, model, voice, text, destPath }) {
  const url = `${API_BASE}/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetchWithRetry(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Gemini TTS error (${res.status}): ${JSON.stringify(data)}`);
  }

  const inline = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!inline?.data) {
    throw new Error(`Gemini TTS missing audio inlineData: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(inline.data, "base64");
  const mime = inline.mimeType || "audio/L16;rate=24000";
  const rateMatch = /rate=(\d+)/i.exec(mime);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const outBuf = mime.includes("wav") ? rawBuf : pcmToWavBuffer(rawBuf, sampleRate);

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, outBuf);
}

async function main() {
  loadDotEnv(path.join(ROOT_DIR, ".env"));
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(opts.packagePath)) {
    console.error(`Prompt package not found: ${opts.packagePath}`);
    process.exit(1);
  }

  const pkg = JSON.parse(fs.readFileSync(opts.packagePath, "utf8"));
  const reqId = pkg.request_id || "default";
  const beats = pkg.caption_plan?.overlay_beats || [];
  if (beats.length === 0) {
    console.error("No caption_plan.overlay_beats found in prompt package.");
    process.exit(1);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!opts.dryRun && !apiKey) {
    console.error("Missing GEMINI_API_KEY. Set it in your environment or in a local .env file.");
    process.exit(1);
  }

  const captionsDir = path.join(ROOT_DIR, "outputs", reqId, "captions");
  const audioDir = path.join(ROOT_DIR, "outputs", reqId, "audio");

  if (!opts.audioOnly) {
    const segments = opts.dryRun
      ? fallbackSplitBeats(beats)
      : await generateCaptionSegmentsWithGemini({ apiKey, model: opts.textModel, beats });

    fs.mkdirSync(captionsDir, { recursive: true });
    const srtPath = path.join(captionsDir, "captions.srt");
    const assPath = path.join(captionsDir, "captions.ass");
    fs.writeFileSync(srtPath, toSrt(segments), "utf8");
    fs.writeFileSync(assPath, toAss(segments), "utf8");
    console.log(`[captions] Wrote ${path.relative(ROOT_DIR, srtPath)} and ${path.relative(ROOT_DIR, assPath)} (${segments.length} segments).`);
  }

  if (!opts.captionsOnly) {
    const phoneticBrand = pkg.audio_instructions?.brand_pronunciation_phonetic || "Milday";
    const manifest = [];

    for (let i = 0; i < beats.length; i++) {
      const beat = beats[i];
      const spokenText = String(beat.caption || "")
        .replace(/\s*\/\s*/g, " ... ")
        .replace(/\bmeelTe\b/g, phoneticBrand);
      const fileName = `beat_${i + 1}.wav`;
      const destPath = path.join(audioDir, fileName);

      manifest.push({
        beat: i + 1,
        start: beat.start,
        end: beat.end,
        spoken_text: spokenText,
        file: fileName,
      });

      if (opts.dryRun) {
        console.log(`[audio dry-run] ${fileName} (${beat.start}s-${beat.end}s): "${spokenText}"`);
        continue;
      }

      if (fs.existsSync(destPath) && !opts.overwrite) {
        console.log(`[skip] ${fileName} already exists (pass --overwrite to replace).`);
        continue;
      }

      await generateTtsWav({
        apiKey,
        model: opts.ttsModel,
        voice: opts.voice,
        text: spokenText,
        destPath,
      });
      console.log(`[audio] Saved ${path.relative(ROOT_DIR, destPath)}`);
    }

    fs.mkdirSync(audioDir, { recursive: true });
    const manifestPath = path.join(audioDir, "voiceover_manifest.json");
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
    console.log(`[audio] Wrote ${path.relative(ROOT_DIR, manifestPath)}`);
  }
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
