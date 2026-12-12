import { LB, adultWeight, at, groupFor, show } from './growth-model.mjs';

const form = document.getElementById('weight-form');
const { groups, breeds } = JSON.parse(document.getElementById('growth-data').textContent);
const $ = (id) => document.getElementById(id);
const MAX_KG = 40;

function render() {
  const unit = $('weight-unit').value;
  const weeks = Number($('puppy-weeks').value);
  const kg = Number($('puppy-weight').value) / (unit === 'lb' ? LB : 1);
  const sex = $('puppy-sex').value;
  const out = (x) => show(unit === 'lb' ? x * LB : x);
  $('weight-result-unit').textContent = unit;
  if (!(kg > 0) || !(weeks >= 8 && weeks <= 78)) {
    $('weight-result').textContent = '—';
    $('weight-note').textContent = 'Enter a weight and an age from 8 to 78 weeks.';
    return;
  }
  const sized = groups.map((g) => ({ ...g, curve: g[sex] }));
  const breed = breeds.find((b) => b.slug === ($('puppy-breed')?.value ?? form.dataset.breed));
  const group = breed ? sized.find((g) => g.id === breed.group) : groupFor(sized, weeks, kg);
  const [low, mid, high] = adultWeight(group.curve, weeks, kg);
  if (!breed && mid > MAX_KG * 1.05) {
    $('weight-result').textContent = `Over ${out(MAX_KG)}`;
    $('weight-note').textContent = 'Giant breeds do not share one growth curve, so we give no figure above this weight.';
    return;
  }
  $('weight-result').textContent = out(mid);
  const typical = breed?.[sex] ? ` A typical ${sex === 'm' ? 'male' : 'female'} ${breed.name} weighs about ${out((breed[sex] * at(group.curve, weeks)[1]) / 100)} ${unit} at this age.` : '';
  $('weight-note').textContent = `Eight in ten dogs land between ${out(low)} and ${out(high)} ${unit}.${typical}`;
}

if (form) {
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  form.addEventListener('input', render);
  render();
}
