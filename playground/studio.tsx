// Dev-only mount of the Studio until it becomes a site route.
import {createRoot} from 'react-dom/client';
import '../demo/style.css';
import {Studio} from '../demo/studio/Studio';

createRoot(document.getElementById('root')!).render(<Studio/>);
