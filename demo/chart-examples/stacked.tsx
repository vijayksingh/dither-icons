import { StackedChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Orders(look: Look) {
  return (
    <StackedChart
      data={week}
      x="day"
      y={['coffee', 'tea', 'food']}
      names={{ coffee: 'Coffee', tea: 'Tea', food: 'Food' }}
      unit="orders"
      title="Orders"
      {...look}
    />
  );
}

const week = [
  { day: 'Mon', coffee: 64, tea: 18, food: 31 },
  { day: 'Tue', coffee: 71, tea: 15, food: 28 },
  { day: 'Wed', coffee: 58, tea: 21, food: 35 },
  { day: 'Thu', coffee: 83, tea: 17, food: 33 },
  { day: 'Fri', coffee: 96, tea: 22, food: 41 },
  { day: 'Sat', coffee: 118, tea: 34, food: 76 },
  { day: 'Sun', coffee: 89, tea: 38, food: 81 },
];
