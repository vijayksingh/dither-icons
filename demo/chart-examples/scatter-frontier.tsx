import { ScatterChart } from '@unlocalhosted/dither-charts';

export default function Grinders() {
  return (
    <ScatterChart
      data={grinders}
      x="price"
      y="score"
      name="name"
      better={{ x: 'lower', y: 'higher' }}
      xScale="log"
      xFormat={(value) => `£${value}`}
      title="Grinders"
      caption="Test score by price"
      palette="iris"
    />
  );
}

const grinders = [
  { name: 'Pebble', price: 45, score: 52 },
  { name: 'Mill 2', price: 80, score: 61 },
  { name: 'Hopper', price: 95, score: 55 },
  { name: 'Burr One', price: 140, score: 74 },
  { name: 'Granite', price: 210, score: 70 },
  { name: 'Cone Pro', price: 320, score: 83 },
  { name: 'Barista X', price: 480, score: 79 },
  { name: 'Flat 64', price: 690, score: 91 },
  { name: 'Grand', price: 1200, score: 88 },
];
