document.querySelectorAll('.mobile-stress').forEach(view => {
  const track = view.querySelector('.mobile-stress-track');
  const cards = [...track.children];
  const buttons = [...view.querySelectorAll('[data-epoch]')];
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => track.scrollTo({
      left: cards[index].offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    }));
  });
  track.addEventListener('scroll', () => {
    const nearest = cards.reduce((best, card, index) =>
      Math.abs(card.offsetLeft - track.scrollLeft) < Math.abs(cards[best].offsetLeft - track.scrollLeft) ? index : best, 0);
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === nearest)));
  }, {passive: true});
});
document.querySelectorAll('[data-stress]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-mobile-stress-width]').forEach(view => {
      view.hidden = view.dataset.mobileStressWidth !== button.dataset.stress;
    });
  });
});
