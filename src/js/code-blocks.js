/* Clipboard API first; the hidden-textarea fallback covers browsers that block it */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

/* Copy buttons for the code blocks rendered by rehypeCodeFrame (src/lib/code-theme.mjs) */
document.querySelectorAll('[data-copy]').forEach((button) => {
  const label = button.querySelector('span');
  let timer;
  button.addEventListener('click', async () => {
    const code = button.closest('.code-block')?.querySelector('pre code');
    if (!code) return;
    const text = code.innerText.replace(/\n$/, '');
    label.textContent = (await copyText(text)) ? 'copiado' : 'erro';
    button.classList.add('is-copied');
    clearTimeout(timer);
    timer = setTimeout(() => { label.textContent = 'copiar'; button.classList.remove('is-copied'); }, 1800);
  });
});
