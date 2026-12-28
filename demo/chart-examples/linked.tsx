import { useState } from 'react';
import { BarChart, LineChart } from '@unlocalhosted/dither-charts';

export default function CupsAndWait() {
  const [day, setDay] = useState<string | null>('Fri');
  const shared = {
    data: week,
    x: 'day',
    selected: day,
    onSelectedChange: setDay,
    height: 120,
  } as const;
  return (
    <>
      <BarChart {...shared} y="cups" unit="cups" title="Cups sold" />
      <LineChart {...shared} y="wait" unit="min" title="Longest wait" palette="iris" />
    </>
  );
}

const week = [
  { day: 'Mon', cups: 64, wait: 3.1 },
  { day: 'Tue', cups: 71, wait: 3.4 },
  { day: 'Wed', cups: 58, wait: 2.8 },
  { day: 'Thu', cups: 83, wait: 4.2 },
  { day: 'Fri', cups: 96, wait: 5.6 },
  { day: 'Sat', cups: 118, wait: 7.9 },
];
