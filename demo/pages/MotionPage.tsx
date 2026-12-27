import { MotionStudies } from '../MotionStudies';
import { MaterialControls } from '../PageParts';

export default function MotionPage() {
  return <div className="motion-page">
    <div className="icon-top"><h1 data-page-heading tabIndex={-1}>Motion</h1><MaterialControls /></div>
    <MotionStudies />
  </div>;
}
