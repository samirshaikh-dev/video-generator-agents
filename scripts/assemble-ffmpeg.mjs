#!/usr/bin/env node
/**
 * Assemble Veo clips, optional real app recording (clip_b.mp4), Gemini TTS voiceover (.wav),
 * and Gemini 9:16 safe-area captions (.ass) into a final 1080x1920 MP4 using FFmpeg.
 *
 * Usage:
 *   node scripts/assemble-ffmpeg.mjs
 *   node scripts/assemble-ffmpeg.mjs --package outputs/VID-2026-0015/prompt-package-v1.json
 *   node scripts/assemble-ffmpeg.mjs --keep-veo-audio
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const DEFAULT_PACKAGE = path.join(ROOT_DIR, "outputs", "VID-2026-0015", "prompt-package-v1.json");

function findFfmpeg() {
  const candidates = [
    "ffmpeg",
    path.join(process.env.LOCALAPPDATA || "", "Microsoft", "WinGet", "Links", "ffmpeg.exe"),
    "C:\\ffmpeg\\bin\\ffmpeg.exe",
  ];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ["-version"], { stdio: "ignore" });
      return bin;
    } catch {
      // try next
    }
  }
  throw new Error("ffmpeg executable not found on PATH or standard Windows install locations.");
}

function parseArgs(argv) {
  const opts = {
    packagePath: DEFAULT_PACKAGE,
    keepVeoAudio: false,
    outFile: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--package" && argv[i + 1]) opts.packagePath = path.resolve(argv[++i]);
    else if (arg === "--out" && argv[i + 1]) opts.outFile = path.resolve(argv[++i]);
    else if (arg === "--keep-veo-audio") opts.keepVeoAudio = true;
  }
  return opts;
}

function escapeAssPath(p) {
  return p.replace(/\\/g, "/").replace(/^([A-Za-z]):/, "$1\\:");
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.packagePath)) {
    console.error(`Prompt package not found: ${opts.packagePath}`);
    process.exit(1);
  }

  const ffmpeg = findFfmpeg();
  const pkg = JSON.parse(fs.readFileSync(opts.packagePath, "utf8"));
  const reqId = pkg.request_id || "default";
  const baseDir = path.join(ROOT_DIR, "outputs", reqId);
  const clipsDir = path.join(baseDir, "clips");
  const audioDir = path.join(baseDir, "audio");
  const assPath = path.join(baseDir, "captions", "captions.ass");
  const outFile = opts.outFile || path.join(baseDir, `${reqId}_gemini_final.mp4`);

  const shots = Array.isArray(pkg.shot_plan) ? pkg.shot_plan : [];
  if (shots.length === 0) {
    console.error("No shot_plan found in prompt package.");
    process.exit(1);
  }

  const tempDir = path.join(baseDir, ".tmp_ffmpeg");
  fs.mkdirSync(tempDir, { recursive: true });

  const segmentFiles = [];
  for (const shot of shots) {
    const dur = Number(shot.duration) || Number(shot.end) - Number(shot.start);
    const segOut = path.join(tempDir, `seg_${shot.id}.mp4`);

    if (shot.renderer === "model") {
      const m = /^s(\d+)$/i.exec(shot.id);
      const clipName = m ? `shot${m[1]}.mp4` : `${shot.id}.mp4`;
      const clipPath = path.join(clipsDir, clipName);
      if (!fs.existsSync(clipPath)) {
        throw new Error(`Missing Veo clip: ${clipPath}. Run generate-veo-shots.mjs first.`);
      }
      // Scale/crop to 1080x1920 @ 30fps and trim/pad to exact shot duration
      execFileSync(
        ffmpeg,
        [
          "-y",
          "-i",
          clipPath,
          "-vf",
          `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,tpad=stop_mode=clone:stop_duration=${dur}`,
          "-t",
          String(dur),
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          "-an",
          segOut,
        ],
        { stdio: "inherit" }
      );
    } else if (shot.renderer === "real_app_recording") {
      const clipB = path.join(clipsDir, "clip_b.mp4");
      if (fs.existsSync(clipB)) {
        execFileSync(
          ffmpeg,
          [
            "-y",
            "-i",
            clipB,
            "-vf",
            `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,tpad=stop_mode=clone:stop_duration=${dur}`,
            "-t",
            String(dur),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-an",
            segOut,
          ],
          { stdio: "inherit" }
        );
      } else {
        // Fallback placeholder card if clip_b.mp4 is not yet recorded
        execFileSync(
          ffmpeg,
          [
            "-y",
            "-f",
            "lavfi",
            "-i",
            `color=c=#1F1230:s=1080x1920:r=30:d=${dur}`,
            "-vf",
            "drawtext=text='meelTe App Recording (clip_b.mp4)':fontcolor=white:fontsize=44:x=(w-text_w)/2:y=(h-text_h)/2",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            segOut,
          ],
          { stdio: "inherit" }
        );
      }
    } else {
      // Deterministic branded end-card (#743BAA purple + #FEA711 orange accent)
      execFileSync(
        ffmpeg,
        [
          "-y",
          "-f",
          "lavfi",
          "-i",
          `color=c=#743BAA:s=1080x1920:r=30:d=${dur}`,
          "-vf",
          "drawtext=text='Download meelTe':fontcolor=#FFFFFF:fontsize=72:x=(w-text_w)/2:y=(h-text_h)/2-60,drawtext=text='Google Play  |  App Store':fontcolor=#FEA711:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+40",
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          segOut,
        ],
        { stdio: "inherit" }
      );
    }
    segmentFiles.push(segOut);
  }

  const concatListPath = path.join(tempDir, "concat.txt");
  fs.writeFileSync(
    concatListPath,
    segmentFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"),
    "utf8"
  );

  const silentVideo = path.join(tempDir, "video_stitched.mp4");
  execFileSync(
    ffmpeg,
    ["-y", "-f", "concat", "-safe", "0", "-i", concatListPath, "-c", "copy", silentVideo],
    { stdio: "inherit" }
  );

  const captionedVideo = path.join(tempDir, "video_captioned.mp4");
  if (fs.existsSync(assPath)) {
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-i",
        silentVideo,
        "-vf",
        `ass='${escapeAssPath(assPath)}'`,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        captionedVideo,
      ],
      { stdio: "inherit" }
    );
  } else {
    fs.copyFileSync(silentVideo, captionedVideo);
  }

  const manifestPath = path.join(audioDir, "voiceover_manifest.json");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const existingBeats = manifest.filter((b) => fs.existsSync(path.join(audioDir, b.file)));

    if (existingBeats.length > 0) {
      const inputs = ["-y", "-i", captionedVideo];
      const filterParts = [];
      const mixLabels = [];

      existingBeats.forEach((b, idx) => {
        inputs.push("-i", path.join(audioDir, b.file));
        const delayMs = Math.max(0, Math.round(Number(b.start) * 1000));
        const label = `a${idx}`;
        filterParts.push(`[${idx + 1}:a]adelay=${delayMs}|${delayMs}[${label}]`);
        mixLabels.push(`[${label}]`);
      });

      const filterComplex = `${filterParts.join(";")};${mixLabels.join("")}amix=inputs=${existingBeats.length}:normalize=0[aout]`;
      execFileSync(
        ffmpeg,
        [
          ...inputs,
          "-filter_complex",
          filterComplex,
          "-map",
          "0:v",
          "-map",
          "[aout]",
          "-c:v",
          "copy",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-shortest",
          outFile,
        ],
        { stdio: "inherit" }
      );
      fs.rmSync(tempDir, { recursive: true, force: true });
      console.log(`\n[done] Final assembled video: ${path.relative(ROOT_DIR, outFile)}`);
      return;
    }
  }

  fs.copyFileSync(captionedVideo, outFile);
  fs.rmSync(tempDir, { recursive: true, force: true });
  console.log(`\n[done] Final assembled video (no TTS audio found): ${path.relative(ROOT_DIR, outFile)}`);
}

main();
