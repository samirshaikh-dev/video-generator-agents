#!/usr/bin/env node
/**
 * Generate raw character shots (shot1.mp4, shot2.mp4, ...) via Google Gemini Veo API
 * directly from a meelTe prompt-package JSON file.
 *
 * Usage:
 *   node scripts/generate-veo-shots.mjs
 *   node scripts/generate-veo-shots.mjs --package outputs/VID-2026-0015/prompt-package-v1.json
 *   node scripts/generate-veo-shots.mjs --shot s1 --overwrite
 *   node scripts/generate-veo-shots.mjs --dry-run
 *
 * Environment:
 *   GEMINI_API_KEY   Required (read from process.env or .env in repo root)
 *   VEO_MODEL        Optional (default: veo-3.1-generate-preview)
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
    outDir: null,
    model: process.env.VEO_MODEL || "veo-3.1-generate-preview",
    aspectRatio: null,
    resolution: "720p",
    shotFilter: null,
    withAudio: true,
    listModels: false,
    dryRun: false,
    overwrite: false,
    pollIntervalMs: 10000,
    timeoutMs: 10 * 60 * 1000,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--package" && argv[i + 1]) opts.packagePath = path.resolve(argv[++i]);
    else if (arg === "--out-dir" && argv[i + 1]) opts.outDir = path.resolve(argv[++i]);
    else if (arg === "--model" && argv[i + 1]) opts.model = argv[++i];
    else if (arg === "--aspect-ratio" && argv[i + 1]) opts.aspectRatio = argv[++i];
    else if (arg === "--resolution" && argv[i + 1]) opts.resolution = argv[++i];
    else if (arg === "--shot" && argv[i + 1]) opts.shotFilter = argv[++i];
    else if (arg === "--no-audio") opts.withAudio = false;
    else if (arg === "--list-models") opts.listModels = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(`Usage: node scripts/generate-veo-shots.mjs [options]
  --package <path>       Prompt package JSON (default: outputs/VID-2026-0015/prompt-package-v1.json)
  --out-dir <path>       Output directory (default: outputs/<request_id>/clips)
  --model <name>         Veo model name (default: veo-3.1-generate-preview)
  --aspect-ratio <ratio> Override aspectRatio (default: from package, e.g. 9:16)
  --resolution <res>     Video resolution: 720p or 1080p (default: 720p)
  --shot <id>            Generate only one shot id (e.g. s1 or shot1)
  --no-audio             Omit spoken dialogue/SFX cues from Veo prompt
  --overwrite            Overwrite existing .mp4 files
  --dry-run              Print prompts and payloads without calling the API`);
      process.exit(0);
    }
  }
  return opts;
}

/**
 * Veo models accept discrete clip durations (4, 6, or 8 seconds).
 */
function mapVeoDuration(targetSeconds) {
  if (targetSeconds <= 4) return 4;
  if (targetSeconds <= 6) return 6;
  return 8;
}

function findOverlayBeat(pkg, shot) {
  const beats = pkg.caption_plan?.overlay_beats || [];
  return beats.find((b) => Math.abs(Number(b.start) - Number(shot.start)) < 0.5) || null;
}

function buildShotPrompt(pkg, shot, withAudio) {
  const detailed = (pkg.per_shot_ai_prompts || []).find((p) => p.shot_id === shot.id);
  const parts = [];

  if (detailed?.prompt) {
    parts.push(detailed.prompt);
  } else {
    const lock = pkg.shared_continuity_lock || {};
    if (pkg.visual_style) {
      parts.push(`Visual Style: ${pkg.visual_style}, photorealistic live-action commercial, cinematic 4K.`);
    }
    if (lock.settings && shot.setting && lock.settings[shot.setting]) {
      parts.push(`Setting (${shot.setting}): ${lock.settings[shot.setting]}`);
    }
    if (Array.isArray(lock.characters) && lock.characters.length > 0) {
      const charLines = lock.characters.map(
        (c) => `- ${c.name} (${c.age}): ${c.appearance}. Wardrobe: ${c.wardrobe}.${c.props ? ` Props: ${c.props}.` : ""}`
      );
      parts.push(`Characters:\n${charLines.join("\n")}`);
    }
    if (shot.framing) parts.push(`Framing: ${shot.framing}`);
    if (shot.action) parts.push(`Action: ${shot.action}`);
    if (shot.camera) parts.push(`Camera: ${shot.camera}`);
    parts.push("Strict Rule: Do NOT render any text, subtitles, logos, watermarks, or readable phone screens.");
  }

  if (withAudio) {
    const beat = findOverlayBeat(pkg, shot);
    if (beat?.caption) {
      const spoken = beat.caption.replace(/\bmeelTe\b/g, "Milday");
      parts.push(`7. AUDIO & DIALOGUE: Natural spoken dialogue in clear Indian Hinglish: "${spoken}". Subtle realistic room ambience and natural foley matching the action.`);
    }
  }

  return parts.join("\n\n");
}

function outputFileName(shotId, index) {
  const match = /^s(\d+)$/i.exec(shotId || "");
  if (match) return `shot${match[1]}.mp4`;
  return `${shotId || `shot${index + 1}`}.mp4`;
}

async function startVeoOperation({ apiKey, model, prompt, negativePrompt, aspectRatio, resolution, durationSeconds }) {
  const url = `${API_BASE}/models/${encodeURIComponent(model)}:predictLongRunning`;
  const body = {
    instances: [{ prompt }],
    parameters: {
      sampleCount: 1,
      aspectRatio,
      resolution,
      durationSeconds,
      ...(negativePrompt ? { negativePrompt } : {}),
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Veo API error (${res.status}): ${JSON.stringify(data)}`);
  }
  if (!data.name) {
    throw new Error(`Unexpected response (missing operation name): ${JSON.stringify(data)}`);
  }
  return data.name;
}

async function pollOperation({ apiKey, operationName, pollIntervalMs, timeoutMs }) {
  const deadline = Date.now() + timeoutMs;
  const opUrl = `${API_BASE}/${operationName}`;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, pollIntervalMs));
    const res = await fetch(opUrl, {
      headers: { "x-goog-api-key": apiKey },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(`Polling error (${res.status}): ${JSON.stringify(data)}`);
    }
    if (data.done) {
      if (data.error) {
        throw new Error(`Operation failed: ${JSON.stringify(data.error)}`);
      }
      return data;
    }
    process.stdout.write(".");
  }
  throw new Error(`Timed out after ${Math.round(timeoutMs / 1000)}s waiting for ${operationName}`);
}

async function downloadVideo({ apiKey, uri, destPath }) {
  const res = await fetch(uri, {
    headers: { "x-goog-api-key": apiKey },
  });
  if (!res.ok) {
    throw new Error(`Download failed (${res.status}) for ${uri}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buffer);
}

async function main() {
  loadDotEnv(path.join(ROOT_DIR, ".env"));
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(opts.packagePath)) {
    console.error(`Prompt package not found: ${opts.packagePath}`);
    process.exit(1);
  }

  const pkg = JSON.parse(fs.readFileSync(opts.packagePath, "utf8"));
  const outDir = opts.outDir || path.join(ROOT_DIR, "outputs", pkg.request_id || "default", "clips");
  const aspectRatio = opts.aspectRatio || pkg.target_aspect_ratio || "9:16";
  const allShots = Array.isArray(pkg.shot_plan) ? pkg.shot_plan : [];
  const modelShots = allShots.filter((s) => s.renderer === "model");

  const selectedShots = opts.shotFilter
    ? modelShots.filter(
        (s) =>
          s.id.toLowerCase() === opts.shotFilter.toLowerCase() ||
          outputFileName(s.id, 0).replace(".mp4", "").toLowerCase() === opts.shotFilter.toLowerCase()
      )
    : modelShots;

  if (selectedShots.length === 0) {
    console.error("No matching model-rendered shots found in prompt package.");
    process.exit(1);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!opts.dryRun && !apiKey) {
    console.error("Missing GEMINI_API_KEY. Set it in your environment or in a local .env file.");
    process.exit(1);
  }

  if (opts.listModels) {
    const res = await fetch(`${API_BASE}/models`, { headers: { "x-goog-api-key": apiKey } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`ListModels error (${res.status}): ${JSON.stringify(data)}`);
    const veoModels = (data.models || []).filter((m) => /veo|video/i.test(m.name));
    console.log("Available video/Veo models:", JSON.stringify(veoModels.map((m) => ({
      name: m.name,
      methods: m.supportedGenerationMethods,
    })), null, 2));
    return;
  }

  console.log(`Package: ${path.relative(ROOT_DIR, opts.packagePath)}`);
  console.log(`Out Dir: ${path.relative(ROOT_DIR, outDir)}`);
  console.log(`Model:   ${opts.model} | Aspect Ratio: ${aspectRatio} | Resolution: ${opts.resolution} | Audio: ${opts.withAudio}`);
  console.log(`Shots:   ${selectedShots.map((s) => s.id).join(", ")}\n`);

  for (let i = 0; i < selectedShots.length; i++) {
    const shot = selectedShots[i];
    const fileName = outputFileName(shot.id, i);
    const destPath = path.join(outDir, fileName);
    const durationSeconds = mapVeoDuration(Number(shot.duration) || 6);
    const prompt = buildShotPrompt(pkg, shot, opts.withAudio);

    if (fs.existsSync(destPath) && !opts.overwrite && !opts.dryRun) {
      console.log(`[skip] ${fileName} already exists (pass --overwrite to replace).`);
      continue;
    }

    if (opts.dryRun) {
      console.log(`=== [DRY RUN] ${shot.id} -> ${fileName} (${durationSeconds}s) ===`);
      console.log(prompt);
      console.log(`\nNegative Prompt: ${pkg.negative_prompt || "(none)"}\n`);
      continue;
    }

    process.stdout.write(`[gen] ${shot.id} -> ${fileName} (${durationSeconds}s) `);
    const operationName = await startVeoOperation({
      apiKey,
      model: opts.model,
      prompt,
      negativePrompt: pkg.negative_prompt,
      aspectRatio,
      resolution: opts.resolution,
      durationSeconds,
    });

    const result = await pollOperation({
      apiKey,
      operationName,
      pollIntervalMs: opts.pollIntervalMs,
      timeoutMs: opts.timeoutMs,
    });
    console.log(" done.");

    const genResponse = result.response?.generateVideoResponse;
    if (genResponse?.raiMediaFilteredCount > 0) {
      throw new Error(
        `Shot ${shot.id} filtered by RAI safety policy: ${JSON.stringify(genResponse.raiMediaFilteredReasons || [])}`
      );
    }

    const videoUri = genResponse?.generatedSamples?.[0]?.video?.uri;
    if (!videoUri) {
      throw new Error(`No video URI returned for ${shot.id}: ${JSON.stringify(result.response)}`);
    }

    await downloadVideo({ apiKey, uri: videoUri, destPath });
    console.log(`[saved] ${path.relative(ROOT_DIR, destPath)}`);
  }
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
