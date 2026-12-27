/* Project cards on the home page, in display order; the first four show by default.
   repo: public GitHub repository, also read by scripts/sync-github.mjs (omit when private)
   post: slug of the article that explains how it was built */
export const PROJECTS = [
  {
    name: 'Khaos', repo: 'henriqqw/Khaos-Pentester-Agent', post: 'bug-bounty-ai-agent',
    kind: 'security', tags: ['security', 'tool'], image: { src: 'khaos', height: 257, small: false },
    alt: { pt: 'Capa do Khaos com o mascote sobre um terminal', en: 'Khaos cover with its mascot over a terminal' },
    desc: {
      pt: 'Agente de pentest que não sai do escopo. A IA propõe cada ação, o backend em Go autoriza ou recusa, e um achado só avança com três reproduções independentes.',
      en: 'A pentest agent that stays in scope. The AI proposes each action, the Go backend allows or rejects it, and a finding only advances after three independent reproductions.'
    },
    stack: ['Go', 'TypeScript', 'MCP', 'Docker']
  },
  {
    name: 'AnimeCaos', repo: 'henriqqw/AnimeCaos', site: 'https://animecaos.xyz/', post: 'anime-scraper-go',
    kind: 'product', tags: ['product', 'tool'], image: { src: 'animecaos', height: 412, small: true },
    alt: { pt: 'Tela inicial do AnimeCaos v3', en: 'AnimeCaos v3 home screen' },
    desc: {
      pt: 'App para assistir animes e ler mangás no Windows, Linux e Android. Reescrevi de Python para Go para entregar um único executável.',
      en: 'App for watching anime and reading manga on Windows, Linux and Android. I rewrote it from Python to Go to ship a single executable.'
    },
    stack: ['Go', 'Wails', 'React / TypeScript']
  },
  {
    name: 'Proxy0x', repo: 'henriqqw/Proxy0x', post: 'proxy-manager-networks',
    kind: 'tool', tags: ['tool', 'security'], image: { src: 'proxy0x', height: 384, small: true },
    alt: { pt: 'Logo do Proxy0x com o mascote encapuzado', en: 'Proxy0x logo with its hooded mascot' },
    desc: {
      pt: 'Gerenciador de proxies HTTP e SOCKS5 para Windows. Troca de IP por sessão, tem kill switch no firewall e deixa agentes de IA consultarem o pool por MCP.',
      en: 'HTTP and SOCKS5 proxy manager for Windows. It rotates IPs by session, has a firewall kill switch, and lets AI agents query the pool over MCP.'
    },
    stack: ['Go', 'Wails', 'React / TypeScript', 'MCP']
  },
  {
    name: 'Empório da Música Agent', repo: 'henriqqw/emporio-da-musica-agent',
    kind: 'product', tags: ['product', 'tool'], image: { src: 'emporio', height: 360, small: false },
    alt: { pt: 'Conversa demonstrativa do assistente virtual do Empório da Música', en: 'Demo conversation with Empório da Música’s virtual assistant' },
    desc: {
      pt: 'Agente de atendimento para loja de instrumentos: preço, estoque, pedidos e trocas. Passou em 20 de 20 ataques de manipulação, sem vazar dados nem preços.',
      en: 'Customer-service agent for a musical-instrument store: prices, stock, orders and returns. It passed 20 out of 20 manipulation attacks with no data or price leaks.'
    },
    stack: ['Python', 'FastAPI', 'Function Calling', 'Gemini']
  },
  {
    name: 'AuditFlow', repo: 'henriqqw/auditflow-main',
    kind: 'tool', tags: ['tool', 'web'], image: { src: 'auditflow', height: 364, small: true },
    alt: { pt: 'Tela do AuditFlow', en: 'AuditFlow screenshot' },
    desc: {
      pt: 'Audita um site inteiro com um comando. Performance, SEO, acessibilidade e stress test saem em um só relatório, com nota e evidência.',
      en: 'Audits an entire website with one command. Performance, SEO, accessibility and stress tests come back in a single report, scored and with evidence.'
    },
    stack: ['Go', 'CLI', 'Chrome DevTools']
  },
  {
    name: 'Analytics Dashboard', repo: 'henriqqw/dashboard_analytics',
    kind: 'data', tags: ['data', 'tool'], image: { src: 'dashboard', height: 362, small: true },
    alt: { pt: 'Tela do Analytics Dashboard', en: 'Analytics Dashboard screenshot' },
    desc: {
      pt: 'Painel próprio para medir visitas, cliques e instalações sem depender de terceiros.',
      en: 'First-party dashboard for tracking visits, clicks and installs without relying on third parties.'
    },
    stack: ['Next.js', 'TypeScript', 'Recharts']
  },
  {
    name: 'Axion', site: 'https://getaxion.vercel.app/en',
    kind: 'product', tags: ['product', 'web'], image: { src: 'axion', height: 364, small: true },
    alt: { pt: 'Tela do Axion', en: 'Axion screenshot' },
    desc: {
      pt: 'Base de conhecimento local, com editor rico e canvas. Suas notas ficam em arquivos Markdown no seu disco.',
      en: 'Local-first knowledge base with a rich editor and a canvas. Your notes stay as Markdown files on your disk.'
    },
    stack: ['Next.js', 'TypeScript', 'Local-first']
  },
  {
    name: 'Ego Criativo', repo: 'henriqqw/landingpage-ego-main', site: 'https://egocriativo.vercel.app',
    kind: 'web', tags: ['web'], image: { src: 'egocriativo', height: 364, small: true },
    alt: { pt: 'Site Ego Criativo', en: 'Ego Criativo website' },
    desc: {
      pt: 'Landing page da Ego Criativo, agência de publicidade, tecnologia e eventos. Site estático com deploy contínuo.',
      en: 'Landing page for Ego Criativo, an advertising, technology and events agency. A static site with continuous deployment.'
    },
    stack: ['Astro', 'Tailwind CSS', 'Vercel']
  },
  {
    name: 'XMLRPC Bruteforce', repo: 'henriqqw/XMLRPC-Bruteforce',
    kind: 'security', tags: ['security', 'tool'], image: { src: 'xmlrpc', height: 364, small: true },
    alt: { pt: 'Projeto XMLRPC Bruteforce', en: 'XMLRPC Bruteforce project' },
    desc: {
      pt: 'Ferramenta de estudo para testes autorizados no endpoint XML-RPC de instalações WordPress.',
      en: 'Study tool for authorized testing against the XML-RPC endpoint of WordPress installations.'
    },
    stack: ['Python', 'CLI', 'Security']
  },
  {
    name: 'WinOPT Core', repo: 'henriqqw/WinOPT-Enterprise',
    kind: 'tool', tags: ['tool', 'security'], image: { src: 'winopt', height: 364, small: true },
    alt: { pt: 'Projeto WinOPT Core', en: 'WinOPT Core project' },
    desc: {
      pt: 'Utilitário para ajustes de privacidade e desempenho em ambientes Windows corporativos.',
      en: 'Utility for privacy and performance tweaks in corporate Windows environments.'
    },
    stack: ['Windows', 'CLI', 'Hardening']
  },
  {
    name: 'CaosHub', repo: 'henriqqw/caoshub', site: 'https://caoshub.vercel.app/',
    kind: 'tool', tags: ['tool', 'web'], image: { src: 'caoshub', height: 364, small: true },
    alt: { pt: 'Tela do CaosHub', en: 'CaosHub screenshot' },
    desc: {
      pt: 'Conjunto de ferramentas que processa seus arquivos no navegador, sem upload.',
      en: 'A set of tools that processes your files in the browser, with no uploads.'
    },
    stack: ['JavaScript', 'Web APIs', 'Privacy-first']
  }
];
