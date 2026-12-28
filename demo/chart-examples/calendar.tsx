import { CalendarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function OnlineOrders(look: Look) {
  return (
    <CalendarChart
      data={days}
      x="date"
      y="orders"
      unit="orders"
      title="Online orders"
      caption="Closed for a week in September"
      {...look}
    />
  );
}

// Made-up orders from 3 August to 20 December: busier at weekends, closed for a week in September.
const days = Array.from({ length: 140 }, (_, i) => {
  const date = new Date(2026, 7, 3 + i);
  const weekend = date.getDay() % 6 === 0;
  const closed = i >= 42 && i < 49;
  return { date, orders: closed ? null : (weekend ? 9 : 3) + ((i * 37) % 7) + Math.floor(i / 28) };
});
