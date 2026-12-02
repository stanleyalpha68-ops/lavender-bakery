const buttons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.card')];
const status = document.querySelector('#filter-status');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cardAnimations = new Map();

function syncMotionPreference() {
  if (motion.matches) {
    for (const animation of cardAnimations.values()) animation.cancel();
    cardAnimations.clear();
  }
}
syncMotionPreference();
motion.addEventListener('change', syncMotionPreference);

for (const link of document.querySelectorAll('[data-menu-link]')) {
  link.addEventListener('click', () => {
    buttons.find(button => button.dataset.filter === link.dataset.menuLink)?.click();
  });
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    for (const option of buttons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    const previous = new Map();
    if (!motion.matches) {
      for (const card of cards) {
        if (!card.hidden) previous.set(card, card.getBoundingClientRect());
      }
      for (const animation of cardAnimations.values()) animation.cancel();
      cardAnimations.clear();
    }
    const visible = cards.filter(card => {
      const show = button.dataset.filter === 'all' || card.dataset.category === button.dataset.filter;
      card.hidden = !show;
      return show;
    });
    if (!motion.matches) {
      const destinations = visible.map(card => card.getBoundingClientRect());
      visible.forEach((card, index) => {
        const from = previous.get(card);
        const to = destinations[index];
        const deltaX = from ? from.left - to.left : 0;
        const deltaY = from ? from.top - to.top : 12;
        if (from && !deltaX && !deltaY) return;
        const animation = card.animate([
          { opacity: from ? 1 : 0, transform: `translate(${deltaX}px, ${deltaY}px)` },
          { opacity: 1, transform: 'translate(0, 0)' }
        ], { duration: from ? 380 : 260, easing: 'cubic-bezier(.2,.75,.24,1)' });
        cardAnimations.set(card, animation);
      });
    }
    status.textContent = `${button.textContent}: ${visible.length} ${visible.length === 1 ? 'item' : 'items'}`;
  });
}

if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate(
        [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 720, easing: 'cubic-bezier(.2,.7,.25,1)' }
      );
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}
