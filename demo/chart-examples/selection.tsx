import { useState } from 'react';
import { BarChart } from '@unlocalhosted/dither-charts';

export default function PickADay() {
  const [day, setDay] = useState<string | null>('Wed');
  const picked = week.find((row) => row.day === day);
  return (
    <>
      <BarChart
        data={week}
        x="day"
        y="cups"
        unit="cups"
        title="Cups sold"
        selected={day}
        onSelectedChange={setDay}
      />
      <p>{picked ? `${picked.day}: mostly ${picked.best}.` : 'Pick a day.'}</p>
    </>
  );
}

const week = [
  { day: 'Mon', cups: 64, best: 'Flat white' },
  { day: 'Tue', cups: 71, best: 'Flat white' },
  { day: 'Wed', cups: 58, best: 'Filter' },
  { day: 'Thu', cups: 83, best: 'Cappuccino' },
  { day: 'Fri', cups: 96, best: 'Flat white' },
];
