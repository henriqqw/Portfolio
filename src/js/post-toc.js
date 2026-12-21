/*
  Article table of contents.
  Desktop (>= 1180px): sticky sidebar, always open.
  Smaller screens: sticky bar under the header showing the current section; tap to expand.
  Highlights the section being read and shows reading progress.
*/
const toc = document.querySelector('[data-toc]');

if (toc) {
  const box = toc.querySelector('[data-toc-box]');
  const links = [...toc.querySelectorAll('[data-toc-link]')];
  const article = document.querySelector('.blog-post-content');
  const currentLabel = toc.querySelector('[data-toc-current]');
  const countLabel = toc.querySelector('[data-toc-count]');
  const progressLabel = toc.querySelector('[data-toc-progress]');
  const bar = toc.querySelector('[data-toc-bar]');
  const targets = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  const wide = window.matchMedia('(min-width: 1180px)');

  const syncOpen = () => { box.open = wide.matches; };
  syncOpen();
  wide.addEventListener('change', syncOpen);

  let active = -1;
  function setActive(index) {
    if (index === active) return;
    active = index;
    links.forEach((link, i) => {
      const on = i === index;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    if (index < 0) return;
    // The bar label always names the h2 section, even when an h3 inside it is active
    let sectionIndex = index;
    while (sectionIndex > 0 && !links[sectionIndex].dataset.section) sectionIndex--;
    const sectionLink = links[sectionIndex];
    currentLabel.textContent = sectionLink.querySelector('.post-toc-text').textContent;
    countLabel.textContent = sectionLink.dataset.section || '01';
    // Keep the active entry visible when the list itself scrolls
    if (wide.matches) {
      const list = links[index].closest('.post-toc-list');
      const item = links[index];
      if (item.offsetTop < list.scrollTop || item.offsetTop > list.scrollTop + list.clientHeight - 40) {
        list.scrollTo({ top: item.offsetTop - list.clientHeight / 3, behavior: 'smooth' });
      }
    }
  }

  let ticking = false;
  function update() {
    ticking = false;
    const line = window.innerHeight * 0.3;
    let index = 0;
    targets.forEach((target, i) => { if (target && target.getBoundingClientRect().top <= line) index = i; });
    setActive(index);

    const rect = article.getBoundingClientRect();
    const read = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - rect.top) / rect.height));
    progressLabel.textContent = Math.round(read * 100);
    bar.style.transform = `scaleX(${read})`;
  }
  const schedule = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();

  // On small screens the list closes after choosing a section
  links.forEach((link) => link.addEventListener('click', () => { if (!wide.matches) box.open = false; }));
  toc.querySelector('.post-toc-foot a').addEventListener('click', () => { if (!wide.matches) box.open = false; });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !wide.matches) box.open = false; });
}
