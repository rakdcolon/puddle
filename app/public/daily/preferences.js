// Apply the same device settings as the account pages before the first paint.
(() => {
  const root = document.documentElement;
  const chromeColor = document.querySelector('meta[name="theme-color"]');
  const system = {
    dark: matchMedia('(prefers-color-scheme: dark)'),
    contrast: matchMedia('(prefers-contrast: more)'),
    motion: matchMedia('(prefers-reduced-motion: reduce)'),
  };
  function stored(key) {
    try { return localStorage.getItem(key); }
    catch { return null; }
  }
  function apply() {
    const theme = stored('puddle.theme');
    const dark = theme === 'dark' || (theme !== 'light' && system.dark.matches);
    root.classList.toggle('dark', dark);
    root.classList.toggle('contrast-high', stored('puddle.a11y.contrast') === '1' || system.contrast.matches);
    root.classList.toggle('reduce-motion', stored('puddle.a11y.motion') === '1' || system.motion.matches);
    root.classList.toggle('font-readable', stored('puddle.a11y.font') === '1');
    chromeColor.content = dark ? '#171719' : '#ffffff';
  }
  apply();
  for (const query of Object.values(system)) query.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === 'puddle.theme' || event.key.startsWith('puddle.a11y.')) apply();
  });
  window.addEventListener('pageshow', apply);
})();
