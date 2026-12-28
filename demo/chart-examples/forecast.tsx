import { ForecastChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function Members(look: Look) {
  return (
    <ForecastChart
      data={days}
      x="date"
      y="members"
      unit="members"
      title="Loyalty card"
      defaultLimit={1000}
      limitLabel="goal"
      {...look}
    />
  );
}

// Made-up members for 70 days, one row for each day: more join on weekdays.
let members = 412;
const days = Array.from({ length: 70 }, (_, i) => {
  const date = new Date(2026, 9, 12 + i);
  members += (date.getDay() % 6 === 0 ? 1 : 4) + ((i * 29) % 11) - 4;
  return { date, members };
});
