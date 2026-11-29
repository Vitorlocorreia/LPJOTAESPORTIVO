export function setupExperience({ updateCaseControls, count }) {
  if (!window.gsap) return;
  const { gsap } = window;

  // Gentle reveal that clears props immediately so nothing is ever hidden
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.hero-copy', {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      clearProps: 'all'
    });
    gsap.from('.hero-card', {
      y: 25,
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out',
      clearProps: 'all'
    });
  });
}
