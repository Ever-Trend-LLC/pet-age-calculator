// Small-pet age model. Imported by the browser calculator and by pseo/build.mjs, so the
// calculator, the tables, and the database can never disagree.
//
// Three anchors, straight lines between them:
//   sexual maturity                  = 13.5 human years (midpoint of the human entries in AnAge)
//   top of the typical lifespan range = 80 human years (an AgePaws choice: a long, ordinary human life)
//   longest recorded life             = 122.5 human years (the human record in AnAge)
export const MATURITY_HUMAN = 13.5;
export const TOP_HUMAN = 80;
export const RECORD_HUMAN = 122.5;

export function humanAge(age, { maturity, top, record }) {
  if (!(age > 0)) return 0;
  if (age <= maturity) return (MATURITY_HUMAN * age) / maturity;
  if (age > top) return TOP_HUMAN + ((age - top) * (RECORD_HUMAN - TOP_HUMAN)) / (record - top);
  return MATURITY_HUMAN + ((age - maturity) * (TOP_HUMAN - MATURITY_HUMAN)) / (top - maturity);
}

export const humanPerYear = ({ maturity, top }) => (TOP_HUMAN - MATURITY_HUMAN) / (top - maturity);

// Senior = last quarter of the typical range, the rule AAHA uses for dogs, applied here by analogy.
export function stages({ maturity, top }) {
  const mid = Math.max(top * 0.5, maturity);
  return [
    { label: 'Juvenile', start: 0 },
    { label: 'Young adult', start: maturity },
    { label: 'Mature adult', start: mid },
    { label: 'Senior', start: top * 0.75 },
    { label: 'Beyond typical range', start: top + 1e-9 },
  ];
}

export function stageAt(age, species) {
  return stages(species).filter((s) => age >= s.start).at(-1).label;
}

export function formatAge(years) {
  const months = Math.round(years * 12);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(`${y} year${y === 1 ? '' : 's'}`);
  if (m || !y) parts.push(`${m} month${m === 1 ? '' : 's'}`);
  return parts.join(' ');
}
