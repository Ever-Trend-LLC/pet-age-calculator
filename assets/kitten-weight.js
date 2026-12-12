import { LB, at, show } from './growth-model.mjs';

const form = document.getElementById('weight-form');
const curves = JSON.parse(document.getElementById('growth-data').textContent);
const $ = (id) => document.getElementById(id);

function render() {
  const unit = $('weight-unit').value;
  const weeks = Number($('kitten-weeks').value);
  const kg = Number($('kitten-weight').value) / (unit === 'lb' ? LB : 1);
  const sex = $('kitten-sex').value;
  $('weight-result-unit').textContent = unit;
  if (!(kg > 0) || !(weeks >= 8 && weeks <= 78)) {
    $('weight-result').textContent = '—';
    $('weight-note').textContent = 'Enter a weight and an age from 8 to 78 weeks.';
    return;
  }
  const [low, mid, high] = at(curves[sex], weeks);
  const out = (x) => show(unit === 'lb' ? x * LB : x);
  const place = kg < low ? 'lighter than nine in ten' : kg > high ? 'heavier than nine in ten' : 'inside the range of eight in ten';
  $('weight-result').textContent = out(mid);
  $('weight-note').textContent = `Middle range ${out(low)}–${out(high)} ${unit}. Your kitten is ${place} ${sex === 'm' ? 'males' : 'females'} this age.`;
}

if (form) {
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  form.addEventListener('input', render);
  render();
}
