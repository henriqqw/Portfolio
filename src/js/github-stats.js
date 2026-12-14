/* ============================================================
   caosdev — GitHub stats on project cards
   Rendered at build time by vite.config.js from
   src/data/github-stats.json (kept fresh by scripts/sync-github.mjs).
   Icons: Lucide (ISC), stroked so they sit with the mono type.
   ============================================================ */

var ICONS = {
  stars: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  forks: '<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/>' +
    '<path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/>',
  contributors: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>' +
    '<path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
};

// Where each stat links to on GitHub
var PAGES = { stars: '/stargazers', forks: '/forks', contributors: '/graphs/contributors' };

// Default (PT) labels; i18n.js swaps them through the gh.* keys
var LABELS = { stars: 'estrelas no GitHub', forks: 'forks no GitHub', contributors: 'contribuidores' };

// Text shown next to an icon, or null to leave that stat off the card:
// zeros say nothing, and a single contributor is just the author
function formatStat(count, name) {
  if (!count) return null;
  if (name === 'contributors' && count < 2) return null;
  if (count >= 1000) return (count / 1000).toFixed(count < 10000 ? 1 : 0).replace(/\.0$/, '') + 'k';
  return String(count);
}

function icon(name) {
  return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75"' +
    ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
}

export function renderRepoStats(repo, stats) {
  if (!stats) return '';

  var items = ['stars', 'forks', 'contributors'].map(function (name) {
    var text = formatStat(stats[name], name);
    if (text == null) return '';
    return '<a class="stat-' + name + '" href="https://github.com/' + repo + PAGES[name] + '" target="_blank" rel="noreferrer"' +
      ' data-i18n-title="gh.' + name + '" title="' + LABELS[name] + '">' +
      icon(name) + '<span>' + text + '</span><span class="sr-only" data-i18n="gh.' + name + '">' + LABELS[name] + '</span></a>';
  }).join('');

  return items ? '<div class="project-stats">' + items + '</div>' : '';
}

// Appends the stats row after the tag list of every card that has a data-github repo
export function injectRepoStats(html, allStats) {
  return html.replace(
    /(<article class="project[^"]*"[^>]*data-github="https:\/\/github\.com\/([^"]+)"[^>]*>[\s\S]*?<\/ul>)/g,
    function (card, _, repo) { return card + renderRepoStats(repo, allStats[repo]); }
  );
}
