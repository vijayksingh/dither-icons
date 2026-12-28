import {
  BarChart,
  ChartPlot,
  ChartTitle,
  palettes,
  type PaletteName,
} from '@unlocalhosted/dither-charts';

export default function EveryPalette() {
  return (
    <div className="four-columns">
      {(Object.keys(palettes) as PaletteName[]).map((name) => (
        <BarChart key={name} data={steps} x="step" y="value" palette={name} height={64}>
          <ChartTitle asChild>
            <h3>{name}</h3>
          </ChartTitle>
          <ChartPlot axes={false} grid={false} />
        </BarChart>
      ))}
    </div>
  );
}

const steps = [3, 5, 4, 7, 9].map((value, i) => ({ step: i + 1, value }));
