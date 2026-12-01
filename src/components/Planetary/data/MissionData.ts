import { MISSION_PERSPECTIVES, type MissionPerspectives } from "./perspectives";

export interface MissionType {
  id: string;
  title: string;
  year: string;
  role: string;
  summary: string;
  planetIds: string[];
  highlights: string[];
  challenges: string;
  impact: string;
  aiWorkflow?: string;
  technologies: string[];
  external_links?: { label: string; url: string }[];
  imageUrl?: string;
  /**
   * CSS `object-position` for the image in the full case view, whose wide
   * banner crop would otherwise show only the top of the screenshot.
   * Example: "center 72%".
   */
  caseImagePosition?: string;
  featured?: boolean;
  perspectives?: MissionPerspectives;
  /** One number-led line shown above the summary, e.g. "Used by 160 players". */
  impactMetric?: string;
  /** Key decisions: what was chosen, why, and what it cost. */
  decisions?: { decision: string; why: string; tradeoff: string }[];
  /** Left-to-right request/data flow, e.g. ["Next.js", "Hono Worker", "D1"]. */
  architecture?: string[];
  /** Deep links to code worth reading (a file, a migration, a test). */
  codeLinks?: { label: string; url: string }[];
  tier?: "flagship" | "selected" | "archive";
}

const MISSIONS: MissionType[] = [
  {
    id: "smartkitchen-01",
    tier: "flagship",
    title: "SmartKitchen — Gestão de Estoque",
    year: "2026",
    role: "Desenvolvedor Full Stack",
    summary:
      "Sistema de estoque e perdas para cozinha industrial, construído a partir de um design system atômico no Figma, com auth real e API própria em Cloudflare Worker + D1.",
    planetIds: ["aesthetica", "interactron", "nodeon", "infra-x", "ai-belt"],
    highlights: [
      "9 áreas funcionais, de dashboard e produtos a estoque, usuários e aprovações",
      "Auth real com Better Auth, 4 perfis hierárquicos e autorização no servidor",
      "API própria em Cloudflare Worker + D1 com contratos Zod compartilhados",
      "Fluxo de aprovação em 24h para ações destrutivas, com cron de reversão",
      "Fidelidade ao Figma com tokens, renders comparativos e auditoria de design",
    ],
    challenges:
      "Entregar fidelidade ao Figma sem inventar layout, enquanto auth, permissões, D1 e aprovação funcionavam de ponta a ponta.",
    impact:
      "App em produção na Vercel com dados reais no D1 e auth no Neon; todas as telas leem e escrevem no banco.",
    aiWorkflow:
      "Leitura do Figma via MCP/REST, extração de tokens, auditoria de design e implementação assistida por IA.",
    impactMetric: "9 áreas funcionais · 4 perfis de acesso · em produção com dados reais",
    architecture: ["Next.js (Vercel)", "Better Auth", "Hono Worker + Zod", "Cloudflare D1"],
    decisions: [
      {
        decision: "API própria em Cloudflare Worker + D1 com contratos Zod compartilhados",
        why: "Um único contrato tipado entre front e back, validado nos dois lados.",
        tradeoff: "Mais infraestrutura para manter do que um BaaS pronto.",
      },
      {
        decision: "Aprovação em 24h para ações destrutivas, com cron de reversão",
        why: "Erros de estoque custam caro em cozinha industrial; nada some sem revisão.",
        tradeoff: "Estado pendente extra no modelo e um job agendado para operar.",
      },
    ],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Better Auth",
      "PostgreSQL",
      "Drizzle ORM",
      "Cloudflare Workers",
      "Cloudflare D1",
      "Hono",
      "Zod",
      "Vercel",
    ],
    external_links: [{ label: "Live Demo", url: "https://smartkitchen-ui.vercel.app" }],
    imageUrl: "/projects/smartkitchen.webp",
    featured: true,
  },
  {
    id: "hellz-dashboard-01",
    tier: "flagship",
    title: "Hellz — Painel de Guilda",
    year: "2026",
    role: "Desenvolvedor Full Stack",
    summary:
      "Painel de estatísticas para uma guilda de Ragnarok Origin: screenshots viram dados por um OCR no servidor, o ranking por classe e função é calculado no Postgres, oficiais têm uma fila antifraude e o acesso acompanha o cargo da guilda no Discord.",
    planetIds: ["interactron", "nodeon", "logus-prime", "infra-x", "ai-belt"],
    highlights: [
      "OCR no servidor (Node + Tesseract com modelo pinado) atrás de um gateway Edge assinado com HMAC; o leitor do navegador fica como fallback",
      "Pontos e OVR por classe+função calculados no Postgres; autorização só em RLS e RPCs SECURITY DEFINER",
      "Fila de triagem antifraude para oficiais, com flags por stat e decisão registrada antes de validar",
      "Bot próprio do Discord sincroniza o cargo da guilda com o acesso ao painel por eventos assinados",
      "Login por PIN com bcrypt e bloqueio no servidor; JWT com rotação de chave por kid",
      "140 migrations append-only com manifesto canônico, 217 arquivos de teste e smokes contra o projeto em produção",
    ],
    challenges:
      "Transformar screenshots inconsistentes de 160 jogadores em dados confiáveis e manter o ranking honesto, sem deixar autorização, cálculo de rank ou leitura do OCR nas mãos do cliente.",
    impact:
      "Painel em produção usado pela guilda: dados append-only, rankings calculados no banco, um showcase público dos melhores por classe e acesso que acompanha quem está no Discord da guilda.",
    aiWorkflow:
      "OCR determinístico no servidor (pré-processamento com sharp, Tesseract e modelo pinados) com correção humana obrigatória; capturas consentidas alimentam a calibração e amostras reais formam o harness de regressão.",
    impactMetric: "Em uso pela guilda: 160 jogadores ranqueados por classe e função",
    architecture: [
      "React 19 + Tesseract.js (fallback)",
      "Supabase Edge Functions",
      "OCR no servidor (Vercel + HMAC)",
      "Postgres (RLS + RPCs)",
      "Bot Discord (Fly.io)",
    ],
    decisions: [
      {
        decision: "OCR no servidor com o leitor do navegador como fallback",
        why: "Um único leitor determinístico, com modelo pinado, dá o mesmo resultado em qualquer aparelho.",
        tradeoff:
          "Mais infraestrutura (gateway Edge, função na Vercel, segredo HMAC), e nenhuma falha pode bloquear o envio.",
      },
      {
        decision: "Bot do Discord que só observa o cargo da guilda e envia eventos assinados",
        why: "O acesso ao painel acompanha quem está na guilda, sem cadastro manual.",
        tradeoff:
          "Um processo a mais para hospedar; por design, o bot não tem nenhuma chave do banco.",
      },
      {
        decision: "Pontos, OVR e rankings calculados dentro do Postgres",
        why: "O cliente não é confiável; o rank precisa ser igual para todos.",
        tradeoff: "Lógica em SQL é mais difícil de testar — mitigado com harness de regressão.",
      },
      {
        decision: "OCR com correção manual obrigatória antes de salvar",
        why: "Screenshots variam muito; um número errado distorce o ranking inteiro.",
        tradeoff: "Mais um passo para o jogador ao enviar dados.",
      },
      {
        decision: "Dados append-only com auditoria para oficiais",
        why: "Histórico completo para resolver disputas de ranking.",
        tradeoff: "Consultas precisam selecionar o registro mais recente.",
      },
    ],
    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Tesseract.js",
      "Node.js",
      "Discord.js",
      "Vitest",
      "PWA",
      "Docker",
      "Fly.io",
      "GitHub Actions",
      "Vercel",
    ],
    external_links: [{ label: "Live Demo", url: "https://hellzguild.vercel.app" }],
    imageUrl: "/projects/hellz.webp",
    caseImagePosition: "center 80%",
    featured: true,
  },
  {
    id: "footscout-01",
    tier: "flagship",
    title: "FootScout — Scouting U15",
    year: "2026",
    role: "Desenvolvedor Full Stack",
    summary:
      "Dashboard de scouting para prospects U15: observações manuais viram perfis visuais, com scoring ponderado, radar e comparação lado a lado.",
    planetIds: ["aesthetica", "interactron", "logus-prime", "nodeon", "infra-x"],
    highlights: [
      "Formulário staged em 5 etapas com autosave, drafts e guarda de alterações",
      "Scoring ponderado 1–5 com breakdown transparente por atributo e pesos via URL",
      "Radar chart e comparação lado a lado com dual radar (Recharts)",
      "React Router 7 em modo framework com SSR e rotas dedicadas",
      "Turso/libSQL para decisões e histórico de Sign/Monitor/Pass",
    ],
    challenges:
      "Fazer o score refletir o que a divisão procura sem esconder a matemática; cada mudança de peso precisa ser explicável e comparável.",
    impact:
      "v1.0 + v1.1 em produção, com 20 planos concluídos e o fluxo observação → score → decisão fechado.",
    impactMetric: "v1.0 + v1.1 em produção · fluxo observação → score → decisão completo",
    architecture: ["React Router 7 (SSR)", "Zod + React Hook Form", "Turso / libSQL", "Vercel"],
    decisions: [
      {
        decision: "Pesos do score na URL",
        why: "Comparações reproduzíveis e compartilháveis entre scouts.",
        tradeoff: "URLs longas e parâmetros que precisam de validação.",
      },
      {
        decision: "Breakdown transparente do score por atributo",
        why: "Cada mudança de peso precisa ser explicável para a comissão técnica.",
        tradeoff: "Interface mais densa do que um número único.",
      },
    ],
    technologies: [
      "React Router",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Vite",
      "Turso",
      "Recharts",
      "Zod",
      "React Hook Form",
      "Vercel",
    ],
    external_links: [
      { label: "Live Demo", url: "https://footscout.vercel.app" },
      { label: "GitHub", url: "https://github.com/angelomikaa/FootScout" },
    ],
    imageUrl: "/projects/footscout.webp",
    featured: true,
  },
  {
    id: "uimaga-01",
    tier: "selected",
    title: "UIMaga — Design System",
    year: "2026",
    role: "Frontend & Design Systems",
    summary:
      "Showcase interativo de um design system token-driven: primitives, componentes atômicos e temas claro/escuro que consomem exclusivamente tokens.",
    planetIds: ["aesthetica", "interactron", "infra-x"],
    highlights: [
      "766 linhas de tokens CSS e 850 linhas de constantes TypeScript, com light/dark",
      "Componentes atômicos sem valores hardcoded — trocar um token atualiza o sistema",
      "Documentação interativa com copy-to-clipboard e visualização de valores",
      "Hierarquia primitives → atoms → organisms e tema persistido",
      "Deploy estático na Vercel",
    ],
    challenges:
      "Manter pureza de tokens em todos os componentes sem engessar a evolução do sistema; cada novo componente precisa nascer do token, não do pixel.",
    impact:
      "Design system navegável e publicado, usado como referência viva de consistência visual e arquitetura de tokens.",
    impactMetric: "766 linhas de tokens · nenhum valor hardcoded nos componentes",
    architecture: ["Tokens CSS + TS", "Primitives", "Atoms", "Organisms", "Docs interativas"],
    decisions: [
      {
        decision: "Componentes consomem exclusivamente tokens",
        why: "Trocar um token atualiza o sistema inteiro, incluindo tema claro/escuro.",
        tradeoff: "Todo componente novo exige criar ou reutilizar um token antes do pixel.",
      },
    ],
    technologies: ["React", "TypeScript", "Vite", "CSS", "Design Tokens", "Vercel"],
    external_links: [
      { label: "Live Demo", url: "https://ui-maga.vercel.app" },
      { label: "GitHub", url: "https://github.com/angelomikaa/UIMaga" },
    ],
    imageUrl: "/projects/uimaga.webp",
    featured: true,
  },
  {
    id: "portal-egressos-01",
    tier: "selected",
    title: "Portal dos Egressos PPGTE-UFC",
    year: "2024",
    role: "Desenvolvedor Full Stack",
    summary:
      "Portal profissional multi-página para showcase de projetos e artigos técnicos do programa de pós-graduação.",
    planetIds: ["interactron", "nodeon", "infra-x", "ai-belt"],
    highlights: [
      "Arquitetura full-stack Vue.js + Node.js + PostgreSQL com separação clara de responsabilidades",
      "Sistema multi-página com páginas dedicadas para cada egresso e artigo",
      "Design responsivo com foco em acessibilidade e navegação intuitiva",
      "API RESTful com rotas organizadas e validação de dados",
      "Deploy contínuo na Vercel com builds automatizados",
    ],
    challenges:
      "Organizar um volume grande de conteúdo acadêmico em uma navegação intuitiva, mantendo a performance e a separação de responsabilidades entre frontend, backend e banco de dados.",
    impact:
      "Portal funcional servindo como vitrine digital do programa de pós-graduação, com acesso dedicado a projetos e publicações de cada egresso.",
    aiWorkflow:
      "IA utilizada para análise de arquitetura — sugerindo separação entre estrutura, estilização e comportamento. Otimização de queries PostgreSQL e validação automatizada de inconsistências de responsive design antes do deploy.",
    technologies: [
      "Vue.js",
      "Node.js",
      "Express.js",
      "Sequelize",
      "PostgreSQL",
      "Vite",
      "Git",
      "REST API",
      "Responsive Design",
      "UI Design",
    ],
    external_links: [
      {
        label: "GitHub",
        url: "https://github.com/ivinalara/html-siteportifolio",
      },
      { label: "Live Demo", url: "https://portalegressos.vercel.app/" },
    ],
  },
  {
    id: "portfolio-01",
    tier: "selected",
    title: "Portfolio 3D — Star System",
    year: "2026",
    role: "Engenharia Front-end & Full Stack",
    summary:
      "Este site: um índice 3D de projetos com dois fluxos de navegação (órbita e índice expresso), conteúdo servido por uma API edge com fallback estático e um CV gerado dos mesmos dados.",
    planetIds: ["interactron", "nodeon", "logus-prime", "infra-x", "ai-belt"],
    impactMetric: "54 testes Playwright + 24 Vitest · bilíngue PT/EN · bundle inicial de 417 KB",
    highlights: [
      "CI em pull requests: lint, tipos, tokens, seed, Vitest e e2e contra o build de produção",
      "Site bilíngue PT/EN: overlay tipado sobre os mesmos ids, com checagem de cobertura no CI",
      "Linter de design tokens: dimensões e cores fora de tokens.css bloqueiam o build",
      "Cloudflare Worker + D1 com timeout de 3,5 s e fallback para o arquivo TypeScript estático",
      "Loop orbital escrito direto no DOM via refs — zero renders React por frame",
      "Three.js carregado sob demanda: só baixa quando um planeta é aberto",
    ],
    challenges:
      "Manter uma cena 3D e uma metáfora espacial sem esconder o conteúdo: recrutadores precisam chegar a um case em um clique, e o site tem que funcionar se a API cair.",
    impact:
      "Site estático no GitHub Pages com conteúdo atualizável via D1 sem novo deploy, acessível por teclado e com movimento reduzido, protegido por gates de CI.",
    architecture: [
      "React 19 + Vite (GitHub Pages)",
      "Cloudflare Worker",
      "D1",
      "Fallback estático em TypeScript",
    ],
    decisions: [
      {
        decision: "Conteúdo em D1 com o arquivo TypeScript como fonte de verdade e fallback",
        why: "O site nunca fica vazio: se o Worker falhar, o visitante vê o mesmo conteúdo estático.",
        tradeoff:
          "Duas cópias do conteúdo para manter sincronizadas (resolvido com um gerador de seed).",
      },
      {
        decision: "Testes e2e de layout e teclado como base, com Vitest para a lógica pura",
        why: "Os bugs reais deste projeto são de layout, foco e teclado; a lógica que decide o que o visitante vê (CV, tags, perspectivas) tem testes unitários.",
        tradeoff:
          "Suite e2e mais lenta e snapshots de pixel sensíveis ao sistema operacional (só rodam localmente).",
      },
      {
        decision: "Inglês como overlay estático sobre o mesmo conteúdo",
        why: "O D1 continua servindo português, e um campo sem tradução cai para o original sem quebrar a página.",
        tradeoff: "O texto em inglês só muda com um novo deploy do frontend.",
      },
      {
        decision: "Tokens obrigatórios via linter próprio",
        why: "Consistência visual garantida pela máquina, não por revisão manual.",
        tradeoff: "Toda dimensão nova exige criar um token antes de usar.",
      },
    ],
    aiWorkflow:
      "Desenvolvimento assistido por IA agentic: arquitetura de dados, otimização de geometrias Three.js, análise de performance e refatoração incremental com code review por IA.",
    technologies: [
      "React",
      "TypeScript",
      "Three.js",
      "Vite",
      "Tailwind CSS",
      "Cloudflare Workers",
      "Cloudflare D1",
      "GitHub Pages",
      "Playwright",
      "Vitest",
      "GitHub Actions",
    ],
    external_links: [
      {
        label: "GitHub",
        url: "https://github.com/agmikadev/agmikadev.github.io",
      },
      { label: "Website", url: "https://agmikadev.github.io/" },
    ],
    imageUrl: "/projects/portfolio.webp",
  },
  {
    id: "antigos-01",
    tier: "archive",
    title: "Entre Antigos e Mileniuns",
    year: "2024",
    role: "Desenvolvedor Frontend",
    summary:
      "Plataforma educacional que ensina Grego Antigo usando cultura popular cearense — cordel, ditados e linguagem informal do Nordeste.",
    planetIds: ["interactron", "aesthetica"],
    highlights: [
      "Abordagem pedagógica inovadora: ponte entre cultura clássica grega e tradição nordestina brasileira",
      "Integração de cordel e ditados populares no processo de aprendizagem de Grego Antigo",
      "Frontend estruturado com HTML semântico, CSS responsivo e JavaScript para interatividade",
      "Acessibilidade cultural e pedagógica como princípio norteador do design",
    ],
    challenges:
      "Criar uma experiência de aprendizado que fosse culturalmente autêntica sem simplificar demais o conteúdo acadêmico de Grego Antigo.",
    impact:
      "Plataforma funcional que democratiza o acesso ao Grego Antigo através da cultura nordestina, com navegação acessível e conteúdo contextualizado.",
    technologies: [
      "Vue.js",
      "Vite",
      "Git",
      "GitHub",
      "Responsive Design",
      "Web Accessibility",
      "UI Design",
    ],
    external_links: [
      {
        label: "GitHub",
        url: "https://github.com/ivinalara/entre-antigos-e-milleniuns",
      },
    ],
  },
  {
    id: "polaris-browser-01",
    tier: "archive",
    title: "Polaris Browser Icon",
    year: "2022",
    role: "UI Designer",
    summary:
      "Identidade visual e ícone vetorial para navegador fictício com conceito de navegação e orientação estelar.",
    planetIds: ["aesthetica"],
    highlights: [
      "Ícone vetorial com conceito 'Find your North' — estrela polar central e estrelas de navegação ao fundo",
      "Paleta degradê verde-azul simbolizando orientação e exploração digital",
      "Desenvolvimento seguindo guidelines iOS/macOS com cantos arredados e acabamento skeuomórfico moderno",
      "Design completo em Figma + Adobe Illustrator com exportação multi-resolução",
    ],
    challenges:
      "Traduzir o conceito abstrato de 'navegação e orientação' em um ícone que comunicasse instantaneamente a proposta do navegador.",
    impact:
      "Ícone pronto para produção com identidade visual memorável e aplicável em múltiplas plataformas e resoluções.",
    technologies: [
      "Figma",
      "Adobe Illustrator",
      "Vector Design",
      "UI Design",
      "Logo Design",
      "Brand Design",
      "Color Theory",
    ],
    external_links: [
      {
        label: "Dribbble",
        url: "https://dribbble.com/shots/20461309-Polaris-Browser-Icon",
      },
    ],
  },
  {
    id: "mangazal-01",
    tier: "archive",
    title: "Mangazal — Rede Social Geek",
    year: "2023",
    role: "UI/UX Designer",
    summary:
      "App de rede social focado em cultura manga e geek com marketplace integrado para compra e venda de colecionáveis.",
    planetIds: ["aesthetica"],
    highlights: [
      "Interface mobile com fórum de discussão + marketplace para colecionáveis (quadrinhos, action figures)",
      "Orientação right-to-left (RTL) em elementos estratégicos da UI — referência à leitura de mangás japoneses",
      "Paleta vibrante laranja-amarelo com dark mode, criando atmosfera envolvente para a cultura geek",
      "UX Research com usuário-alvo para validar fluxos de navegação e descoberta de conteúdo",
    ],
    challenges:
      "Equilibrar a referência cultural japonesa (RTL) com a usabilidade para usuários brasileiros acostumados com LTR.",
    impact:
      "Design completo de app mobile com identidade visual forte e fluxos validados, pronto para handoff ao desenvolvimento.",
    technologies: [
      "Figma",
      "UI Design",
      "UX Research",
      "Mobile Design",
      "User Testing",
      "Design Systems",
      "Color Theory",
      "Typography",
    ],
    external_links: [
      {
        label: "Dribbble",
        url: "https://dribbble.com/shots/22710851-Mangazal",
      },
    ],
  },
  {
    id: "sunpower-01",
    tier: "selected",
    title: "SunPower — Dashboard de Energia Solar",
    year: "2024",
    role: "UI/UX Designer",
    summary:
      "Dashboard mobile para monitoramento de energia solar residencial com estatísticas em tempo real e insights acionáveis.",
    planetIds: ["aesthetica", "logus-prime"],
    highlights: [
      "Dashboard com estatísticas de produção e consumo em tempo real, gráficos de desempenho e comparativos mensais",
      "Data Visualization como princípio central — informação complexa apresentada de forma visual e actionable",
      "Identidade visual amarelo-solar com contraste em preto para legibilidade e impacto",
      "Insights acionáveis colocando o usuário em controle total da produção energética",
    ],
    challenges:
      "Apresentar dados técnicos de energia solar de forma compreensível para usuários não-técnicos, sem perder a precisão das informações.",
    impact:
      "Interface de dashboard completa com visualizações claras que transformam dados de energia solar em decisões informadas para o usuário.",
    technologies: [
      "Figma",
      "UI Design",
      "UX Research",
      "Mobile Design",
      "Data Visualization",
      "Infographics",
      "Design Systems",
      "Color Theory",
      "Typography",
      "User Testing",
    ],
    external_links: [
      {
        label: "Dribbble",
        url: "https://dribbble.com/shots/23469301-Sunpower",
      },
    ],
  },
  {
    id: "maxvidro-01",
    tier: "selected",
    title: "MaxVidro — Sistema de Corte de Vidro",
    year: "2024",
    role: "Desenvolvedor Full Stack",
    summary:
      "Aplicação para otimização de corte de vidro com algoritmos de bin packing e geração automatizada de arquivos técnicos.",
    planetIds: ["interactron", "logus-prime", "ai-belt"],
    highlights: [
      "Algoritmos de otimização combinatória (cutting stock / bin packing) para minimizar desperdício de chapas de vidro",
      "Geração automatizada de arquivos técnicos com medidas e tipos de vidro detalhados",
      "Interface simples para input de dados com output de layouts de corte otimizados",
      "Análise preditiva para estimar desperdício antes do corte real",
    ],
    challenges:
      "Resolver o problema NP-hard de cutting stock com heurísticas eficientes que funcionassem em tempo aceitável para diferentes configurações de chapas.",
    impact:
      "Sistema funcional que reduziu significativamente o desperdício de material na indústria vidreira, gerando layouts de corte otimizados automaticamente.",
    aiWorkflow:
      "IA assistindo na seleção de heurísticas para o algoritmo de bin packing e validação de resultados. Análise preditiva para estimar desperdício antes do corte real. Debug automatizado de edge cases na lógica de otimização.",
    technologies: ["HTML", "CSS", "JavaScript", "Git"],
    external_links: [{ label: "GitHub", url: "https://github.com/angelomikaa/MaxVidro" }],
  },
];

/**
 * The archive is enriched with the per-planet perspectives. Keeping the array
 * separate makes the project content easy to read while the map holds the
 * area-specific narratives.
 */
export const MISSION_ARCHIVE: MissionType[] = MISSIONS.map((mission) => ({
  ...mission,
  perspectives: {
    ...MISSION_PERSPECTIVES[mission.id],
    ...mission.perspectives,
  },
}));
