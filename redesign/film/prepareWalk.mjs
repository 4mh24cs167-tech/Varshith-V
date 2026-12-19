// Usage: FFMPEG=/path/to/ffmpeg node film/prepareWalk.mjs /path/to/flow.mp4
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ffmpeg = process.env.FFMPEG || "ffmpeg";
const output = (file) =>
  fileURLToPath(new URL("../public/" + file, import.meta.url));
const width = 640,
  height = 1600;
const pixels = width * height;
const decode = spawn(
  ffmpeg,
  [
    "-v",
    "error",
    "-i",
    process.argv[2],
    "-an",
    "-vf",
    "trim=start_frame=25,setpts=PTS-STARTPTS,crop=768:1920:156:0,scale=640:1600:flags=lanczos",
    "-fps_mode",
    "passthrough",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24",
    "-",
  ],
  { windowsHide: true, stdio: ["ignore", "pipe", "inherit"] },
);
const decoded = once(decode, "exit");
// Native transparent video for the main path. Keep the packed H.264
// version for browsers that decode WebM without its alpha channel.
const encode = spawn(
  ffmpeg,
  [
    "-v",
    "error",
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    "640x1600",
    "-r",
    "24",
    "-i",
    "-",
    "-an",
    "-filter_complex",
    "[0:v]scale=480:1200:flags=lanczos,format=yuva420p,split=3[web][color][mask];[color]format=yuv420p[c];[mask]alphaextract,format=yuv420p[a];[c][a]hstack[packed]",
    "-map",
    "[web]",
    "-c:v",
    "libvpx-vp9",
    "-auto-alt-ref",
    "0",
    "-b:v",
    "0",
    "-crf",
    "26",
    "-row-mt",
    "1",
    "-threads",
    "4",
    "-speed",
    "4",
    "-g",
    "24",
    "-pix_fmt",
    "yuva420p",
    output("walk.webm"),
    "-map",
    "[packed]",
    "-c:v",
    "libx264",
    "-crf",
    "18",
    "-preset",
    "fast",
    "-threads",
    "4",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    output("walk.mp4"),
  ],
  { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
);
const encoded = once(encode, "exit");
const rgb = Buffer.alloc(pixels * 3);
const alpha = new Uint8Array(pixels);
const queue = new Int32Array(pixels);
const connected = new Uint8Array(pixels);
function keyFrame(frame) {
  for (let i = 0; i < pixels; i++) {
    const r = rgb[i * 3],
      g = rgb[i * 3 + 1],
      b = rgb[i * 3 + 2];
    // The lit floor is much yellower than the green wall.
    const green = Math.min(g - r, g - (r + b) * 0.5);
    const coverage = Math.min(1, Math.max(0, (22 - green) / 15, (73 - g) / 24));
    alpha[i] = Math.round(255 * coverage * coverage * (3 - 2 * coverage));
  }
  // Keep the component containing the jacket. This rejects disconnected
  // marks on the cyclorama even when they appear between the legs.
  connected.fill(0);
  const seed = width * 600 + width / 2;
  if (alpha[seed] < 240) throw Error("Check jacket position");
  let count = 1;
  queue[0] = seed;
  connected[seed] = 1;
  function visit(i) {
    if (alpha[i] && !connected[i]) {
      connected[i] = 1;
      queue[count++] = i;
    }
  }
  for (let n = 0; n < count; n++) {
    const i = queue[n];
    visit(i - 1);
    visit(i + 1);
    visit(i - width);
    visit(i + width);
  }
  const rgba = Buffer.alloc(pixels * 4);
  // Light reaches the forward shoe first, then the lapels and finally
  // the face. Bake the moving light into the source at its original fps.
  const light = new Float32Array(height);
  for (let y = 0; y < height; y++) {
    const p = Math.min(
      1,
      Math.max(0, (frame / 24 - 0.43 * (1 - y / height) + 0.11) / 0.44),
    );
    light[y] = 0.08 + 0.92 * p * p * (3 - 2 * p);
  }
  for (let n = 0; n < count; n++) {
    const i = queue[n];
    const y = Math.floor(i / width);
    const r = rgb[i * 3],
      g = rgb[i * 3 + 1],
      b = rgb[i * 3 + 2];
    const l = light[y];
    const edge = !connected[i - 3] || !connected[i + 3] ? 1 : 0;
    const rim = edge * (1 - l) * 16;
    rgba[i * 4] = Math.min(255, r * l + (1 - l) * 9 + rim);
    rgba[i * 4 + 1] =
      Math.min(g, Math.ceil((r + b) / 2) + 1) * l + (1 - l) * 8 + rim;
    rgba[i * 4 + 2] = Math.min(255, b * l + (1 - l) * 14 + rim);
    rgba[i * 4 + 3] = alpha[i];
  }
  // Keep the original Flow face, sunglasses and body together in every frame.
  return rgba;
}

let poster,
  cursor = 0,
  frames = 0;
for await (const chunk of decode.stdout) {
  let from = 0;
  while (from < chunk.length) {
    const copied = chunk.copy(rgb, cursor, from, from + rgb.length - cursor);
    cursor += copied;
    from += copied;
    if (cursor === rgb.length) {
      poster = keyFrame(frames);
      if (!frames)
        await sharp(poster, { raw: { width, height, channels: 4 } })
          .resize(320)
          .webp({ quality: 85 })
          .toFile(output("walk-start.webp"));
      if (!encode.stdin.write(poster)) await once(encode.stdin, "drain");
      frames++;
      cursor = 0;
    }
  }
}
encode.stdin.end();
if ((await decoded)[0] || (await encoded)[0] || !frames || cursor)
  throw Error("Incomplete walk");
await sharp(poster, { raw: { width, height, channels: 4 } })
  .webp({ quality: 94 })
  .toFile(output("walk-pose.webp"));
console.log("Prepared", frames, "frames and the matching end pose");
