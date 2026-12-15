import { execFile, spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import { ApiError } from './errors.js';
import { scanUpload } from './clamav.js';

export const maxMediaBytes = 6 * 1024 * 1024;
export const maxVideoBytes = 18_000_000;
export type MediaKind = 'photo' | 'voice' | 'video';
const run = promisify(execFile);
const images = new Set(['jpg','png','webp']);
const audioFormats: Record<string, string> = { mp3:'mp3', wav:'wav', m4a:'mov', mp4:'mov', ogg:'ogg', webm:'matroska', aac:'aac', flac:'flac' };
const videoExtensions = new Set(['mp4', 'mov']);

function sanitizeAudio(input: Buffer, format: string) {
  return new Promise<Buffer>((resolve, reject) => {
    const process = spawn('ffmpeg', [
      '-nostdin', '-v', 'error', '-xerror', '-threads', '1', '-protocol_whitelist', 'pipe',
      '-f', format, '-i', 'pipe:0', '-map', '0:a:0', '-vn', '-sn', '-dn', '-map_metadata', '-1',
      '-map_chapters', '-1', '-t', '120', '-ac', '1', '-ar', '24000', '-b:a', '48k', '-f', 'mp3', 'pipe:1',
    ], { windowsHide: true, stdio: ['pipe','pipe','ignore'] });
    const timer = setTimeout(() => process.kill(), 12000);
    const chunks: Buffer[] = [];
    let size = 0;
    process.stdout.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 1024 * 1024) process.kill();
      else chunks.push(chunk);
    });
    process.stdin.on('error', () => process.kill());
    process.on('error', error => { clearTimeout(timer); reject(error); });
    process.on('close', code => {
      clearTimeout(timer);
      if (code !== 0 || size === 0 || size > 1024 * 1024) reject(Error('Invalid audio'));
      else resolve(Buffer.concat(chunks));
    });
    process.stdin.end(input);
  });
}

async function sanitizeVideo(input: Buffer) {
  const directory = await mkdtemp(join(tmpdir(), 'athar-private-video-'));
  const source = join(directory, 'source.mp4');
  const output = join(directory, 'playback.mp4');
  const localInput = ['-protocol_whitelist', 'file', '-f', 'mov', '-enable_drefs', '0', '-use_absolute_path', '0'];
  try {
    await writeFile(source, input, { mode: 0o600 });
    const { stdout } = await run('ffprobe', ['-v', 'error', ...localInput,
      '-i', source, '-show_entries', 'format=duration', '-of', 'csv=p=0'], { timeout: 8000, windowsHide: true });
    const duration = Number(stdout.trim());
    if (!Number.isFinite(duration) || duration <= 0 || duration > 120) {
      throw new ApiError('invalid_parameter', 'Choose a video of two minutes or less.');
    }
    await run('ffmpeg', [
      '-nostdin', '-v', 'error', '-xerror', '-threads', '1', '-filter_threads', '1', ...localInput, '-i', source,
      '-map', '0:v:0', '-map', '0:a:0?', '-sn', '-dn', '-map_metadata', '-1', '-map_chapters', '-1', '-t', '120',
      '-vf', "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
      '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-maxrate', '900k',
      '-bufsize', '1800k', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', output,
    ], { timeout: 65000, windowsHide: true });
    const bytes = await readFile(output);
    if (!bytes.length || bytes.length > maxVideoBytes) throw Error('Invalid video output');
    return bytes;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export async function prepareMedia(input: Buffer, kind: MediaKind) {
  if (!input.length || input.length > (kind === 'video' ? maxVideoBytes : maxMediaBytes)) {
    throw new ApiError('invalid_parameter', 'Invalid file size.');
  }
  const type = await fileTypeFromBuffer(input).catch(() => undefined);
  if (!type || (kind === 'photo' ? !images.has(type.ext) : kind === 'video' ? !videoExtensions.has(type.ext) : !audioFormats[type.ext])) {
    throw new ApiError('invalid_parameter', 'Unsupported media format.');
  }
  const verdict = await scanUpload(input);
  if (verdict === 'scanner_unavailable') throw new ApiError('service_unavailable', 'The file scanner is temporarily unavailable.');
  if (verdict !== 'clean') throw new ApiError('invalid_parameter', 'File rejected by the scanner.');
  try {
    if (kind === 'video') return { mime: 'video/mp4', bytes: await sanitizeVideo(input) };
    return kind === 'photo'
      ? { mime:'image/webp', bytes: await sharp(input, { limitInputPixels: 24_000_000, failOn: 'error' })
          .rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer() }
      : { mime:'audio/mpeg', bytes: await sanitizeAudio(input, audioFormats[type.ext]!) };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('invalid_parameter', 'Could not read this media file.');
  }
}
