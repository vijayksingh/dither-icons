import { RankedChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Drinks(look: Look) {
  return (
    <RankedChart
      data={drinks}
      x="name"
      y="sold"
      unit="sold"
      title="Drinks"
      caption="This week"
      {...look}
    />
  );
}

const drinks = [
  { name: 'Flat white', sold: 182 },
  { name: 'Filter', sold: 96 },
  { name: 'Cappuccino', sold: 141 },
  { name: 'Espresso', sold: 74 },
  { name: 'Hot chocolate', sold: 58 },
  { name: 'Tea', sold: 83 },
];
