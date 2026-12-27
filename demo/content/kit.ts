import { components } from './components';
import live from './live.json';

/**
 * Whether the Components section is on the site: its page, its menu entry, its words and its registry files. live.json holds
 * the answer, so the registry script reads the same one.
 */
export const showComponents: boolean = live.components;

/** What Dither Kit says about itself: the homepage, its share data, its copy for readers without JavaScript and llms.txt read this. */
export const siteName = 'Dither Kit';
export const kitTitle = `${siteName}: dithered icons${showComponents ? ', charts and components' : ' and charts'} for React`;
export const kitHeading = ['Build dithered', 'interfaces in React'];
export const sceneNames = ['Eclipse', 'Orb', 'Moon over water'];
/** "13 charts, 14 components and 3 scenes", or without the components while they are off the site. */
const rest = (charts: number) => showComponents ? `${charts} charts, ${components.length} components and ${sceneNames.length} scenes` : `${charts} charts and ${sceneNames.length} scenes`;
export const kitIntro = (icons: number, charts: number) => `${siteName} is a system of ${icons} animated icons, ${rest(charts)}. Use one part by itself, or put them on a page together.`;
/** The homepage's one line under its heading. */
export const kitCount = (icons: number, charts: number) => `${icons} icons, ${rest(charts)}.`;
export const kitDescription = (icons: number, charts: number) => `Build dithered interfaces with ${icons} animated icons, ${rest(charts)}. Copy the React code or export the art. MIT licensed.`;
type KitPart = { id: 'charts' | 'icons' | 'scenes' | 'components'; name: string; text: string; caption: string; unit: string; action: string; href: string };
const parts: KitPart[] = [
  { id: 'charts', name: 'Charts', text: 'Thirteen kinds, from bars to a forecast. In this one, drag the day or the limit.', caption: 'Thirteen kinds, in four materials', unit: 'kinds', action: 'View charts', href: '/charts' },
  { id: 'icons', name: 'Icons', text: 'Each icon has its own animation. Hover over one or tap it to play.', caption: 'Hover to play', unit: 'animated', action: 'Browse icons', href: '/icons' },
  { id: 'scenes', name: 'Scenes', text: 'Edit an eclipse, an orb or a moon over water. Export PNG, MP4 or React.', caption: 'Moon over water', unit: 'editable', action: 'Open the studio', href: '/studio' },
  { id: 'components', name: 'Components', text: 'Agents at work, progress, a spinner, a placeholder and images. Move over the picture to see the original.', caption: 'Loaders and images', unit: 'to copy', action: 'View components', href: '/components' },
];
export const kitParts = parts.filter(part => showComponents || part.id !== 'components');
