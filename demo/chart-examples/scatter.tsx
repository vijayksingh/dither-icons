import { ScatterChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Visits(look: Look) {
  return (
    <ScatterChart
      data={visits}
      x="minutes"
      y="spent"
      name="visit"
      group="kind"
      xUnit="min"
      format={(value) => `£${value}`}
      title="Visits"
      caption="Money spent by minutes stayed"
      {...look}
    />
  );
}

// One visit in each row: a name, how long it lasted, what was spent, and where.
const visits = (
  [
    [6, 3.4], [8, 3.8], [5, 2.9], [9, 4.6], [7, 3.2], [11, 5.1], [4, 3.1], [10, 4.2], [12, 6.4],
    [8, 3.0], [6, 4.4], [9, 3.6], [13, 5.8], [7, 4.9], [5, 3.7], [10, 5.5], [42, 9.5], [55, 12.4],
    [38, 7.8], [61, 14.2], [47, 8.9], [72, 11.6], [35, 10.1], [50, 13.3], [66, 9.7], [44, 11.2],
    [58, 8.4], [80, 15.1], [29, 6.9], [52, 10.6],
  ] as const
).map(([minutes, spent], i) => ({
  visit: `Visit ${i + 1}`,
  minutes,
  spent,
  kind: minutes < 20 ? 'Takeaway' : 'Sitting in',
}));
