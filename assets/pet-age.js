import { formatAge, humanAge, stageAt } from './pet-age-model.mjs';

const root = document.querySelector('.calc--pet');
if (root) {
  const species = { maturity: Number(root.dataset.maturity), top: Number(root.dataset.top), record: Number(root.dataset.record) };
  const { record } = species;
  const years = document.getElementById('pet-years');
  const months = document.getElementById('pet-months');
  const result = document.getElementById('pet-result');
  const note = document.getElementById('pet-note');

  const read = (input) => {
    const n = Math.floor(Number(input.value));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const render = () => {
    const age = read(years) + read(months) / 12;
    if (age <= 0) {
      result.textContent = '—';
      note.textContent = `Enter your ${root.dataset.name}’s age in years and months.`;
      return;
    }
    if (age > record) {
      result.textContent = '—';
      note.textContent = `${formatAge(age)} is past the longest recorded life for this species, ${record} years. Check the age entered.`;
      return;
    }
    result.textContent = String(Math.round(humanAge(age, species)));
    note.textContent = `${formatAge(age)}. Life stage: ${stageAt(age, species).toLowerCase()}.`;
  };

  document.getElementById('pet-age-form').addEventListener('submit', (event) => {
    event.preventDefault();
    render();
  });
  [years, months].forEach((input) => input.addEventListener('input', render));
  render();
}
