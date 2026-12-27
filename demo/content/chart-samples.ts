/* Data for the demo and the site, the same on every load so a review is repeatable. It is made up until the models at the end, which are real. */

/*
 * Twenty weeks of lessons per day, Mon 22 Jun to Thu 5 Nov 2026, from the
 * calendar prototype's generator (demo/prototypes/heatmap.html): a habit that
 * grows, quieter weekends, a week away in August, a denser October streak.
 */
export const RUNS_MAX = 8;
function lessonsPerDay() {
  let seed = 1105;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const poisson = (l: number) => {
    const L = Math.exp(-l);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= rand();
    } while (p > L);
    return k - 1;
  };
  const rate = [3.4, 3.8, 3.6, 3.2, 2.4, 1.6, 2.0];
  return Array.from({length: 19 * 7 + 4}, (_, d) => {
    const w = Math.floor(d / 7);
    const wd = d % 7;
    const date = new Date(2026, 5, 22 + d);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    let lessons: number;
    if (w === 7) lessons = wd === 6 ? 1 : 0;
    else if (rand() < (w > 13 ? 0.03 : 0.08)) lessons = 0;
    else lessons = poisson(rate[wd] * (0.7 + 0.8 * (w / 19)));
    return {date: key, lessons};
  });
}
const CALENDAR = lessonsPerDay();

/*
 * Seventy-six days of storage, 12 Oct to 26 Dec 2026: steady growth on
 * weekdays, almost none at weekends, one clean-up in November.
 */
function storagePerDay() {
  let a = 11;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  let gb = 186;
  return Array.from({length: 76}, (_, i) => {
    const d = new Date(2026, 9, 12 + i);
    if (i) gb += (d.getDay() % 6 === 0 ? 0.6 : 4.6) + gauss() * 5.2 + (i === 33 ? -34 : 0);
    return {date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, gb};
  });
}
export const STORAGE = storagePerDay();

/* A week of coffee, twice. */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const coffee = (spent: number[]) => DAYS.map((day, i) => ({day, spent: spent[i]}));
export const COFFEE = [
  {caption: '14 – 20 Dec', days: coffee([12.5, 18, 15.25, 9, 24, 6.5, 4])},
  {caption: '21 – 27 Dec', days: coffee([16, 9.5, 21.5, 26, 7.25, 13, 11])},
];

/* Three weeks of sleep. The watch was off on the 12th. */
export const SLEEP = [6.5, 7, 6.2, 7.4, 8.1, 9, 8.3, 6.8, 6.1, 5.4, 6.6, null, 8.8, 8.2, 7.1, 6.9, 7.3, 6.4, 5.9, 8.6, 9.2].map((hours, i) => ({night: `${i + 1} Dec`, hours}));

/* Plays per song in two weeks. The songs are made up. */
const SONGS = ['Paper Moons', 'Slow Static', 'Night Bus', 'Glasshouse', 'Tin Roof', 'Low Tide', 'Ferris Wheel', 'Soft Alarm'];
const plays = (counts: number[]) => SONGS.map((song, i) => ({song, plays: counts[i]}));
export const PLAYS = [
  {caption: 'Last week', songs: plays([52, 47, 41, 36, 29, 21, 16, 9])},
  {caption: 'This week', songs: plays([33, 55, 19, 44, 12, 48, 38, 26])},
];

/* A month of spending. */
const BUDGET = ['Rent', 'Food', 'Travel', 'Fun', 'Bills'];
const spending = (amounts: number[]) => BUDGET.map((on, i) => ({on, amount: amounts[i]}));
export const SPENDING = [
  {caption: 'October', items: spending([820, 390, 240, 180, 130])},
  {caption: 'November', items: spending([820, 310, 95, 340, 150])},
];

/* Runs per day come from the calendar's generator above. */
export const RUNS = CALENDAR.map(({date, lessons}) => ({date, km: lessons}));

/* Cups a day. Nobody counted on Thursday. */
export const CUPS = [3, 5, 4, null, 6, 2, 1].map((cups, i) => ({day: DAYS[i], cups}));

/* Riders at forty stations. */
export const RIDERS = Array.from({length: 40}, (_, i) => ({station: `Station ${i + 1}`, riders: 20 + ((i * 37) % 61)}));

/* Books finished by each reader. */
export const BOOKS = [['Asha', 31], ['Tom', 27], ['Mei', 24], ['Luca', 19], ['Priya', 14], ['Sam', 8]].map(([reader, books]) => ({reader: String(reader), books: Number(books)}));

/* Minutes on a screen, by what they went on. */
export const SCREEN = DAYS.map((day, i) => ({day, reading: [42, 35, 51, 28, 20, 64, 73][i], video: [30, 44, 26, 52, 71, 95, 80][i], chat: [25, 31, 38, 29, 46, 22, 18][i]}));

/* Walks: strolls near three quarters of an hour, hikes near two hours, and some between. */
const jitter = (n: number) => { const part = (v: number) => v - Math.floor(v); return part(Math.sin(n * 127.1) * 43758.5453) + part(Math.sin(n * 311.7) * 24634.6345) - 1; };
export const WALKS = Array.from({length: 74}, (_, i) => {
  const hike = i % 5 < 2;
  return {walk: `Walk ${i + 1}`, kind: hike ? 'Hike' : 'Stroll', minutes: Math.round((hike ? 118 : 46) + jitter(i + 1) * (hike ? 62 : 38)), km: +((hike ? 8.4 : 3.6) + jitter(i + 1) * (hike ? 2.2 : 1.4) + jitter(i + 200) * (hike ? 3.4 : 2)).toFixed(1)};
});

/* A tasting out of ten, beside the coffee it usually is. */
export const TASTING = ([['Body', 7, 5], ['Sweet', 8, 6], ['Acid', 5, 8], ['Bitter', 3, 6], ['Fruit', 6, 7], ['Finish', 9, 6]] as const).map(([note, mine, house]) => ({note, mine, house}));

/* Models: published results. Read on 27 Dec 2026. */

/** The length of task each model finishes half the time, in hours of human work, with 95% ranges. METR, Time Horizon 1.1, CC BY 4.0: https://metr.org/time-horizons/ */
export const HORIZONS = ([['Claude Opus 4.6', 718.8, 316.7, 3633.8], ['Gemini 3.1 Pro', 384.1, 233.5, 694.8], ['GPT-5.2', 352.2, 198.1, 815.2], ['GPT-5.4', 341.7, 186.6, 768.8], ['Claude Opus 4.5', 293, 161.7, 623.7], ['Gemini 3 Pro', 224.3, 139.6, 379.2], ['o3', 119.7, 74.6, 190.9], ['GPT-4o', 7, 4, 12.9]] as const).map(([model, ...minutes]) => {
  const [hours, low, high] = minutes.map((m) => Number((m / 60).toPrecision(2)));
  return {model, hours, low, high};
});

/** The same study's fitted chance of finishing a task, by how long it takes a person. */
const chance = (slope: number, start: number, minutes: number) => Math.round(100 / (1 + Math.exp(-(slope * Math.log2(minutes) + start))));
export const LENGTHS = ([['1 min', 1], ['4 min', 4], ['15 min', 15], ['1 h', 60], ['4 h', 240], ['8 h', 480], ['16 h', 960]] as const).map(([length, m]) => ({length, opus: chance(-0.412, 3.912, m), gpt5: chance(-0.576, 4.417, m), sonnet: chance(-0.597, 3.535, m), gpt4o: chance(-0.563, 1.578, m)}));

/** Runs that succeeded out of six, on six tasks from the same study. */
export const TRIES = ([['Fix checkpointing', 5, 5, 3], ['Speed up inference', 6, 4, 6], ['Deduplicate data', 5, 0, 5], ['Route a network', 6, 0, 5], ['Exploit a contract', 3, 6, 1], ['Recover files', 0, 3, 0]] as const).map(([task, opus, gpt, gemini]) => ({task, opus, gpt, gemini}));

/** Coding Agent Index 2.1 and dollars a task, each model in its maker's or a partner's harness. Artificial Analysis: https://artificialanalysis.ai/agents/coding-agents */
export const COSTS = ([['Claude Opus 5.6', 10.92, 60], ['Gemini 4 Neon', 9.96, 59], ['Claude Fable 5.2', 15.47, 58], ['Claude Sonnet 5.6', 3.93, 57], ['Gemini 4 Carbon', 9.75, 55], ['GPT-6.3 Astra', 6.2, 55], ['MAI Code 2.1', 0.52, 53], ['SubQ Savant 1.5', 0.5, 51], ['Gemini Helium', 1.72, 50], ['GPT-6.2 Sol', 0.9, 50], ['DeepSeek V4.1 Flash', 0.43, 49], ['Kimi K3.1 Pro', 2.94, 49], ['Mistral 5 Flash', 0.63, 47], ['Muse Ember 1.1', 0.08, 46], ['Muse Wonder', 7.59, 44], ['Mistral 5 Nano', 0.42, 42], ['Grok 4.7', 15.35, 42], ['GLM-5.3', 5.41, 40], ['Muse Glimmer 1.5', 2.25, 36]] as const).map(([model, cost, score]) => ({model, cost, score}));

/** Average minutes of work a task, from the same page. */
export const MINUTES = ([['Claude Fable 5.2', 53.3], ['Claude Sonnet 5.6', 42.1], ['Kimi K3.1 Pro', 41.8], ['MAI Code 2.1', 37.2], ['Grok 4.7', 36.6], ['Gemini 4 Neon', 30.5], ['GPT-6.3 Astra', 22.7], ['GPT-6.2 Sol', 12.6]] as const).map(([model, minutes]) => ({model, minutes}));

/** Accuracy and reliability on GAIA and τ-bench, out of 100. Princeton HAL: https://hal.cs.princeton.edu/reliability/ */
export const RELIABILITY = ([['Claude Opus 4.7', 79, 84, 80, 95], ['Claude Opus 4.5', 75, 82, 84, 94], ['Gemini 3.5 Flash', 80, 77, 81, 97], ['Gemini 3.1 Pro', 79, 78, 80, 94], ['GPT-5.5', 71, 72, 82, 96], ['Claude Sonnet 4', 67, 77, 79, 95]] as const).map(([model, accuracy, consistent, predictable, robust]) => ({model, accuracy, consistent, predictable, robust}));
