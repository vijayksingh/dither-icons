import { useState } from 'react';
import { ForecastChart } from '@unlocalhosted/dither-charts';

export default function Storage() {
  const [limit, setLimit] = useState(350);
  const [from, setFrom] = useState('2026-11-20');
  return (
    <>
      <ForecastChart
        data={days}
        x="date"
        y="gb"
        unit="GB"
        title="Photo storage"
        limit={limit}
        onLimitChange={setLimit}
        from={from}
        onFromChange={setFrom}
        horizon={45}
        height={220}
        palette="iris"
      />
      <p>
        Forecast from {from}, with a limit of {limit} GB.
      </p>
    </>
  );
}

let used = 118;
const days = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(2026, 9, 12 + i);
  used += ((i * 17) % 9) * 0.6;
  return { date, gb: Number(used.toFixed(1)) };
});
