import { LineChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Customers(look: Look) {
  return (
    <LineChart
      data={days}
      x="date"
      y="customers"
      unit="customers"
      title="Customers"
      caption="Closed on the 7th"
      {...look}
    />
  );
}

const days = [
  { date: '1 Dec', customers: 41 },
  { date: '2 Dec', customers: 48 },
  { date: '3 Dec', customers: 44 },
  { date: '4 Dec', customers: 57 },
  { date: '5 Dec', customers: 72 },
  { date: '6 Dec', customers: 80 },
  { date: '7 Dec', customers: null }, // closed
  { date: '8 Dec', customers: 46 },
  { date: '9 Dec', customers: 52 },
  { date: '10 Dec', customers: 49 },
  { date: '11 Dec', customers: 63 },
  { date: '12 Dec', customers: 78 },
  { date: '13 Dec', customers: 91 },
  { date: '14 Dec', customers: 68 },
];
