/*
 * What shuffle steps through on the Charts page, besides a chart's look: the same chart with other numbers, and mostly
 * in another unit, so its marks travel to new places. A chart keeps the number of its marks, or they can't travel.
 *
 * Made-up samples get new made-up numbers. Published results never do: they switch to another measure from the same
 * source, or to another order.
 */
import { COFFEE, COSTS, CUPS, HORIZONS, LENGTHS, MINUTES, PLAYS, RIDERS, RUNS, RUNS_MAX, SLEEP, SPENDING, STORAGE, TASTING, WALKS } from './chart-samples';

const hours = (value: number) => `${value} h`, percent = (value: number) => `${value}%`, dollars = (value: number) => `$${value}`, price = (value: number) => `$${value % 1 ? value.toFixed(2) : value}`;
export const pounds = (value: number) => `£${value.toLocaleString('en-GB', { minimumFractionDigits: value % 1 ? 2 : 0 })}`;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const rows = (names: readonly string[], values: readonly (number | null)[]) => names.map((name, i) => ({ name, value: values[i] ?? null }));
/** An even scatter of whole numbers from 0 up to `range`, the same on every load. */
const spread = (i: number, step: number, range: number) => (i * step) % range;
const wave = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

const stations = RIDERS.map(({ station }) => station);
export const STATIONS = [
  { title: 'Riders by station', unit: 'riders', data: rows(stations, RIDERS.map(({ riders }) => riders)) },
  { title: 'Delays by station', unit: 'min', data: rows(stations, stations.map((_, i) => 1 + spread(i, 23, 14))) },
  { title: 'Bikes by station', unit: 'bikes', data: rows(stations, stations.map((_, i) => 5 + spread(i, 29, 47))) },
];

export const COFFEES = [
  ...COFFEE.map(({ caption, days }) => ({ title: 'Coffee money', caption, unit: undefined, format: pounds, max: 30, line: 20, lineName: 'Budget', data: rows(DAYS, days.map(({ spent }) => spent)) })),
  { title: 'Coffee cups', caption: '14 – 20 Dec', unit: 'cups', format: undefined, max: 8, line: 4, lineName: 'Limit', data: rows(DAYS, [4, 5, 4, 3, 7, 2, 1]) },
];

/** The eight models in Minutes a task, by what else the same page says about them. */
const timed = MINUTES.map(({ model }) => model as string), priced = timed.map(model => COSTS.find(row => row.model === model)!);
export const TASKS = [
  { title: 'Minutes a task', caption: 'Average · Artificial Analysis', unit: 'min', format: undefined, data: rows(timed, MINUTES.map(({ minutes }) => minutes)) },
  { title: 'Dollars a task', caption: 'Average · Artificial Analysis', unit: undefined, format: price, data: rows(timed, priced.map(({ cost }) => cost)) },
  { title: 'Coding score', caption: 'Index 2.1 · Artificial Analysis', unit: 'points', format: undefined, data: rows(timed, priced.map(({ score }) => score)) },
];

const songs = PLAYS[0].songs.map(({ song }) => song);
export const SONGS = [
  ...PLAYS.map(({ caption, songs: played }) => ({ title: 'On repeat', caption, unit: 'plays', data: rows(songs, played.map(({ plays }) => plays)) })),
  { title: 'Time played', caption: 'This week', unit: 'min', data: rows(songs, [121, 214, 63, 187, 40, 201, 150, 96]) },
];

const spent = SPENDING.map(({ caption, items }) => ({ title: 'Where it went', caption, unit: undefined, format: pounds, data: rows(items.map(({ on }) => on), items.map(({ amount }) => amount)) }));
export const MONEY = [...spent, { title: 'Where the day went', caption: 'A weekday', unit: undefined, format: hours, data: rows(['Sleep', 'Work', 'Home', 'Fun', 'Travel'], [8, 7.5, 4, 3, 1.5]) }];
export const SHARES = [
  { ...spent[1], title: 'Spending' },
  { title: 'Harvest', caption: 'Summer', unit: 'kg', format: undefined, data: rows(['Tomatoes', 'Squash', 'Beans', 'Berries', 'Herbs'], [14, 9, 6, 4, 2]) },
  { title: 'Reading', caption: 'December', unit: 'pages', format: undefined, data: rows(['Novels', 'Comics', 'Essays', 'News', 'Poems'], [310, 160, 120, 80, 45]) },
];

/** Every one reaches for 500, because a forecast keeps the scale it opened with. */
const grown = (start: number, step: (i: number, weekday: number) => number) => { let value = start; return STORAGE.map(({ date }, i) => ({ date, value: i ? value += step(i, new Date(`${date}T12:00:00`).getDay()) : value })); };
export const GROWTH = [
  { title: 'Storage used', unit: 'GB', format: undefined, limitLabel: undefined, data: STORAGE.map(({ date, gb }) => ({ date, value: gb })) },
  { title: 'Saved for a bike', unit: undefined, format: pounds, limitLabel: 'goal', data: grown(40, (i, weekday) => Math.round(weekday === 5 ? 25 + wave(i) * 10 : i === 44 ? -38 : wave(i + 90) * 3 - 1)) },
  { title: 'Pages written', unit: 'pages', format: undefined, limitLabel: 'goal', data: grown(12, (i, weekday) => Math.round(weekday % 6 === 0 ? 7 + wave(i) * 9 : wave(i + 30) * 5)) },
];

export const WEEK = [
  { title: 'Cups', caption: 'Thursday is missing', unit: 'cups', data: rows(DAYS, CUPS.map(({ cups }) => cups)) },
  { title: 'Water', caption: 'This week', unit: 'glasses', data: rows(DAYS, [6, 8, 7, 5, 9, 4, 6]) },
  { title: 'Emails sent', caption: 'This week', unit: 'emails', data: rows(DAYS, [12, 19, 8, 15, 22, 3, 1]) },
];

const nights = SLEEP.map(({ night }) => night);
export const NIGHTS = [
  { title: 'Sleep', caption: 'December', unit: 'hours', data: rows(nights, SLEEP.map(slept => slept.hours)) },
  { title: 'Pages read', caption: 'December', unit: 'pages', data: rows(nights, [18, 24, 9, 31, 40, 12, 6, 22, 35, 28, 14, 20, 44, 38, 16, 8, 27, 33, 21, 47, 30]) },
  { title: 'Time outside', caption: 'December', unit: 'min', data: rows(nights, [35, 20, 48, 62, 90, 115, 40, 28, 15, 52, 70, 124, 96, 30, 22, 45, 58, 36, 104, 132, 60]) },
];

export const CHANCES = [
  { title: 'Chance of finishing a task', caption: 'By how long it takes a person · METR', format: percent, data: LENGTHS },
  { title: 'Chance of failing a task', caption: 'By how long it takes a person · METR', format: percent, data: LENGTHS.map(({ length, opus, gpt5, sonnet, gpt4o }) => ({ length, opus: 100 - opus, gpt5: 100 - gpt5, sonnet: 100 - sonnet, gpt4o: 100 - gpt4o })) },
];

const days = RUNS.slice(-60);
export const HABITS = [
  { title: 'Morning runs', unit: 'km', max: RUNS_MAX, data: days.map(({ date, km }) => ({ date, value: km })) },
  { title: 'Guitar practice', unit: 'min', max: 60, data: days.map(({ date }, i) => ({ date, value: wave(i + 7) < .3 ? 0 : Math.round(10 + wave(i + 300) * (20 + i / 2)) })) },
];

export const OUTINGS = [
  { title: 'Walks', caption: 'Distance by time', unit: 'km', data: WALKS.map(({ walk, kind, minutes, km }) => ({ walk, kind, minutes, value: km })) },
  { title: 'Climbs', caption: 'Height by time', unit: 'm', data: WALKS.map(({ walk, kind, minutes, km }, i) => ({ walk, kind, minutes, value: Math.round(km * (kind === 'Hike' ? 34 + wave(i) * 36 : 5 + wave(i) * 16)) })) },
];

/** Task length at 80% success in minutes, with 95% ranges, in the order of HORIZONS. From the same file, https://metr.org/assets/benchmark_results_1_1.yaml, read on 2 Jan 2027. */
const SURER = [[69.87, 27.03, 170.44], [89.8, 52.03, 158.62], [66, 31.67, 131.73], [53.88, 23.96, 108.68], [49.43, 20.66, 104.64], [54.14, 25.65, 103.3], [29.98, 15.13, 57.82], [1.27, .56, 3.02]] as const;
export const REACH = [
  { title: 'Task length at 50% success', caption: 'Hours of human work · METR', format: hours, min: undefined, data: HORIZONS.map(({ model, hours: value, low, high }) => ({ model: model as string, value, low, high })) },
  { title: 'Task length at 80% success', caption: 'Minutes of human work · METR', min: .1, format: (value: number) => `${value}m`, data: HORIZONS.map(({ model }, i) => { const [value, low, high] = SURER[i].map(minutes => Number(minutes.toPrecision(2))); return { model: model as string, value, low, high }; }) },
];

/** The same prices on an even scale. The models stay in the same order from left to right, because a point follows its place in that order and not its name. */
export const SCORES = [
  { title: 'Coding score by cost', caption: 'Dollars a task · Artificial Analysis', xScale: 'log' as const, xFormat: dollars, data: COSTS.map(({ model, cost, score }) => ({ model: model as string, x: cost as number, score: score as number })) },
  { title: 'Coding score by cost', caption: 'Per 100 tasks · Artificial Analysis', xScale: 'linear' as const, xFormat: (value: number) => `$${value.toLocaleString('en-GB')}`, data: COSTS.map(({ model, cost, score }) => ({ model: model as string, x: Math.round(cost * 100), score: score as number })) },
];

const tasted = (mine: readonly number[], house: readonly number[]) => TASTING.map(({ note }, i) => ({ note, mine: mine[i], house: house[i] }));
export const COFFEE_NOTES = [
  { title: 'Ethiopia, washed', data: tasted(TASTING.map(({ mine }) => mine), TASTING.map(({ house }) => house)) },
  { title: 'Kenya, natural', data: tasted([5, 6, 9, 4, 9, 7], TASTING.map(({ house }) => house)) },
  { title: 'Brazil, honey', data: tasted([9, 9, 3, 5, 4, 7], TASTING.map(({ house }) => house)) },
];

export const TODAY = [
  { title: 'Steps today', caption: 'Target met', value: 8240, max: 10000, target: 8000, unit: undefined },
  { title: 'Water today', caption: 'One glass to go', value: 1750, max: 2500, target: 2000, unit: 'ml' },
  { title: 'Focus today', caption: 'Past the target', value: 205, max: 240, target: 180, unit: 'min' },
];

/** The measure each table is ranked by. `null` leaves the order it was published in. */
export const RANKED_BY = [null, 'accuracy', 'consistent', 'predictable', 'robust'] as const;
export const TRIED_BY = [null, 'opus', 'gpt', 'gemini'] as const;
