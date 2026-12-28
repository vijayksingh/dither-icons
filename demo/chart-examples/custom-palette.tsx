import { RankedChart, type Palette } from '@unlocalhosted/dither-charts';

// Darkest to lightest, for each kind of page.
const mint: Palette = {
  light: ['#0b2b26', '#12594d', '#1c8a74', '#5cbfa6', '#d5f2e8'],
  dark: ['#071a17', '#0f4a40', '#22967f', '#6fd6bb', '#e2fff6'],
};

export default function Drinks() {
  return <RankedChart data={drinks} x="name" y="sold" title="Drinks" palette={mint} />;
}

const drinks = [
  { name: 'Flat white', sold: 182 },
  { name: 'Cappuccino', sold: 141 },
  { name: 'Filter', sold: 96 },
  { name: 'Tea', sold: 83 },
];
