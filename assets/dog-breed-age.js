import { formatAge } from './pet-age-model.mjs';
import { dogHuman, dogStageAt } from './dog-age-model.mjs';

const root = document.querySelector('.calc--dog-breed');
if (root) {
  const breed = { size: root.dataset.size, senior: Number(root.dataset.senior) };
  const top = Number(root.dataset.top);
  const years = document.getElementById('pet-years');
  const months = document.getElementById('pet-months');
  const result = document.getElementById('pet-result');
  const note = document.getElementById('pet-note');
  const read = (input) => Math.max(0, Math.floor(Number(input.value)) || 0);

  const render = () => {
    const age = read(years) + read(months) / 12;
    if (age <= 0 || age > 25) {
      result.textContent = '—';
      note.textContent = age > 25 ? 'Check the age entered: very few dogs of any breed pass 25.' : 'Enter your dog’s age in years and months.';
      return;
    }
    result.textContent = String(Math.round(dogHuman(age, breed.size)));
    note.textContent = `${formatAge(age)}. Life stage: ${dogStageAt(age, breed).toLowerCase()}${age > top ? ', past the typical life expectancy' : ''}.`;
  };

  document.getElementById('pet-age-form').addEventListener('submit', (event) => {
    event.preventDefault();
    render();
  });
  [years, months].forEach((input) => input.addEventListener('input', render));
  render();
}
