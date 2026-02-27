import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import type { VideoDocument } from '../models/Video.js';

/**
 * HLS transcoding stub — requires ffmpeg on PATH.
 */
export function transcodeToHls(inputPath: string, outputDir: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(inputPath)) {
      return reject(new Error('Input file not found'));
    }
    fs.mkdirSync(outputDir, { recursive: true });
    const playlist = path.join(outputDir, 'playlist.m3u8');

    const ffmpeg = spawn('ffmpeg', [
      '-y', '-i', inputPath,
      '-codec:v', 'libx264', '-codec:a', 'aac',
      '-hls_time', '10', '-hls_list_size', '0',
      '-f', 'hls', playlist,
    ]);

    let stderr = '';
    ffmpeg.stderr.on('data', (d: Buffer) => { stderr += d.toString(); });

    ffmpeg.on('close', (code) => {
      if (code === 0) resolve(playlist);
      else reject(new Error(`ffmpeg exited ${code}: ${stderr.slice(-500)}`));
    });

    ffmpeg.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'ENOENT') {
        reject(new Error('ffmpeg not installed — see README for setup'));
      } else reject(err);
    });
  });
}

export async function tryTranscode(
  video: VideoDocument,
  uploadDir: string,
  mediaDir: string
): Promise<string | null> {
  const input = path.join(uploadDir, video.filename);
  const outDir = path.join(mediaDir, video._id.toString());
  try {
    const playlist = await transcodeToHls(input, outDir);
    return playlist.replace(/\\/g, '/');
  } catch (err) {
    console.warn('[Transcode]', err instanceof Error ? err.message : String(err));
    return null;
  }
}
