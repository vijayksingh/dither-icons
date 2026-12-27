import { ChartDefs, ForecastChart, dither } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import { STORAGE } from '../content/chart-samples';
import { useSite } from '../settings';

/** The chart in the changelog's entry for Dither Charts. It has a file of its own, so the page doesn't wait for the chart package. */
export default function ChangelogChart() {
  const { motion } = useSite();
  return <ChartDefs materials={[dither]} palettes={['iris']}><ForecastChart data={STORAGE} x="date" y="gb" unit="GB" title="Storage used" defaultLimit={500} height={260} palette="iris" material={dither} motion={motion ? 'auto' : 'reduced'} /></ChartDefs>;
}
