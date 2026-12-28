import { BarChart, ChartHeader, ChartPlot, ChartReference } from '@unlocalhosted/dither-charts';

export default function MilkBill() {
  return (
    <BarChart
      data={week}
      x="day"
      y="spent"
      format={(value) => `£${value}`}
      title="Milk and pastries"
      max={80}
      palette="ember"
    >
      <ChartHeader />
      <ChartPlot>
        <ChartReference value={70}>Daily budget</ChartReference>
      </ChartPlot>
    </BarChart>
  );
}

const week = [
  { day: 'Mon', spent: 42 },
  { day: 'Tue', spent: 38.5 },
  { day: 'Wed', spent: 61 },
  { day: 'Thu', spent: 47.25 },
  { day: 'Fri', spent: 55 },
];
