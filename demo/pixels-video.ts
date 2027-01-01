import { BufferTarget, CanvasSource, getFirstEncodableVideoCodec, Mp4OutputFormat, Output } from 'mediabunny';
import { thinker, ROOM, type MarkState, type MaterialName, type ThinkingMark, type Wish } from '../registry/default/dither-marks';
import type { Colors } from '../registry/default/dither-parts';

type Scene = { state: MarkState; doing: string; seconds: number };
/** A run of the ball as a square MP4, drawn a frame at a time, so it is smooth however slow the machine is. */
export async function exportRun({ mark, material, scenes, colors, dark, signal, onProgress, size = 1080, fps = 30 }: { mark: ThinkingMark; material?: MaterialName; scenes: Scene[]; colors: Colors; dark: boolean; signal: AbortSignal; onProgress: (share: number) => void; size?: number; fps?: number }): Promise<Blob> {
  const codec = await getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], { width: size, height: size }); if (!codec) throw new Error('This browser cannot encode video.');
  const ball = document.createElement('canvas'), out = Object.assign(document.createElement('canvas'), { width: size, height: size }), pen = out.getContext('2d')!;
  const wish: Wish = { mark, material, going: false, busy: false, held: false, failed: false, away: 0, pointer: { x: 0, y: 0, in: false } }, draw = thinker(ball, wish, size * 0.86 / ROOM / Math.max(1, Math.min(3, devicePixelRatio || 1)));
  draw.color(colors, dark);
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() }), source = new CanvasSource(out, { codec, bitrate: Math.round(size * size * fps * 0.2), keyFrameInterval: 2 });
  output.addVideoTrack(source, { frameRate: fps }); await output.start();
  const total = Math.round(scenes.reduce((sum, scene) => sum + scene.seconds, 0) * fps); let scene = 0, until = scenes[0].seconds;
  for (let i = 0; i < total; i++) {
    if (signal.aborted) { await output.cancel(); throw new DOMException('Stopped.', 'AbortError'); }
    const at = i / fps; while (at >= until && scene < scenes.length - 1) until += scenes[++scene].seconds;
    const { state, doing } = scenes[scene]; Object.assign(wish, { going: state === 'thinking' || state === 'writing' || state === 'waiting', busy: state === 'thinking', held: state === 'waiting', failed: state === 'failed', doing });
    draw.draw(at + 1, 1 / fps, false); pen.fillStyle = dark ? '#111113' : '#ffffff'; pen.fillRect(0, 0, size, size); pen.drawImage(ball, (size - ball.width) / 2, (size - ball.height) / 2);
    await source.add(at, 1 / fps); onProgress((i + 1) / total);
  }
  await output.finalize();
  return new Blob([(output.target as BufferTarget).buffer!], { type: 'video/mp4' });
}
