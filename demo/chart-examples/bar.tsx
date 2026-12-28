import { BarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function CupsSold(look: Look) {
  return (
    <BarChart
      data={week}
      x="day"
      y="cups"
      unit="cups"
      title="Cups sold"
      caption="This week"
      {...look}
    />
  );
}

const week = [
  { day: 'Mon', cups: 64 },
  { day: 'Tue', cups: 71 },
  { day: 'Wed', cups: 58 },
  { day: 'Thu', cups: 83 },
  { day: 'Fri', cups: 96 },
  { day: 'Sat', cups: 118 },
  { day: 'Sun', cups: 89 },
];
