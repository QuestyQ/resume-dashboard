// Fades cards in and draws the experience bars as they scroll into view.
// The hidden state only exists under html.js (set here), so without
// JavaScript or IntersectionObserver everything is simply visible.

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );

  for (const el of document.querySelectorAll('.reveal')) observer.observe(el);
}
