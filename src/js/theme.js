const toggle = document.getElementById('themeToggle');

// Labels come from the page (data-to-light / data-to-dark), so they follow its language
function updateThemeButton() {
  if (!toggle) return;
  const light = document.documentElement.dataset.theme === 'light';
  const label = light ? toggle.dataset.toDark : toggle.dataset.toLight;
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
  toggle.textContent = light ? '☾' : '☼';
}

updateThemeButton();
toggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  if (next === 'dark') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = next;
  try { localStorage.setItem('portfolio-theme', next); } catch {}
  updateThemeButton();
});
