(function () {
  const form = document.getElementById('breed-form');
  if (!form) return;
  const rates = { small: 4, medium: 5, large: 6, giant: 7 };
  function calculate(event) {
    if (event) event.preventDefault();
    if (!form.reportValidity()) return;
    const breed = document.getElementById('breed');
    const size = breed.selectedOptions[0].dataset.size;
    const years = Number(document.getElementById('breed-years').value);
    const months = Number(document.getElementById('breed-months').value);
    if (!rates[size] || !Number.isInteger(years) || !Number.isInteger(months) || years < 0 || years > 30 || months < 0 || months > 11) return;
    const age = years + months / 12;
    const human = age <= 1 ? age * 15 : age <= 2 ? 15 + (age - 1) * 9 : 24 + (age - 2) * rates[size];
    document.getElementById('breed-result').textContent = (Math.round(human * 10) / 10).toString();
    document.getElementById('breed-note').textContent = breed.selectedOptions[0].text + ' is mapped to the ' + size + ' size curve. Use your dog’s actual adult weight if it differs.';
  }
  form.addEventListener('submit', calculate);
  document.getElementById('breed-reset').addEventListener('click', () => { form.reset(); document.getElementById('breed-result').textContent = '—'; document.getElementById('breed-note').textContent = 'Choose a breed to see its size group.'; });
}());
