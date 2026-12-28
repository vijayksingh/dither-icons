import { definitions, type IconDefinition } from '../../src/shapes';
import { categories, iconText, labelFor } from '../model';

export type IconGroup = { id: string; title: string; icons: IconDefinition[] };
export type IconSection = { id: string; title: string; mark: string; icons: IconDefinition[]; groups: IconGroup[] };

/** The icon that stands beside a section's name in the menu. Each comes from its own section. */
const marks: Record<string, string> = { Agents: 'agent', Models: 'claude', Companies: 'docker', Interface: 'settings', Learning: 'graduation-cap', Development: 'code', Navigation: 'arrow-right', Files: 'folder', Media: 'play', Editing: 'palette', Charts: 'chart-donut', Communication: 'mail', Devices: 'laptop', Shopping: 'cart', Places: 'map-pin' };

/** The long sections, split by what someone is looking for. A short one is a single group and needs no names. */
const split: Record<string, [title: string, icons: string][]> = {
  Agents: [
    ['Work in progress', 'agent thinking waiting plan subagents parallel hand-off message-agent report-back schedule queue watch trace'],
    ['Questions and approval', 'ask approve permission warning stop hook key thumbs-up thumbs-down'],
    ['Files and code', 'list-files read-file write-file edit-file find-in-files diff build branch merge ship receipt'],
    ['Browser and computer', 'browser click fill-form scroll new-tab resize-window computer-use screenshot preview logs'],
    ['Getting and making things', 'web-search fetch-page api-request database generate-image transcribe translate send-file'],
    ['Tools', 'tool find-tool install connector skill slash-command server sandbox'],
    ['Prompt, context and cost', 'prompt attach microphone context compact memory cost eval dataset'],
  ],
  Companies: [
    ['Languages and tools', 'git docker npm node bun typescript python rust swift react vite playwright postgres'],
    ['Products and services', 'github figma hugging-face cloudflare supabase convex posthog sentry colab apple x linkedin'],
  ],
  Interface: [
    ['Basics', 'search home menu more plus minus check close list grid sort filter settings sliders presets save-preferences cursor web-page'],
    ['Status and help', 'loading check-circle close-circle blocked info help error lifebuoy'],
    ['Accounts and privacy', 'user users lock unlock shield eye eye-off sign-in sign-out'],
    ['Saved and alerts', 'heart star bookmark pin tag bell'],
    ['Time and place', 'clock calendar globe'],
    ['Light and power', 'sun moon bolt gauge sparkles'],
    ['Page layout', 'columns dashboard board expand-view minimize panel-left-close collapse-rail drag-handle'],
    ['Reading and rewriting', 'start-at-text reading-pace reader-path simplify tighten vivid transform-scope'],
  ],
  Navigation: [
    ['Arrows', 'arrow-right arrow-left arrow-up arrow-down arrow-up-right external-link'],
    ['Chevrons', 'chevron-right chevron-left chevron-up chevron-down chevrons-up-down'],
    ['Moving around', 'refresh history zoom-in zoom-out skip-block previous-word next-word'],
  ],
  Communication: [
    ['Messages', 'mail message send inbox reply smile'],
    ['People and links', 'call video-call user-plus share link'],
  ],
  Files: [
    ['Files and folders', 'file document file-plus folder folder-open folder-plus'],
    ['Kinds of file', 'pdf spreadsheet clipboard book'],
    ['Moving and storing', 'download upload copy archive cloud trash'],
  ],
  Media: [
    ['Playing', 'play pause skip-back skip-forward repeat record'],
    ['Sound', 'volume mute microphone-off music headphones listen read-aloud'],
    ['Pictures', 'image video'],
  ],
  Editing: [
    ['Letters', 'text heading bold italic underline strikethrough quote'],
    ['Lists and layout', 'list-numbered table align-left align-center'],
    ['Tools', 'pencil eraser scissors magic-wand crop palette'],
    ['Changes', 'undo redo shuffle'],
  ],
  Learning: [
    ['Study', 'graduation-cap notebook library calculator flask hint brain concept-review learning-rhythm reading-focus orbit leaf'],
    ['Progress', 'path target milestone retry trophy streak'],
    ['Machine learning', 'tensor network sigma training-step gradient-check checkpoint batch-sampling tokenize embedding-lookup attention-focus experiment-compare'],
  ],
};

const slug = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, '-');

/** Every icon once, by section and group. An icon no group names still shows, at the end of its section. */
export const iconSections: IconSection[] = categories.slice(1).map(title => {
  const all = definitions.filter(icon => icon.category === title), id = slug(title);
  const named = (split[title] ?? []).map(([name, icons]) => ({ id: `${id}-${slug(name)}`, title: name, icons: icons.split(' ').flatMap(icon => all.find(item => item.name === icon) ?? []) }));
  const rest = all.filter(icon => !named.some(group => group.icons.includes(icon)));
  const groups = rest.length ? [...named, { id: named.length ? `${id}-more` : id, title: named.length ? 'More' : title, icons: rest }] : named;
  return { id, title, mark: marks[title] ?? all[0].name, icons: groups.flatMap(group => group.icons), groups };
});
/** The order the sections put the icons in, which previous and next follow. */
export const iconsInOrder = iconSections.flatMap(section => section.icons);
export const sectionOf = (name: string) => iconSections.find(section => section.icons.some(icon => icon.name === name))!;
export const groupOf = (name: string) => sectionOf(name).groups.find(group => group.icons.some(icon => icon.name === name))!;

/** The sections with what a search leaves in them. A section it leaves empty stays, so the menu can say so. */
export function findSections(query: string): IconSection[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return iconSections;
  const found = (icon: IconDefinition) => { const text = iconText(icon); return words.every(word => text.includes(word)); };
  return iconSections.map(section => {
    const groups = section.groups.map(group => ({ ...group, icons: group.icons.filter(found) })).filter(group => group.icons.length);
    return { ...section, groups, icons: groups.flatMap(group => group.icons) };
  });
}
/** For a search: the icon whose own name fits best, which Enter opens. */
export function bestMatch(query: string, sections: IconSection[]) {
  const words = query.trim().toLowerCase(), icons = sections.flatMap(section => section.icons), named = (icon: IconDefinition) => labelFor(icon.name).toLowerCase();
  return icons.find(icon => named(icon) === words) ?? icons.find(icon => named(icon).startsWith(words)) ?? icons[0];
}
