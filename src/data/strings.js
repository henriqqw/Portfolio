/* Interface copy in both languages, rendered at build time.
   PT lives at / and EN at /en/ (see src/lib/i18n.js). Keep both in step. */
export const STRINGS = {
  'meta.title': { pt: 'Henrique Lanzoni — Engenheiro de Software · automação, IA e segurança', en: 'Henrique Lanzoni — Software Engineer · automation, AI and security' },
  'meta.description': {
    pt: 'Engenheiro de software full stack. Construo automações, agentes de IA e ferramentas de segurança em Go, Python e TypeScript. Veja projetos, código e artigos.',
    en: 'Full stack software engineer. I build automation, AI agents and security tools in Go, Python and TypeScript. See the projects, the code and the write-ups.'
  },

  'common.skip': { pt: 'Pular para o conteúdo', en: 'Skip to content' },
  'common.more': { pt: '+ ver mais', en: '+ see more' },
  'common.less': { pt: '− ver menos', en: '− see less' },
  'theme.toLight': { pt: 'Usar tema claro', en: 'Use light theme' },
  'theme.toDark': { pt: 'Usar tema escuro', en: 'Use dark theme' },

  'nav.aria': { pt: 'Navegação principal', en: 'Main navigation' },
  'nav.home': { pt: 'início', en: 'home' },
  'nav.projects': { pt: 'projetos', en: 'projects' },
  'nav.journey': { pt: 'experiência', en: 'experience' },
  'nav.about': { pt: 'sobre', en: 'about' },
  'nav.security': { pt: 'segurança', en: 'security' },
  'nav.blog': { pt: 'blog', en: 'blog' },
  'nav.contact': { pt: 'contato', en: 'contact' },
  'nav.open': { pt: 'Abrir menu', en: 'Open menu' },
  'nav.close': { pt: 'Fechar menu', en: 'Close menu' },
  'nav.lang': { pt: 'Idioma', en: 'Language' },
  'float.aria': { pt: 'Atalhos da página', en: 'Page shortcuts' },
  'float.top': { pt: 'Voltar ao topo', en: 'Back to top' },
  'float.contact': { pt: 'Ir para contato', en: 'Go to contact' },

  'hero.kicker': { pt: '// ENGENHEIRO DE SOFTWARE FULL STACK', en: '// FULL STACK SOFTWARE ENGINEER' },
  'hero.role': { pt: 'Automação, agentes de IA e segurança.', en: 'Automation, AI agents and security.' },
  'hero.intro': {
    pt: 'Construo sistemas que rodam sozinhos sem sair do controle: agentes de IA com limites definidos, integrações com marketplaces e ferramentas em Go, Python e TypeScript.',
    en: 'I build systems that run on their own without running wild: AI agents with hard limits, marketplace integrations, and tools in Go, Python and TypeScript.'
  },
  'hero.status': { pt: 'Disponível para trabalho', en: 'Open to work' },
  'hero.ctaProjects': { pt: 'ver projetos', en: 'view projects' },
  'hero.ctaContact': { pt: 'falar comigo', en: 'get in touch' },

  'projects.kicker': { pt: '// 01. PROJETOS', en: '// 01. PROJECTS' },
  'projects.title': { pt: 'Ferramentas que<br><em>construí e publiquei.</em>', en: 'Tools I<br><em>built and shipped.</em>' },
  'projects.description': {
    pt: 'Quase tudo aqui tem código aberto. Nos projetos com artigo, conto as decisões, o que deu errado e o que deixei de fora.',
    en: 'Almost everything here is open source. Where there is an article, it covers the decisions, what broke and what I left out.'
  },
  'projects.filterAria': { pt: 'Filtrar projetos', en: 'Filter projects' },
  'projects.empty': { pt: 'Nenhum projeto encontrado para esse filtro.', en: 'No projects found for this filter.' },
  'projects.case': { pt: 'como construí →', en: 'how I built it →' },
  'projects.site': { pt: 'site ↗', en: 'website ↗' },
  'filter.all': { pt: 'todos', en: 'all' },
  'filter.product': { pt: 'produto', en: 'product' },
  'filter.security': { pt: 'segurança', en: 'security' },
  'filter.tool': { pt: 'ferramenta', en: 'tool' },
  'filter.data': { pt: 'dados', en: 'data' },
  'filter.web': { pt: 'web', en: 'web' },

  'gh.stars': { pt: 'estrelas no GitHub', en: 'GitHub stars' },
  'gh.forks': { pt: 'forks no GitHub', en: 'GitHub forks' },
  'gh.contributors': { pt: 'contribuidores', en: 'contributors' },

  'journey.kicker': { pt: '// 02. EXPERIÊNCIA', en: '// 02. EXPERIENCE' },
  'journey.title': { pt: 'Software rodando<br><em>em produção.</em>', en: 'Software running<br><em>in production.</em>' },
  'journey.job1.title': { pt: 'Engenheiro de Software — Coutinho Companhia', en: 'Software Engineer — Coutinho Companhia' },
  'journey.job1.desc': {
    pt: 'Integrações com Mercado Livre e Amazon, automação de processos, agentes de IA e aplicações web. Também cuido dos servidores Linux e Docker onde tudo isso roda.',
    en: 'Mercado Livre and Amazon integrations, process automation, AI agents and web applications. I also run the Linux and Docker servers behind them.'
  },
  'journey.job2.title': { pt: 'Projetos open source', en: 'Open source projects' },
  'journey.job2.desc': {
    pt: 'AnimeCaos, reescrito de Python para Go e distribuído para Windows, Linux e Android. Khaos, agente de pentest com controle de escopo. Proxy0x, gerenciador de proxies para Windows.',
    en: 'AnimeCaos, rewritten from Python to Go and shipped for Windows, Linux and Android. Khaos, a pentest agent with scope control. Proxy0x, a proxy manager for Windows.'
  },

  'about.kicker': { pt: '// 03. SOBRE', en: '// 03. ABOUT' },
  'about.title': { pt: 'Escrevo o código e<br><em>cuido do servidor.</em>', en: 'I write the code and<br><em>run the server.</em>' },
  'about.intro': {
    pt: 'Sou engenheiro de software full stack. Trabalho com e-commerce, logística e automação de processos, do backend até o deploy.',
    en: 'I am a full stack software engineer. I work on e-commerce, logistics and process automation, from the backend through to deployment.'
  },
  'about.muted': {
    pt: 'Estudo segurança ofensiva, e isso muda como escrevo software. Antes de entregar, pergunto o que acontece se a operação rodar duas vezes, se o DNS falhar ou se alguém mandar a entrada errada de propósito.',
    en: 'I study offensive security, and it changes how I write software. Before shipping I ask what happens if the operation runs twice, if DNS fails, or if someone sends bad input on purpose.'
  },
  'about.factFocus': { pt: 'foco', en: 'focus' },
  'about.factFocusValue': { pt: 'Backend, automação e agentes de IA', en: 'Backend, automation and AI agents' },
  'about.factLang': { pt: 'linguagens', en: 'languages' },
  'about.factInfra': { pt: 'infra', en: 'infra' },
  'about.factInfraValue': { pt: 'Linux, Docker, Nginx e Proxmox', en: 'Linux, Docker, Nginx and Proxmox' },
  'about.factData': { pt: 'dados', en: 'data' },
  'about.factDataValue': { pt: 'PostgreSQL, SQLite e analytics próprio', en: 'PostgreSQL, SQLite and first-party analytics' },

  'stack.kicker': { pt: '// 04. STACK', en: '// 04. STACK' },
  'stack.title': { pt: 'O que eu uso<br><em>e em qual projeto.</em>', en: 'What I use<br><em>and where I used it.</em>' },

  'lab.kicker': { pt: '// 05. SEGURANÇA', en: '// 05. SECURITY' },
  'lab.title': { pt: 'Penso como<br><em>quem ataca.</em>', en: 'I think like<br><em>an attacker.</em>' },
  'lab.description': {
    pt: 'Cinco cursos concluídos em pentest, segurança ofensiva e cibersegurança. Quatro têm certificado que você pode conferir no site do emissor.',
    en: 'Five completed courses in pentesting, offensive security and cybersecurity. Four have a certificate you can check on the issuer’s site.'
  },
  'lab.verify': { pt: 'verificar ↗', en: 'verify ↗' },
  'lab.status': { pt: '4 verificáveis online', en: '4 verifiable online' },

  'articles.kicker': { pt: '// 06. ARTIGOS', en: '// 06. ARTICLES' },
  'articles.title': { pt: 'O que aprendi<br><em>construindo.</em>', en: 'What I learned<br><em>by building.</em>' },
  'articles.description': {
    pt: 'Decisões, bugs e limitações dos meus projetos. Os artigos são em inglês.',
    en: 'Decisions, bugs and limitations from my own projects.'
  },
  'articles.read': { pt: 'ler artigo →', en: 'read article →' },

  'contact.kicker': { pt: '// 07. CONTATO', en: '// 07. CONTACT' },
  'contact.title': { pt: 'Tem uma vaga ou<br><em>um projeto?</em>', en: 'Got a role or<br><em>a project?</em>' },
  'contact.description': {
    pt: 'Me conte o que você precisa construir ou automatizar. Email é o caminho mais direto.',
    en: 'Tell me what you need built or automated. Email is the most direct way.'
  },
  'contact.cta': { pt: 'enviar email', en: 'send an email' },
  'contact.linkedin': { pt: 'conectar no LinkedIn', en: 'connect on LinkedIn' },

  'blog.navAria': { pt: 'Navegação do blog', en: 'Blog navigation' },
  'blog.footAria': { pt: 'Links do rodapé', en: 'Footer links' },
  'blog.role': { pt: 'Henrique Lanzoni — engenheiro de software', en: 'Henrique Lanzoni — software engineer' },
  'blog.intro': { pt: 'Artigos sobre software, automação e pesquisa de segurança. Textos em inglês.', en: 'Articles on software, automation and security research.' },
  'blog.title': { pt: 'Blog de Henrique Lanzoni — Go, agentes de IA e segurança', en: 'Henrique Lanzoni’s blog — Go, AI agents and security' },
  'blog.tagTitle': { pt: 'Artigos sobre', en: 'Articles on' },
  'blog.tagsTitle': { pt: 'Tags do blog', en: 'Blog tags' },
  'blog.meta': { pt: 'Artigos de Henrique Lanzoni sobre Go, agentes de IA, automação e segurança, a partir de projetos reais.', en: 'Articles by Henrique Lanzoni on Go, AI agents, automation and security, drawn from real projects.' },
  'blog.filterAria': { pt: 'Filtrar artigos', en: 'Filter articles' },
  'blog.all': { pt: 'todos', en: 'all' },
  'blog.allPosts': { pt: 'todos os artigos', en: 'all articles' },
  'blog.allTags': { pt: 'todas as tags', en: 'all tags' },
  'blog.articles': { pt: 'artigos', en: 'articles' },
  'blog.article': { pt: 'artigo', en: 'article' },
  'blog.writeups': { pt: 'writeups', en: 'writeups' },
  'blog.inEnglish': { pt: 'em inglês', en: '' },
  'blog.open': { pt: 'Abrir artigo', en: 'Open article' },
  'blog.tagged': { pt: 'artigos marcados', en: 'tagged articles' },
  'blog.byType': { pt: 'filtrar por tipo', en: 'filtered by type' },
  'blog.tagMeta': { pt: 'Artigos de Henrique Lanzoni sobre', en: 'Articles by Henrique Lanzoni about' },
  'blog.tagsMeta': { pt: 'Todos os assuntos do blog de Henrique Lanzoni.', en: 'Every topic on Henrique Lanzoni’s blog.' }
};
