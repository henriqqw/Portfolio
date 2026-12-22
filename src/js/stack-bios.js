/*
  Interactive BIOS screen for the Stack section.
  Tabs follow the WAI-ARIA tabs pattern (←/→, Home/End, F1–F3); each panel
  holds a listbox driven by aria-activedescendant (↑/↓, Home/End, Enter).
  Mouse hover/click and touch select too. Text follows <html lang>, which
  i18n.js updates, so a MutationObserver keeps the dynamic copy in sync.
*/
import { STACK, BIOS_TEXT, text, iconSvg } from '../data/stack.js';

const root = document.querySelector('[data-bios]');
if (root) initBios(root);

function initBios(bios) {
  const tabs = [...bios.querySelectorAll('[role="tab"]')];
  const panes = [...bios.querySelectorAll('[role="tabpanel"]')];
  const lists = [...bios.querySelectorAll('[role="listbox"]')];
  const help = bios.querySelector('[data-bios-help]');
  const $ = (sel) => help.querySelector(sel);
  const total = STACK.reduce((n, g) => n + g.items.length, 0);
  const offsets = STACK.map((_, g) => STACK.slice(0, g).reduce((n, x) => n + x.items.length, 0));
  const state = { group: 0, index: STACK.map(() => 0) };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'pt');

  function renderHelp(animate) {
    const l = lang();
    const t = BIOS_TEXT[l];
    const item = STACK[state.group].items[state.index[state.group]];
    $('[data-help-icon]').innerHTML = iconSvg(item.icon, 48);
    $('[data-help-module]').textContent = `${t.module} ${String(offsets[state.group] + state.index[state.group] + 1).padStart(2, '0')} / ${total}`;
    $('[data-help-name]').textContent = text(item.name, l);
    $('[data-help-desc]').textContent = item.desc[l];
    $('[data-help-use]').textContent = item.use[l];
    const chips = $('[data-help-projects]');
    chips.replaceChildren(...(item.projects.length ? item.projects : [t.none]).map((name) => {
      const li = document.createElement('li');
      li.textContent = name;
      if (!item.projects.length) li.className = 'is-empty';
      return li;
    }));
    if (animate) {
      help.classList.remove('is-swap');
      void help.offsetWidth; // restart the CSS animation
      help.classList.add('is-swap');
    }
  }

  function selectItem(index, { focus = false } = {}) {
    const g = state.group;
    const count = STACK[g].items.length;
    const next = (index + count) % count;
    const list = lists[g];
    const changed = next !== state.index[g];
    state.index[g] = next;
    list.querySelectorAll('[role="option"]').forEach((opt, i) => opt.setAttribute('aria-selected', String(i === next)));
    list.setAttribute('aria-activedescendant', `bios-opt-${STACK[g].id}-${next}`);
    if (focus) list.focus({ preventScroll: true });
    if (changed) renderHelp(true);
  }

  function selectTab(g, { focus = false } = {}) {
    const next = (g + tabs.length) % tabs.length;
    const changed = next !== state.group;
    state.group = next;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === next));
      tab.tabIndex = i === next ? 0 : -1;
    });
    panes.forEach((pane, i) => { pane.hidden = i !== next; });
    if (focus) tabs[next].focus();
    tabs[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (changed) renderHelp(true);
  }

  // Tabs: click + arrow keys
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(i));
    tab.addEventListener('keydown', (e) => {
      const move = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (move !== undefined) { e.preventDefault(); selectTab(move, { focus: true }); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); lists[state.group].focus(); }
    });
  });

  // Listboxes: keyboard, hover, click/tap
  lists.forEach((list) => {
    list.addEventListener('keydown', (e) => {
      const cur = state.index[state.group];
      const last = STACK[state.group].items.length - 1;
      const move = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: last }[e.key];
      if (move !== undefined) { e.preventDefault(); selectItem(move); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab(state.group + (e.key === 'ArrowRight' ? 1 : -1));
        lists[state.group].focus({ preventScroll: true });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
    list.addEventListener('click', (e) => {
      const opt = e.target.closest('[role="option"]');
      if (opt) selectItem(Number(opt.dataset.index), { focus: true });
    });
    // Hover previews on real pointers only, so touch scrolling never changes the selection
    list.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const opt = e.target.closest('[role="option"]');
      if (opt) selectItem(Number(opt.dataset.index));
    });
  });

  // F1–F3 jump to a category while focus is inside the screen
  bios.addEventListener('keydown', (e) => {
    const f = /^F([1-9])$/.exec(e.key);
    if (f && Number(f[1]) <= tabs.length) { e.preventDefault(); selectTab(Number(f[1]) - 1, { focus: true }); }
  });

  // Clickable key hints
  bios.querySelector('[data-bios-key="tab"]').addEventListener('click', () => selectTab(state.group + 1));
  bios.querySelector('[data-bios-key="item"]').addEventListener('click', () => selectItem(state.index[state.group] + 1));

  // Language: re-label everything i18n.js doesn't own
  function renderLang() {
    const l = lang();
    const t = BIOS_TEXT[l];
    bios.querySelector('[data-bios-tablist]').setAttribute('aria-label', t.tablist);
    lists.forEach((list) => list.setAttribute('aria-label', t.list));
    help.setAttribute('aria-label', t.help);
    bios.querySelectorAll('[data-bios-label]').forEach((el) => { el.textContent = STACK[el.dataset.biosLabel].label[l]; });
    bios.querySelectorAll('[data-bios-name]').forEach((el) => {
      const [g, i] = el.dataset.biosName.split('-').map(Number);
      el.textContent = text(STACK[g].items[i].name, l);
    });
    bios.querySelectorAll('[data-help-label]').forEach((el) => { el.textContent = t[el.dataset.helpLabel]; });
    bios.querySelectorAll('[data-key-label]').forEach((el) => { el.textContent = t.keys[el.dataset.keyLabel]; });
    if (!booting) bios.querySelector('[data-bios-status]').textContent = t.detected(total, STACK.length);
    renderHelp(false);
  }

  // POST: count modules up the first time the screen scrolls into view
  let booting = false;
  const status = bios.querySelector('[data-bios-status]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      io.disconnect();
      booting = true;
      let n = 0;
      const tick = () => {
        n += 1;
        status.textContent = n < total ? `POST · ${l10nMem()} ${String(n).padStart(2, '0')}/${total}` : BIOS_TEXT[lang()].detected(total, STACK.length);
        if (n < total) setTimeout(tick, 55);
        else booting = false;
      };
      tick();
    }, { threshold: 0.4 });
    io.observe(bios);
  }
  const l10nMem = () => (lang() === 'en' ? 'checking modules' : 'verificando módulos');

  new MutationObserver(renderLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  renderLang();
}
