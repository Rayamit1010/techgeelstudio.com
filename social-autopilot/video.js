/**
 * video.js — assemble native 9:16 scenes into a vertical Reel.
 *
 * Scenes are rendered at 1080x1920 before they reach this module. Keeping the
 * composition native avoids the empty white bands the old square-to-vertical
 * conversion produced.
 *
 * ffmpeg comes from the `ffmpeg-static` package: this host has no system
 * ffmpeg, and that package ships a prebuilt binary (verified executing on the
 * server: ffmpeg 7.0.2-static).
 */
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");

const FFMPEG = process.env.FFMPEG_BIN || require("ffmpeg-static");

const OUT_W = 1080, OUT_H = 1920;
const SECONDS_PER_SLIDE = 8;      // five readable scenes produce a 40-second Reel
const FPS = 30;
const BG = "white";               // matches the light creative; no black bars

/**
 * @param {string[]} slidePaths  native 1080x1920 scene images, in order
 * @param {string}   outPath     .mp4 to write
 * @param {{audioPath?: string, sceneDurations?: number[], steady?: boolean}} [options] optional licensed/original audio track
 * @returns {Promise<string>} outPath
 */
function buildReel(slidePaths, outPath, options = {}) {
  return new Promise((resolve, reject) => {
    if (!Array.isArray(slidePaths) || slidePaths.length < 2) {
      return reject(new Error(`reel needs at least 2 slides, got ${slidePaths?.length ?? 0}`));
    }
    for (const p of slidePaths) {
      if (!fs.existsSync(p)) return reject(new Error(`slide missing: ${p}`));
    }

    const durations = options.sceneDurations || slidePaths.map(() => SECONDS_PER_SLIDE);
    if (!Array.isArray(durations) || durations.length !== slidePaths.length || durations.some(d => !Number.isFinite(d) || d < .5 || d > 15) || durations.reduce((a,b) => a+b, 0) > 90) {
      return reject(new Error("Invalid scene durations"));
    }
    // Single-threading is REQUIRED on the Hostinger host, not a tuning choice.
    // Threaded filtering AND threaded x264 both die there with "-22 (Invalid
    // argument)", writing a zero-byte file, while the identical command
    // succeeds on a dev machine — so this only ever reproduces on the server.
    // These two are GLOBAL options and must precede the inputs; -threads 1 for
    // the encoder is set below. Fixing only the encoder is not enough: the
    // multi-input filter graph still failed until filter threading was capped.
    const args = ["-filter_threads", "1", "-filter_complex_threads", "1"];
    for (const [i, p] of slidePaths.entries()) {
      // -loop 1 turns a still into a stream we can give a duration.
      args.push("-framerate", String(FPS), "-loop", "1", "-t", String(durations[i]), "-i", p);
    }

    if (options.audioPath && !fs.existsSync(options.audioPath)) {
      return reject(new Error(`audio missing: ${options.audioPath}`));
    }

    const audioIndex = slidePaths.length;
    const duration = durations.reduce((a, b) => a + b, 0);
    if (options.audioPath) {
      args.push("-stream_loop", "-1", "-i", options.audioPath);
    } else {
      args.push(
        "-f", "lavfi", "-i",
        `aevalsrc=0.015*sin(2*PI*220*t)*(0.55+0.45*sin(2*PI*0.5*t))+0.008*sin(2*PI*330*t):s=44100:d=${duration}`
      );
    }

    // Per-slide: preserve the native vertical composition, then add a slow
    // push-in so the frame is never completely static.
    //
    // d=1 is load-bearing. zoompan emits `d` frames for EVERY input frame, and
    // `-loop 1 -t 3` already supplies 90 of them — so d=90 produced 90x90 frames
    // per slide and ffmpeg cheerfully rendered nine and a half MINUTES of video
    // before timing out. With d=1 each input frame yields one output frame and
    // the zoom still accumulates, because `zoom` refers to the previous frame.
    const filters = slidePaths.map((_, i) =>
      `[${i}:v]scale=${OUT_W}:${OUT_H}:force_original_aspect_ratio=decrease,` +
      `pad=${OUT_W}:${OUT_H}:(ow-iw)/2:(oh-ih)/2:${BG},` +
      `zoompan=z='${options.steady ? 1 : 'min(zoom+0.0008,1.06)'}':d=1:` +
      `x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${OUT_W}x${OUT_H}:fps=${FPS},` +
      `setsar=1[v${i}]`
    );

    const chain = slidePaths.map((_, i) => `[v${i}]`).join("");
    filters.push(`${chain}concat=n=${slidePaths.length}:v=1:a=0[outv]`);

    args.push(
      "-filter_complex", filters.join(";"),
      "-map", "[outv]",
      "-c:v", "libx264",
      // -threads 1 is REQUIRED on the Hostinger host, not a tuning choice.
      // With default multithreading libx264 dies there with "-22 (Invalid
      // argument)" and writes a zero-byte file, while the identical command
      // succeeds on a dev machine — so this only reproduces on the server.
      // Single-threaded is slower but these are short clips of still frames.
      "-threads", "1",
      "-preset", "veryfast",
      "-crf", "23",
      // yuv420p or the file simply will not play on most phones.
      "-pix_fmt", "yuv420p",
      "-r", String(FPS),
      // Hard cap. A filter-graph mistake must never be able to render an
      // unbounded file — the first version silently produced 9m34s of video.
      "-t", String(duration),
      "-movflags", "+faststart",
    );

    // With no external track, synthesize a very quiet original ambient pulse.
    // This avoids copyright risk and means every automated Reel has a sound
    // bed; operators can still override it with a licensed/original file.
    args.push("-map", `${audioIndex}:a:0`, "-c:a", "aac", "-b:a", options.audioPath ? "128k" : "96k", "-shortest");
    args.push("-y", outPath);

    execFile(FFMPEG, args, { timeout: 300000, maxBuffer: 1024 * 1024 * 16 }, (err, _out, stderr) => {
      if (err) {
        return reject(new Error(`ffmpeg failed: ${String(stderr || err.message).trim().slice(-400)}`));
      }
      if (!fs.existsSync(outPath) || fs.statSync(outPath).size < 10000) {
        return reject(new Error("ffmpeg produced no usable output"));
      }
      resolve(outPath);
    });
  });
}

/** Duration in seconds the reel will run — Instagram requires 3s-90s. */
function reelDuration(slideCount) {
  return slideCount * SECONDS_PER_SLIDE;
}

module.exports = { buildReel, reelDuration, OUT_W, OUT_H, SECONDS_PER_SLIDE };


