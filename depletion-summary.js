document.querySelectorAll('[data-depletion-view]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-depletion-view]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.getElementById('depletion-j').hidden = button.dataset.depletionView !== 'j';
    document.getElementById('depletion-flux').hidden = button.dataset.depletionView !== 'flux';
  });
});
document.querySelectorAll('[data-stress-mode]').forEach(button => {
  button.addEventListener('click', () => {
    const combined = button.dataset.stressMode === 'combined';
    document.querySelectorAll('[data-stress-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.getElementById('stress-combined').hidden = !combined;
    document.getElementById('stress-separate-figure').hidden = combined;
    document.getElementById('stress-separate-key').hidden = combined;
  });
});
