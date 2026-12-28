import { BarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function CupsSold() {
  return <BarChart data={week} x="day" y="cups" unit="cups" title="Cups sold" />;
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
