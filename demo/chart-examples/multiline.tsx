import { MultiLineChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Branches(look: Look) {
  return (
    <MultiLineChart
      data={months}
      x="month"
      y={['station', 'market', 'harbour']}
      names={{ station: 'Station', market: 'Market', harbour: 'Harbour' }}
      unit="customers a day"
      title="Customers by shop"
      {...look}
    />
  );
}

const months = [
  { month: 'Jul', station: 58, market: 41, harbour: 30 },
  { month: 'Aug', station: 49, market: 46, harbour: 52 },
  { month: 'Sep', station: 63, market: 48, harbour: 44 },
  { month: 'Oct', station: 71, market: 55, harbour: 33 },
  { month: 'Nov', station: 76, market: 59, harbour: 26 },
  { month: 'Dec', station: 82, market: 73, harbour: 22 },
];
