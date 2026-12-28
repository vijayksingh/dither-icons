import { BarChart, type Picture } from '@unlocalhosted/dither-charts';

// Ripples from the middle. u runs left to right and v top to bottom, both from 0 to 1.
const ripples: Picture = (u, v) => {
  const away = Math.hypot((u - 0.5) * 2, v - 0.5);
  return 0.5 + 0.45 * Math.cos(away * 28) * (1 - away * 0.6);
};

export default function CupsSold() {
  return (
    <BarChart
      data={week}
      x="day"
      y="cups"
      title="Cups sold"
      variant="window"
      picture={ripples}
      palette="riso"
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
