// Puppy and kitten growth, shared by the generator and the calculators in the browser.
// A curve is [[weeks, p10, p50, p90], ...]: percent of adult weight for dogs, kilograms for kittens.
export const LB = 2.20462;

/** [p10, p50, p90] at any age inside the curve, on straight lines between its points. */
export function at(curve, weeks) {
  const w = Math.min(curve.at(-1)[0], Math.max(curve[0][0], weeks));
  const i = Math.max(1, curve.findIndex((p) => p[0] >= w));
  const [a, b] = [curve[i - 1], curve[i]];
  const t = (w - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
}

/** Adult weight for a puppy's weight now: [low, middle, high]. Eight in ten dogs in the data fall between low and high. */
export const adultWeight = (curve, weeks, weight) => {
  const [lo, mid, hi] = at(curve, weeks);
  return [weight / hi, weight / mid, weight / lo].map((x) => x * 100);
};

/** The size group whose own curve lands closest to its own weight limits. `groups` is [{ min, max, curve }] in kg. */
export function groupFor(groups, weeks, kg) {
  const miss = (g) => {
    const adult = adultWeight(g.curve, weeks, kg)[1];
    return adult < g.min ? g.min / adult : adult > g.max ? adult / g.max : 1;
  };
  return groups.reduce((best, g) => (miss(g) < miss(best) ? g : best));
}

export const show = (x) => (x < 20 ? x.toFixed(1) : String(Math.round(x)));
