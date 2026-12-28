import { MatrixChart } from '@unlocalhosted/dither-charts';

export default function Practice() {
  return (
    <MatrixChart
      data={baristas}
      x="name"
      y={['art', 'shot', 'speed']}
      names={{ art: 'Latte art', shot: 'Espresso', speed: 'Under 3 min' }}
      variant="counted"
      of={5}
      title="Five tries at each"
      palette="ember"
    />
  );
}

const baristas = [
  { name: 'Asha', art: 5, shot: 5, speed: 3 },
  { name: 'Tom', art: 2, shot: 4, speed: 5 },
  { name: 'Mei', art: 4, shot: 5, speed: 4 },
];
