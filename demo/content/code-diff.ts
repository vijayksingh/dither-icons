/** One of the four changes that fixed the night build of 28 December 2026, set over several lines. */
export const DIFF_FILE = 'registry/default/prompt-box.tsx';
const head = `const choose = (option: PromptOption) => {
  if (model === undefined) setOwnModel(option.id);
  onModelChange?.(option.id);
  setPicking(false);
  area.current?.focus();
};

`;
const tail = `
  if (more.length && files && !disabled) {
    setKept(all => [...all, ...more]);
    area.current?.focus();
  }
};

const carries = (event: DragEvent) =>
  !!files && !disabled && event.dataTransfer.types.includes('Files');
`;
export const DIFF_BEFORE = `${head}const add = (list: Iterable<File>) => {
  const more = [...list];${tail}`;
export const DIFF_AFTER = `${head}const add = (list: ArrayLike<File>) => {
  // Works without DOM.Iterable in tsconfig.json.
  const more = Array.from(list);${tail}`;
