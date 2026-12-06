(function () {
  const form = document.getElementById('weight-form');
  if (!form) return;
  const bands = { small: [0, 20], medium: [20, 50], large: [50, 90], giant: [90, 250] };
  function calculate(event) {
    if (event) event.preventDefault();
    if (!form.reportValidity()) return;
    const weight = Number(document.getElementById('puppy-weight').value);
    const weeks = Number(document.getElementById('puppy-weeks').value);
    const unit = document.getElementById('weight-unit').value;
    const size = document.getElementById('parent-size').value;
    if (!Number.isFinite(weight) || !Number.isFinite(weeks) || weight <= 0 || weeks < 4 || weeks > 78) return;
    const pounds = unit === 'kg' ? weight * 2.20462 : weight;
    const fraction = Math.min(0.98, Math.max(0.08, 1 - Math.exp(-weeks / 23)));
    const midpoint = pounds / fraction;
    let low = midpoint * 0.72;
    let high = midpoint * 1.28;
    let note = 'Broad estimate from one measurement. Recheck as your puppy grows.';
    if (bands[size]) {
      const overlapLow = Math.max(low, bands[size][0]);
      const overlapHigh = Math.min(high, bands[size][1]);
      if (overlapLow <= overlapHigh) {
        low = overlapLow;
        high = overlapHigh;
        note = 'Range overlaps the selected parent-size group. Parent size remains an imperfect clue.';
      } else {
        note = 'Growth estimate and parent-size group do not overlap. Check the inputs and ask your veterinarian about the mismatch.';
      }
    }
    const factor = unit === 'kg' ? 1 / 2.20462 : 1;
    const round = value => (value * factor).toFixed(unit === 'kg' ? 1 : 0);
    document.getElementById('weight-result').textContent = round(low) + '–' + round(high);
    document.getElementById('weight-result-unit').textContent = unit;
    document.getElementById('weight-note').textContent = note;
  }
  form.addEventListener('submit', calculate);
  document.getElementById('weight-reset').addEventListener('click', () => { form.reset(); calculate(); });
  calculate();
}());
