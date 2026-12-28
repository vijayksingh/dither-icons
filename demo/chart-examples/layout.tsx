import { ChartNote, ChartPlot, ChartTitle, LineChart } from '@unlocalhosted/dither-charts';

export default function Waiting() {
  return (
    <LineChart data={hours} x="hour" y="wait" unit="minutes" height={160}>
      <ChartTitle asChild>
        <h3>The queue is longest at 9:00</h3>
      </ChartTitle>
      <ChartPlot />
      <ChartNote>Average minutes from door to order, last week.</ChartNote>
    </LineChart>
  );
}

const hours = [
  { hour: '8:00', wait: 5.5 },
  { hour: '9:00', wait: 7.2 },
  { hour: '10:00', wait: 4.1 },
  { hour: '11:00', wait: 3.6 },
  { hour: '12:00', wait: 6.8 },
  { hour: '13:00', wait: 6.1 },
  { hour: '14:00', wait: 2.9 },
];
