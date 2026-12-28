import { GaugeChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './look';

export default function BeansSold(look: Look) {
  return (
    <GaugeChart
      value={342}
      max={500}
      target={400}
      targetName="Goal"
      unit="bags"
      title="Bags of beans sold"
      caption="December so far"
      {...look}
    />
  );
}
