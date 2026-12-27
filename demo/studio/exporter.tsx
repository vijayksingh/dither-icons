import {createRoot} from 'react-dom/client';
import {BufferTarget, CanvasSource, Mp4OutputFormat, Output, getFirstEncodableVideoCodec} from 'mediabunny';
import {DitherScene, type SceneDefinition, type SceneValues} from '../../registry/default/dither-scene';
import type {PaletteName} from '../../registry/default/dither-palettes';

/* PNG export at a format's exact pixels. The scene is re-rendered offscreen
   at the artboard's CSS size with `resolution` = output / CSS width, so the
   composition is identical and grain stays whole pixels. Text is then drawn
   line by line where the browser laid it out, in its own font and colour. */

type Render = {scene: SceneDefinition; values: SceneValues; palette: PaletteName; pitch: number; time: number};

/** An offscreen scene at the artboard's CSS size; `frame(t)` renders time t and resolves with its canvas. */
function mountScene(render: Omit<Render, 'time'>, cssWidth: number, cssHeight: number, resolution: number) {
  const host = Object.assign(document.createElement('div'), {ariaHidden: 'true'});
  host.style.cssText = `position:fixed;left:-100000px;top:0;width:${cssWidth}px;height:${cssHeight}px;pointer-events:none`;
  document.body.append(host);
  const root = createRoot(host);
  let pending: ((canvas: HTMLCanvasElement) => void) | undefined;
  const drawn = () => {
    const canvas = host.querySelector('canvas');
    if (canvas && canvas.width > 1 && pending) { const resolve = pending; pending = undefined; resolve(canvas); }
  };
  return {
    frame: (time: number) => new Promise<HTMLCanvasElement>((resolve, reject) => {
      pending = resolve;
      const timer = setTimeout(() => { if (pending === resolve) reject(new Error('The scene did not render.')); }, 5000);
      root.render(<DitherScene scene={render.scene} values={render.values} palette={render.palette} pitch={render.pitch}
        time={time} resolution={resolution} style={{width: '100%', height: '100%'}} onFrame={() => { clearTimeout(timer); drawn(); }}/>);
    }),
    dispose: () => setTimeout(() => { root.unmount(); host.remove(); }),
  };
}

/** Draws each rendered line of each text slot, scaled from CSS pixels to output pixels. */
function drawText(context: CanvasRenderingContext2D, artboard: HTMLElement, scale: number) {
  const origin = artboard.getBoundingClientRect();
  for (const slot of Array.from(artboard.querySelectorAll<HTMLElement>('.tt-slot'))) {
    const style = getComputedStyle(slot);
    const size = parseFloat(style.fontSize) * scale;
    context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
    context.fillStyle = style.color;
    const spacing = parseFloat(style.letterSpacing);
    (context as CanvasRenderingContext2D & {letterSpacing: string}).letterSpacing = `${(Number.isFinite(spacing) ? spacing : 0) * scale}px`;
    context.textBaseline = 'alphabetic';
    const upper = style.textTransform === 'uppercase';
    const ascent = context.measureText('Hg').fontBoundingBoxAscent;

    // Group characters into the lines the browser actually produced.
    const lines: {top: number; left: number; text: string}[] = [];
    const walker = document.createTreeWalker(slot, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === '\n') continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const box = range.getClientRects()[0];
        if (!box) continue;
        const line = lines.find(item => Math.abs(item.top - box.top) < 2);
        if (line) line.text += text[i];
        else lines.push({top: box.top, left: box.left, text: text[i]});
      }
    }
    for (const line of lines) {
      const words = upper ? line.text.toUpperCase() : line.text;
      context.fillText(words.replace(/\s+$/, ''), (line.left - origin.left) * scale, (line.top - origin.top) * scale + ascent);
    }
  }
}

export async function exportPng(render: Render, artboard: HTMLElement, width: number, height: number) {
  await document.fonts.ready;
  const box = artboard.getBoundingClientRect();
  const scale = width / box.width;
  const scene = mountScene(render, box.width, box.height, scale);
  try {
    const out = Object.assign(document.createElement('canvas'), {width, height});
    const context = out.getContext('2d')!;
    context.imageSmoothingEnabled = false;
    context.drawImage(await scene.frame(render.time), 0, 0, width, height);
    drawText(context, artboard, scale);
    return await new Promise<Blob>((resolve, reject) => out.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png'));
  } finally {
    scene.dispose();
  }
}

/** True when this browser can encode a video at this size. */
export async function canExportLoop(width: number, height: number) {
  if (typeof VideoEncoder === 'undefined') return false;
  return !!await getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], {width, height});
}

/**
 * One seamless loop as MP4. Frames are rendered at exact times i / fps, so the
 * last frame leads straight back into the first. Text is drawn once and laid
 * over every frame.
 */
export async function exportLoop(render: Omit<Render, 'time'>, artboard: HTMLElement, width: number, height: number,
  {period, fps = 30, signal, onProgress}: {period: number; fps?: number; signal?: AbortSignal; onProgress?: (done: number, total: number) => void}) {
  await document.fonts.ready;
  const codec = await getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], {width, height});
  if (!codec) throw new Error('This browser cannot encode video at this size.');
  const box = artboard.getBoundingClientRect();
  const scale = width / box.width;
  const text = Object.assign(document.createElement('canvas'), {width, height});
  drawText(text.getContext('2d')!, artboard, scale);

  const out = Object.assign(document.createElement('canvas'), {width, height});
  const context = out.getContext('2d')!;
  context.imageSmoothingEnabled = false;
  const output = new Output({format: new Mp4OutputFormat({fastStart: 'in-memory'}), target: new BufferTarget()});
  // Dither is fine, high-contrast detail: give the encoder room so dots stay crisp.
  const source = new CanvasSource(out, {codec, bitrate: Math.round(width * height * fps * .25), keyFrameInterval: 2});
  output.addVideoTrack(source, {frameRate: fps});
  await output.start();
  const scene = mountScene(render, box.width, box.height, scale);
  const total = Math.max(1, Math.round(period * fps));
  try {
    for (let i = 0; i < total; i++) {
      if (signal?.aborted) { await output.cancel(); throw new DOMException('Export canceled.', 'AbortError'); }
      context.drawImage(await scene.frame(i / fps), 0, 0, width, height);
      context.drawImage(text, 0, 0);
      await source.add(i / fps, 1 / fps);
      onProgress?.(i + 1, total);
    }
    await output.finalize();
  } finally {
    scene.dispose();
  }
  return new Blob([(output.target as BufferTarget).buffer!], {type: 'video/mp4'});
}
