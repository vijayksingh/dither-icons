import { BarChart } from '@unlocalhosted/dither-charts';

export default function BeforeTheData() {
  return (
    <>
      <BarChart data={nothing} x="day" y="cups" title="Today" height={90} loading />
      <BarChart
        data={nothing}
        x="day"
        y="cups"
        title="Tomorrow"
        height={90}
        empty="The first sale will show here."
      />
    </>
  );
}

const nothing: { day: string; cups: number | null }[] = [];
