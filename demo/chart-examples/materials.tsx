import {
  BarChart,
  ditherBars,
  gooeyBars,
  pixelBars,
  solidBars,
} from '@unlocalhosted/dither-charts';

export default function FourMaterials() {
  return (
    <div className="two-columns">
      {[ditherBars, pixelBars, gooeyBars, solidBars].map((material) => (
        <BarChart
          key={material.name}
          data={week}
          x="day"
          y="cups"
          title={material.name}
          height={110}
          variant="shaded"
          material={material}
        />
      ))}
    </div>
  );
}

const week = [
  { day: 'Mon', cups: 64 },
  { day: 'Tue', cups: 71 },
  { day: 'Wed', cups: 58 },
  { day: 'Thu', cups: 83 },
  { day: 'Fri', cups: 96 },
];
