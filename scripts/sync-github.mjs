/* ============================================================
   caosdev — GitHub stats sync
   Collects stars, forks and contributors for every project card
   (its data-github attribute in src/pages/index.astro) into
   src/data/github-stats.json. The file only changes when a number
   does, so the scheduled workflow commits nothing otherwise.
   `npm run sync:github` runs it locally; set GITHUB_TOKEN to
   avoid the 60 requests/hour anonymous limit.
   ============================================================ */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const INDEX_FILE = fileURLToPath(new URL('../src/pages/index.astro', import.meta.url));
const STATS_FILE = fileURLToPath(new URL('../src/data/github-stats.json', import.meta.url));

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-github-sync' };
if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;

async function github(path) {
  const response = await fetch('https://api.github.com/' + path, { headers });
  if (!response.ok) throw new Error(path + ' returned ' + response.status);
  return response;
}

// With per_page=1 the "last" page number in the Link header is the total count
async function countContributors(repo) {
  const response = await github('repos/' + repo + '/contributors?per_page=1&anon=1');
  const last = (response.headers.get('link') || '').match(/[?&]page=(\d+)>; rel="last"/);
  if (last) return Number(last[1]);
  return (await response.json()).length;
}

async function repoStats(repo) {
  const info = await (await github('repos/' + repo)).json();
  return {
    stars: info.stargazers_count,
    forks: info.forks_count,
    contributors: await countContributors(repo)
  };
}

const html = readFileSync(INDEX_FILE, 'utf8');
const repos = [...new Set([...html.matchAll(/data-github="https:\/\/github\.com\/([^"]+)"/g)].map((m) => m[1]))];

const stats = {};
for (const repo of repos) {
  stats[repo] = await repoStats(repo);
  console.log(repo, stats[repo]);
}

const next = JSON.stringify(stats, null, 2) + '\n';
const current = existsSync(STATS_FILE) ? readFileSync(STATS_FILE, 'utf8') : '';
if (next !== current) {
  writeFileSync(STATS_FILE, next);
  console.log('github-stats.json updated');
} else {
  console.log('github stats unchanged');
}
