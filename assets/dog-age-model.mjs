// Dog age model for the breed pages. Imported by the browser calculator and by pseo/build.mjs.
// Same curve as calculator.js: 15 human years at one, 24 at two, then a yearly rate set by adult size.
// The senior stage differs on purpose: it is the last quarter of the breed's own life expectancy (AAHA's definition)
// instead of one age per size group.
export const RATES = { small: 4, medium: 5, large: 6, giant: 7 };
const MATURE = { small: 4, medium: 4, large: 3, giant: 3 };

export const dogHuman = (age, size) =>
  age <= 1 ? age * 15 : age <= 2 ? 15 + (age - 1) * 9 : 24 + (age - 2) * RATES[size];

/** Last quarter of the middle of the life expectancy range, to the nearest half year. */
export const seniorFrom = (min, max) => Math.round(((min + max) / 2) * 0.75 * 2) / 2;

export const dogStages = ({ size, senior }) => [
  { label: 'Puppy', start: 0 },
  { label: 'Young adult', start: 1 },
  { label: 'Mature adult', start: MATURE[size] },
  { label: 'Senior', start: senior },
];

export const dogStageAt = (age, b) => dogStages(b).findLast((s) => age >= s.start).label;
