'use client';
import {RunView, type AgentRunProps, type RunLayerProps} from './dither-agent-parts';
import {dot, dots, FAILS, GRAIN, rgb, useDots, type RGB} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * AGENT RUN: who is doing what, and who is waiting for whom?
 *
 * Every step is a bar with its name in it. Now holds still and the run slides
 * under it. A bar is flat, and dots are only where work is going on:
 *
 *   working  a short edge of dots at now, which keeps moving
 *   done     flat
 *   planned  flat and grey
 *   waiting  a few dots that drift along the middle of the lane
 *   failed   a red outline
 *
 * Each bar starts with the icon of the tool in use. A handoff leaves a step at
 * a ring and goes into the next one, and its icon travels along the line when
 * that happens. Dots keep off icons and names. At the end the whole run is in
 * view.
 *
 * Give it `startedAt` and it keeps time by itself, or pass `now`. Without
 * either the run is over.
 * ───────────────────────────────────────────────────────── */

export type {AgentRunProps, AgentStep} from './dither-agent-parts';

/** How many dots wide the edge at now is. */
const EDGE = 9;
const HIGH = 9, RED = rgb(FAILS);

function Dots({height, left, bars, links, t, still, more}: RunLayerProps) {
  const rows = Math.ceil(height / GRAIN);
  const [ref] = useDots(rows, (paint, cols, now, dark) => {
    const s = now / 1000, first = Math.ceil(left / GRAIN), text: RGB = dark ? [237, 237, 239] : [28, 28, 30];
    /** The view fades at its sides, where the run goes on. */
    const edge = (x: number) => Math.min(1, more[0] ? (x - first + 1) / 14 : 1, more[1] ? (cols - x) / 20 : 1);
    for (const bar of bars) {
      const from = Math.round(bar.from / GRAIN), to = Math.max(from + 1, Math.round(bar.to / GRAIN)), head = bar.began ? Math.max(from + 1, Math.round(bar.head / GRAIN)) : from, top = Math.round(bar.y / GRAIN), wide = to - from, color = bar.failed ? RED : rgb(bar.color), fade = bar.dim ? 0.4 : 1;
      for (let x = Math.max(first, from); x < Math.min(cols, to); x++) {
        const side = edge(x);
        if (bar.waiting) {
          // They drift toward now, a few at a time.
          if (bar.name && x <= Math.ceil(bar.name[1] / GRAIN) + 1) continue;
          const along = x + (still || !bar.live ? 0 : -Math.floor(s * 5));
          if (((along % 4) + 4) % 4 === 0) paint(x, top + 4, bar.began ? color : text, (bar.began ? 150 : 60) * fade * side);
          continue;
        }
        const been = x < head, behind = head - 1 - x;
        for (let y = 0; y < HIGH; y++) {
          // Its corners are cut by one dot.
          if (wide > 3 && (x === from || x === to - 1) && (y === 0 || y === HIGH - 1)) continue;
          const rim = y === 0 || y === HIGH - 1 || x === from || x === to - 1;
          if (!been) { paint(x, top + y, text, 18 * fade * side); continue; }
          // Flat, so its icon and its length are what is seen.
          paint(x, top + y, color, (bar.failed && rim ? 255 : bar.live ? 92 : bar.lit ? 135 : 58) * fade * side);
          // Dots only where work is going on: a short edge at now.
          if (!bar.live || bar.failed || behind >= EDGE) continue;
          const named = bar.name && x >= Math.floor(bar.name[0] / GRAIN) - 1 && x <= Math.ceil(bar.name[1] / GRAIN);
          if (named && behind > 0) continue;
          const k = 1.1 * (1 - behind / EDGE) ** 1.4 + (still ? 0 : 0.12 * Math.sin(behind * 0.7 - s * 4 + y * 0.7));
          if (k > dot(x - from, y)) paint(x, top + y, color, 255 * fade);
        }
      }
    }
    // ── Handoffs: a ring where it leaves, and a dotted line into the next step ──
    const covered = (x: number, y: number) => bars.some(bar => !bar.waiting && x >= Math.round(bar.from / GRAIN) && x < Math.round(bar.to / GRAIN) && y >= Math.round(bar.y / GRAIN) && y < Math.round(bar.y / GRAIN) + HIGH);
    for (const link of links) {
      const color = link.done ? rgb(link.color) : text, alpha = (link.done ? 255 : 70) * (link.dim ? 0.3 : 1), cells = link.path.map(([x, y]) => [Math.round(x / GRAIN), Math.round((y - 1) / GRAIN)] as const);
      let n = 0;
      for (let i = 1; i < cells.length; i++) {
        const [[ax, ay], [bx, by]] = [cells[i - 1], cells[i]], long = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), end = i === cells.length - 1;
        for (let k = 0; k < long + (end ? 1 : 0); k++, n++) {
          const x = ax + Math.sign(bx - ax) * k, y = ay + Math.sign(by - ay) * k;
          // It passes behind the steps between its ends, and is solid where it goes in.
          if (x < first || n < 2 || (!end && (n & 1 || covered(x, y))) ) continue;
          paint(x, y, color, alpha * edge(x));
        }
      }
      const [[ox, oy]] = cells;
      if (ox - 1 >= first) for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) paint(ox + x, oy + y, color, x || y ? alpha : 0);
    }
    return !still && bars.some(bar => bar.live);
  }, [bars, links, t, still]);
  return <canvas ref={ref} aria-hidden="true" style={{...dots(rows), position: 'absolute', top: 0, left: 0}}/>;
}

export function DitherAgentRun(props: AgentRunProps) {
  return <RunView {...props} Layer={Dots}/>;
}
