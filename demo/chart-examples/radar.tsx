import { RadarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Tasting(look: Look) {
  return (
    <RadarChart
      data={notes}
      x="note"
      y="kenya"
      against="house"
      againstName="House blend"
      max={10}
      title="Kenya AA"
      caption="Out of 10"
      {...look}
    />
  );
}

const notes = [
  { note: 'Body', kenya: 6, house: 8 },
  { note: 'Sweetness', kenya: 8, house: 6 },
  { note: 'Acidity', kenya: 9, house: 4 },
  { note: 'Bitterness', kenya: 3, house: 6 },
  { note: 'Fruit', kenya: 9, house: 3 },
  { note: 'Aftertaste', kenya: 7, house: 6 },
];
