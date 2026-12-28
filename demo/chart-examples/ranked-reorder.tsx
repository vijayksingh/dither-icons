import { useState } from 'react';
import { RankedChart } from '@unlocalhosted/dither-charts';

export default function Seasons() {
  const [isSummer, setIsSummer] = useState(false);
  return (
    <>
      <RankedChart
        data={isSummer ? summer : winter}
        x="name"
        y="sold"
        unit="sold"
        title="Drinks"
        caption={isSummer ? 'July' : 'December'}
        palette="riso"
      />
      <button type="button" onClick={() => setIsSummer(!isSummer)}>
        Show {isSummer ? 'December' : 'July'}
      </button>
    </>
  );
}

const winter = [
  { name: 'Flat white', sold: 182 },
  { name: 'Cappuccino', sold: 141 },
  { name: 'Filter', sold: 96 },
  { name: 'Hot chocolate', sold: 88 },
  { name: 'Iced latte', sold: 12 },
];
const summer = [
  { name: 'Flat white', sold: 120 },
  { name: 'Cappuccino', sold: 63 },
  { name: 'Filter', sold: 71 },
  { name: 'Hot chocolate', sold: 9 },
  { name: 'Iced latte', sold: 164 },
];
