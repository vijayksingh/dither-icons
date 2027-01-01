import { definitions, type IconDefinition, type IconPalette, type Texture } from '../src';
import packageInfo from '../package.json';

/** `light` is ink for a white page: Radix Colors text steps, since a dithered shape shows about half its color. */
export const palettes = [
  { name: 'Iris', dark: '#bea5f5', light: '#6550b9' },
  { name: 'Cobalt', dark: '#92b5ff', light: '#3a5bc7' },
  { name: 'Jade', dark: '#86d5b5', light: '#208368' },
  { name: 'Amber', dark: '#eac282', light: '#ab6400' },
  { name: 'Coral', dark: '#f2a08c', light: '#d13415' },
  { name: 'Rose', dark: '#eba0c2', light: '#cb1d63' },
  { name: 'Citron', dark: '#d0e99a', light: '#5c7c2f' },
  { name: 'Graphite', dark: '#d2d6dc', light: '#202020' },
];
export const textures: Texture[] = ['color', 'soft', 'dither', 'solid'];
/** Color and soft bring palettes; the other two take one ink. */
export const hasPalettes = (texture: Texture) => texture === 'color' || texture === 'soft';
/** The newest kinds first: the row scrolls, and they would start out of sight. */
export const categories = ['All icons', ...new Set(['Agents', 'Models', 'Companies', 'Interface', ...definitions.map(icon => icon.category)])];
const featured = ['claude', 'agent', 'image', 'github', 'palette', 'hugging-face', 'openai', 'rust', 'thinking', 'deepseek', 'bell', 'docker', 'chart-donut', 'gemini', 'browser', 'bun', 'folder', 'npm'];
export const collection = [...featured.map(name => definitions.find(icon => icon.name === name)!), ...definitions.filter(icon => !featured.includes(icon.name))];
export const labelFor = (name: string) => definitions.find(icon => icon.name === name)?.label ?? name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
export const componentName = (name: string) => name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('') + 'Icon';
export const packageVersion = packageInfo.version;
export const packageUrl = `https://www.npmjs.com/package/${packageInfo.name}`;
export const packageDownloadUrl = `/${packageInfo.name.replace(/^@/, '').replace('/', '-')}-${packageVersion}.tgz`;
/** What people write in their imports. npm knows the package by its full name and installs it under this one. */
export const importName = 'dither-icons';
export const installCommand = `npm install ${importName}@npm:${packageInfo.name}`;

/** What a search looks through: the name, the section and the other words people use for it. */
export const iconText = (icon: IconDefinition) => `${icon.name} ${icon.label ?? ''} ${icon.category} ${(icon.keywords ?? []).join(' ')}`.toLowerCase();

export function filterIcons(query: string, category: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return collection.filter(icon => {
    const text = iconText(icon);
    return (category === 'All icons' || icon.category === category) && words.every(word => text.includes(word));
  });
}

/** In color and soft, an icon brings its own palettes unless one is chosen. In one ink, it takes the color it is given. */
export function reactCode(name: string, size: number, texture: Texture, color: string, animate: boolean, palette?: IconPalette | null) {
  const component = componentName(name);
  return `import { ${component} } from '${importName}';\n\n<button\n  className="di-trigger"\n  aria-label="${labelFor(name)}"\n>\n  <${component}\n    size={${size}}\n    texture="${texture}"\n${hasPalettes(texture) ? (palette ? `    palette="${palette}"\n` : '') : `    color="${color}"\n`}    animate={${animate}}\n  />\n</button>`;
}
