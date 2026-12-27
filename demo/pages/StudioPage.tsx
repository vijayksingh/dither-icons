import {useLayoutEffect} from 'react';
import {useRouter} from '../routing';
import {Studio} from '../studio/Studio';

/** The Scene studio fills the window; the site shell is not rendered here. */
export default function StudioPage() {
  const {route, settle} = useRouter();
  // Same arrival as other pages (scroll reset, heading focus), without the transform.
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(frame);
  }, [route.key]);
  return <Studio/>;
}
