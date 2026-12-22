/*
  Stack section data, shared by the server render (index.astro) and the
  interactive BIOS screen (src/js/stack-bios.js).
  "projects" only lists projects whose cards on the home page name that tech.
*/

// 8x8 pixel icons: 1 = ink, 2 = accent
export const ICONS = {
  py: ['..1111..', '.1.11111', '.1111111', '....1111', '2222....', '22222.2.', '22222.2.', '..2222..'],
  go: ['.111111.', '1......1', '1.......', '1..1111.', '1.....1.', '1.....1.', '.11111..', '........'],
  ts: ['11111...', '..1.....', '..1.2222', '..1.2...', '..1.2222', '......22', '....2222', '........'],
  html: ['........', '..1..1..', '.1..1...', '1...1..1', '.1..1.1.', '..11...1', '........', '........'],
  api: ['......22', '......22', '....11..', '22.1....', '22.1....', '....11..', '......22', '......22'],
  arch: ['...11...', '.11..11.', '1......1', '1.1111.1', '1...1..1', '1...1..1', '.1..1.1.', '..111...'],
  db: ['.111111.', '1......1', '.111111.', '1......1', '1.2222.1', '1......1', '.111111.', '........'],
  ai: ['.1.11.1.', '11111111', '.1....1.', '11.22.11', '11.22.11', '.1....1.', '11111111', '.1.11.1.'],
  docker: ['...22...', '.2222...', '22222222', '1111111.', '1.....1.', '.1...1..', '..111...', '........'],
  web: ['..1111..', '.1.11.1.', '1..11..1', '11111111', '1..11..1', '.1.11.1.', '..1111..', '........'],
  ci: ['1.....2.', '1....2.2', '1.....2.', '1....1..', '1...1...', '1.11....', '11......', '2.......'],
  shield: ['11111111', '1......1', '1..22..1', '1.2222.1', '1..22..1', '.1....1.', '..1..1..', '...11...']
};

export const STACK = [
  {
    id: 'lang',
    label: { pt: 'Linguagens', en: 'Languages' },
    items: [
      { icon: 'py', name: 'Python',
        use: { pt: 'automação · agentes · segurança', en: 'automation · agents · security' },
        desc: { pt: 'Scripts de automação, web scraping, agentes de IA com function calling e ferramentas de segurança ofensiva.', en: 'Automation scripts, web scraping, AI agents with function calling and offensive security tools.' },
        projects: ['Empório da Música Agent', 'XMLRPC Bruteforce'] },
      { icon: 'go', name: 'Go',
        use: { pt: 'backend · desktop · CLIs', en: 'backend · desktop · CLIs' },
        desc: { pt: 'Serviços concorrentes, apps desktop com Wails e ferramentas de linha de comando distribuídas como um único binário.', en: 'Concurrent services, desktop apps with Wails and command-line tools shipped as a single binary.' },
        projects: ['Proxy0x', 'AnimeCaos', 'KhaosMCP', 'AuditFlow'] },
      { icon: 'ts', name: 'TypeScript / JS',
        use: { pt: 'interfaces · servidores MCP', en: 'interfaces · MCP servers' },
        desc: { pt: 'Interfaces em React e Next.js, servidores MCP e ferramentas que rodam direto no navegador.', en: 'React and Next.js interfaces, MCP servers and tools that run straight in the browser.' },
        projects: ['Proxy0x', 'KhaosMCP', 'Analytics Dashboard', 'Axion', 'CaosHub'] },
      { icon: 'html', name: 'HTML & CSS',
        use: { pt: 'sites · landing pages', en: 'sites · landing pages' },
        desc: { pt: 'Sites estáticos rápidos e acessíveis, incluindo este portfólio, feito em Astro.', en: 'Fast, accessible static sites, including this portfolio, built with Astro.' },
        projects: ['Ego Criativo', 'CaosHub'] }
    ]
  },
  {
    id: 'arch',
    label: { pt: 'Backend & Arch', en: 'Backend & Arch' },
    items: [
      { icon: 'api', name: 'APIs REST & Webhooks',
        use: { pt: 'integrações · marketplaces', en: 'integrations · marketplaces' },
        desc: { pt: 'APIs e webhooks para integrar sistemas, marketplaces e pipelines de dados first-party.', en: 'APIs and webhooks that connect systems, marketplaces and first-party data pipelines.' },
        projects: ['Empório da Música Agent', 'Analytics Dashboard'] },
      { icon: 'arch', name: 'Clean Arch & SOLID',
        use: { pt: 'organização do código', en: 'code organisation' },
        desc: { pt: 'Regras de negócio separadas de frameworks e infraestrutura, para o código continuar fácil de testar e de mudar.', en: 'Business rules kept apart from frameworks and infrastructure, so the code stays easy to test and change.' },
        projects: [] },
      { icon: 'db', name: 'PostgreSQL / SQLite',
        use: { pt: 'persistência', en: 'persistence' },
        desc: { pt: 'PostgreSQL para dados de serviço e SQLite para apps locais e ferramentas que precisam de um banco sem servidor.', en: 'PostgreSQL for service data and SQLite for local apps and tools that need a serverless database.' },
        projects: [] },
      { icon: 'ai', name: { pt: 'Agentes LLM & RAG', en: 'LLM Agents & RAG' },
        use: { pt: 'IA aplicada', en: 'applied AI' },
        desc: { pt: 'Agentes com function calling, servidores MCP e busca em bases próprias para respostas com contexto.', en: 'Agents with function calling, MCP servers and retrieval over private data for grounded answers.' },
        projects: ['KhaosMCP', 'Proxy0x', 'Empório da Música Agent'] }
    ]
  },
  {
    id: 'infra',
    label: { pt: 'Infra & DevSec', en: 'Infra & DevSec' },
    items: [
      { icon: 'docker', name: 'Docker & Linux',
        use: { pt: 'produção · self-hosted', en: 'production · self-hosted' },
        desc: { pt: 'Serviços em contêineres e servidores Linux em produção, com ambientes reproduzíveis do desenvolvimento ao deploy.', en: 'Containerised services and Linux servers in production, with reproducible environments from dev to deploy.' },
        projects: ['KhaosMCP'] },
      { icon: 'web', name: 'Nginx & Self-Hosted',
        use: { pt: 'proxy reverso · TLS', en: 'reverse proxy · TLS' },
        desc: { pt: 'Nginx como proxy reverso na frente dos serviços, em infraestrutura própria em vez de plataformas gerenciadas.', en: 'Nginx as the reverse proxy in front of services, on self-run infrastructure instead of managed platforms.' },
        projects: [] },
      { icon: 'ci', name: 'CI/CD & GitHub Actions',
        use: { pt: 'deploy contínuo', en: 'continuous deploy' },
        desc: { pt: 'Pipelines de build e deploy automáticos. Este site sincroniza dados do GitHub e do Medium por GitHub Actions.', en: 'Automated build and deploy pipelines. This site syncs its GitHub and Medium data with GitHub Actions.' },
        projects: ['Ego Criativo'] },
      { icon: 'shield', name: 'Hardening & OffSec',
        use: { pt: 'segurança desde o início', en: 'security from the start' },
        desc: { pt: 'Hardening de sistemas, pentest autorizado e revisão de segurança desde a primeira linha de código.', en: 'System hardening, authorised pentesting and security review from the first line of code.' },
        projects: ['KhaosMCP', 'WinOPT Core', 'XMLRPC Bruteforce'] }
    ]
  }
];

export const BIOS_TEXT = {
  pt: {
    tablist: 'Categorias da stack', list: 'Tecnologias', help: 'Ajuda do item', module: 'módulo', status: 'status',
    use: 'uso', projects: 'projetos', none: 'base de todos os projetos',
    detected: (n, c) => `${n} módulos detectados · ${c} categorias · POST OK`,
    keys: { tab: 'categoria', item: 'item', jump: 'ver projetos' }
  },
  en: {
    tablist: 'Stack categories', list: 'Technologies', help: 'Item help', module: 'module', status: 'status',
    use: 'used for', projects: 'projects', none: 'foundation of every project',
    detected: (n, c) => `${n} modules detected · ${c} categories · POST OK`,
    keys: { tab: 'category', item: 'item', jump: 'see projects' }
  }
};

export const text = (value, lang) => (typeof value === 'string' ? value : value[lang] ?? value.pt);

export function iconSvg(key, size = 16) {
  const rows = ICONS[key];
  let rects = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '1' || c === '2') rects += `<rect x="${x}" y="${y}" width="1" height="1" class="${c === '1' ? 'ink' : 'accent'}"/>`;
  }));
  return `<svg class="px-icon" viewBox="0 0 8 8" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
