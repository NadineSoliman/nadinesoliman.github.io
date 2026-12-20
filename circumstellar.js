
const snapshots = [1150, 1200, 1250, 1300];
const agesKyr = {"1150": 76.71020541534102, "1200": 81.60240579581304, "1250": 86.49460617628506, "1300": 91.38680655675708};
let span = 100;
const slider = document.getElementById('field-time');
const fieldImage = document.getElementById('field-image');
function updateField() {
  const snapshot = snapshots[Number(slider.value)];
  const age = agesKyr[snapshot].toFixed(1);
  const width = span === 1295 ? '≈1,300' : String(span);
  const src = `assets/circumstellar/field_${snapshot}_${span}.png`;
  fieldImage.src = src;
  fieldImage.alt = `Gas density and magnetic-field lines around the young star, ${age} kyr after sink formation, ${width} au across`;
  document.getElementById('field-full').href = src;
  document.getElementById('field-scale').textContent = `${width} au across`;
  document.getElementById('field-snapshot').value = `${age} kyr`;
  slider.setAttribute('aria-valuetext', `${age} kyr since sink formation`);
  document.getElementById('field-caption').textContent = `Time since sink formation · 1 kyr = 1,000 years.`;
}
document.querySelectorAll('[data-span]').forEach(button => {
  button.addEventListener('click', () => {
    span = Number(button.dataset.span);
    document.querySelectorAll('[data-span]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updateField();
  });
});
slider.addEventListener('input', updateField);
document.querySelectorAll('[data-stress]').forEach(button => {
  button.addEventListener('click', () => {
    const width = button.dataset.stress;
    document.querySelectorAll('[data-stress]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const times = width === '40' ? '86.5, 91.4 and 92.6' : '86.5 and 91.4';
    const src = `assets/circumstellar/stress_${width}au.png?v=three-epochs`;
    document.getElementById('stress-image').src = src;
    document.getElementById('stress-image').alt = `${width} au stress comparison: ${times} kyr since sink formation in columns, with mean Maxwell, fluctuating Maxwell and Reynolds stresses in rows`;
    document.getElementById('stress-full').href = src;
    document.getElementById('stress-label').textContent = width === '300' ? 'Disk and feeding structures' : 'The inner disk';
    document.getElementById('stress-caption').textContent = `Each panel spans ${width} au. The white frame highlights transport by the mean magnetic field at 91.4 kyr.`;
  });
});

document.querySelectorAll('[data-transport-time]').forEach(button => {
  button.addEventListener('click', () => {
    const snapshot = button.dataset.transportTime;
    const age = agesKyr[snapshot].toFixed(1);
    const src = `assets/circumstellar/transport_${snapshot}_annotated.png?v=20261219-caption`;
    document.querySelectorAll('[data-transport-time]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.getElementById('transport-image').src = src;
    document.getElementById('transport-full').href = src;
    document.getElementById('transport-image').alt = `Annotated 40 au disk at ${age} kyr since sink formation. Pink and purple indicate outward angular-momentum transport; blue and green indicate inward transport. Color saturation represents estimated transport time in local orbital periods.`;
    document.getElementById('transport-caption').textContent = `The estimate combines magnetic stresses and stresses from gas motions.`;
  });
});
