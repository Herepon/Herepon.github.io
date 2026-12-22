// Light / dark button. Until it is pressed, the page follows the visitor's device.
const root = document.documentElement;

document.getElementById('theme').addEventListener('click', () => {
  const deviceIsDark = matchMedia('(prefers-color-scheme: dark)').matches;
  const current = root.dataset.theme || (deviceIsDark ? 'dark' : 'light');
  const next = current === 'dark' ? 'light' : 'dark';

  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch (e) {
    // Storage can be blocked. The button still works for this visit.
  }
});
