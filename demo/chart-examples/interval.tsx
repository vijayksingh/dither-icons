import { IntervalChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function BlindTasting(look: Look) {
  return (
    <IntervalChart
      data={blends}
      x="blend"
      y="score"
      low="low"
      high="high"
      title="Blind tasting"
      caption="Average score out of 10"
      {...look}
    />
  );
}

// The average score each blend got in a blind tasting, with its 95% range.
const blends = [
  { blend: 'Harvest', score: 7.9, low: 7.3, high: 8.5 },
  { blend: 'House', score: 7.6, low: 7.2, high: 8.0 },
  { blend: 'Midnight', score: 7.1, low: 6.2, high: 8.0 },
  { blend: 'Decaf', score: 6.2, low: 5.8, high: 6.6 },
  { blend: 'Breakfast', score: 5.4, low: 4.9, high: 5.9 },
];
