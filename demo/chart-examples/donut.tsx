import { DonutChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Costs(look: Look) {
  return (
    <DonutChart
      data={costs}
      x="on"
      y="amount"
      format={(value) => `£${value.toLocaleString('en-GB')}`}
      title="Where the money goes"
      caption="December"
      {...look}
    />
  );
}

const costs = [
  { on: 'Wages', amount: 5200 },
  { on: 'Rent', amount: 2400 },
  { on: 'Beans', amount: 1650 },
  { on: 'Milk', amount: 720 },
  { on: 'Power', amount: 480 },
];
