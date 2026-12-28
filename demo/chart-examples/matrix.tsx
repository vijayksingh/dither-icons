import { MatrixChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Reviews(look: Look) {
  return (
    <MatrixChart
      data={cafes}
      x="cafe"
      y={['coffee', 'food', 'seats', 'service']}
      names={{ coffee: 'Coffee', food: 'Food', seats: 'Seats', service: 'Service' }}
      min={40}
      max={100}
      title="Customer reviews"
      caption="Out of 100. Press a column to rank by it"
      {...look}
    />
  );
}

const cafes = [
  { cafe: 'Station', coffee: 82, food: 64, seats: 41, service: 77 },
  { cafe: 'Market', coffee: 88, food: 71, seats: 58, service: 69 },
  { cafe: 'Harbour', coffee: 74, food: 85, seats: 90, service: 72 },
  { cafe: 'Library', coffee: 69, food: 52, seats: 95, service: 84 },
];
