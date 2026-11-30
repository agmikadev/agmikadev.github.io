import type { Locale } from "./locale";
import type { TechCategory } from "../components/Planetary/data/technologies";

/** Cases the sidebar surfaces; the hints below must cover all three. */
export type FeaturedCaseId =
  | "hellz-dashboard-01"
  | "smartkitchen-01"
  | "footscout-01";

/**
 * UI copy. `pt` is the source of truth: `Strings` is inferred from it, so a
 * missing or extra English key is a type error. Do not add `as const` here —
 * literal types would make the English dictionary fail on every value.
 */
const pt = {
  /** Identity pitch shared by the sidebar brief and the onboarding card. */
  pitch:
    "Full stack com base em design: entrego produtos de ponta a ponta — do design system ao deploy — com testes, CI e IA no fluxo.",

  console: {
    cliOrbit: "❯ órbita --status=online // Escolha uma área ou dê um Salto",
    cliSalto: "❯ salto --indice=projetos --status=online",
    cliDashboard: (area: string) =>
      `❯ órbita --area="${area}" --status=online`,
    cliDefault: "❯ órbita --status=online",
    footerSalto: "SALTO",
    footerOrbit: "ÓRBITA",
    footerStatus: "STATUS: ONLINE",
  },

  onboarding: {
    kicker: (name: string) => `${name} // FULL STACK`,
    role: "Full Stack Developer",
    copy:
      "Comece pelos projetos ou explore a órbita: cada planeta é uma área e o cinturão é a camada de IA.",
    projects: "VER PROJETOS",
    explore: "EXPLORAR ÓRBITA",
    hint: "Tab navega · Enter seleciona · Esc volta",
    close: "Fechar boas-vindas",
  },

  profileHeader: {
    role: "FULL STACK DEVELOPER",
  },

  sidebarBrief: {
    label: "CASES EM DESTAQUE",
    openCase: (label: string) => `Abrir case ${label}`,
    caseHints: {
      "hellz-dashboard-01": "OCR + Postgres RLS · em uso",
      "smartkitchen-01": "Next.js + Worker/D1 · em produção",
      "footscout-01": "SSR + scoring explicável",
    } satisfies Record<FeaturedCaseId, string>,
  },

  footer: {
    location: "LOCAL:",
    status: "STATUS:",
    available: "OPEN TO WORK",
    visits: "VISITAS:",
    newTab: " (abre em nova aba)",
    version: "PORTFOLIO // V1.1",
    language: "Idioma",
  },

  cv: {
    download: "BAIXAR CV",
    downloadAria: "Baixar CV",
    downloadTitle: "Abre o currículo para imprimir ou salvar em PDF",
    generating: "GERANDO...",
    dialogTitle: (name: string) => `CURRÍCULO // ${name}`,
    dialogAria: (name: string) => `Currículo de ${name}`,
    hint: "No diálogo, escolha “Salvar como PDF”.",
    savePdf: "SALVAR PDF",
    preparing: "PREPARANDO...",
    close: "FECHAR",
    portraitAlt: (name: string) => `Retrato de ${name}`,
    sections: {
      experience: "Experiência",
      skills: "Habilidades",
      selectedProjects: "Projetos selecionados",
      otherProjects: "Outros projetos",
      education: "Formação",
      languages: "Idiomas",
    },
    updated: (date: string) => `Atualizado em ${date}`,
  },

  salto: {
    ariaLabel: "Índice de projetos e experiência",
    back: "ÓRBITA",
    backAria: "Voltar à órbita",
    title: "SALTO",
    projects: (count: number) => `${count} PROJETOS`,
    searchLabel: "Buscar projetos",
    searchPlaceholder: "Buscar projeto, tecnologia ou função...",
    areaLabel: "ÁREA",
    areaFilterAria: "Filtrar por área",
    allAreas: "TODOS",
    technologyLabel: "TECNOLOGIA",
    allTechnologies: "Todas as tecnologias",
    techIndexAria: "Filtrar por tecnologia",
    techIndexTitle: "TECNOLOGIAS",
    allTech: "Todas",
    syncing: "SINCRONIZANDO...",
    techChip: (technology: string) => `TECNOLOGIA: ${technology} ✕`,
    clearFilters: "LIMPAR FILTROS",
    empty: "Nenhum projeto encontrado para esses filtros.",
  },

  projects: {
    built: "O QUE FOI FEITO",
    challenge: "DESAFIO",
    impact: "IMPACTO",
    decisions: "DECISÕES & TRADE-OFFS",
    why: "Por quê:",
    cost: "Custo:",
    architecture: "ARQUITETURA",
    fullStack: "STACK COMPLETA",
    featured: "DESTAQUE",
    viewFullCase: "VER CASE COMPLETO",
    viewFullCaseAria: (title: string) => `Ver case completo de ${title}`,
    backToProjects: "PROJETOS",
    backToProjectsAria: "Voltar aos projetos",
    imageAlt: (title: string) => `Interface do projeto ${title}`,
    newTabAria: (label: string) => `${label} (abre em nova aba)`,
    filterByTech: (technology: string) => `Filtrar projetos com ${technology}`,
    seeProjectsWith: (technology: string) => `Ver projetos com ${technology}`,
    hideDetails: "Ocultar detalhes",
    showDetails: "Ver detalhes",
    detailsAria: (expanded: boolean, title: string) =>
      `${expanded ? "Ocultar" : "Ver"} detalhes de ${title}`,
    viewAsCards: "Ver projetos em cards",
    viewAsList: "Ver projetos em lista",
    viewModeAria: "Modo de visualização dos projetos",
    cards: "CARDS",
    list: "LISTA",
    syncing: "SINCRONIZANDO...",
    empty: "[ERRO]: Nenhuma missão registrada nos arquivos.",
  },

  orbit: {
    salto: "SALTO",
    saltoHint: "ÍNDICE DE PROJETOS",
    saltoAria: "Abrir índice de projetos (Salto)",
    saltoTitle: "Abrir índice de projetos",
    openBeltAria: (area: string, name: string) => `Abrir ${area} (${name})`,
    openAreaAria: (area: string) => `Abrir área ${area}`,
    captionAreasLabel: "ÁREAS",
    captionAreas: "Design · Front-end · Back-end · Dados · Infra",
    captionBeltLabel: "CINTURÃO",
    captionBelt: "IA & Agentic",
  },

  dashboard: {
    back: "SISTEMA",
    backAria: "Voltar ao sistema",
    sector: (codename: string) => `SETOR // ${codename}`,
    focus: "FOCO:",
    projectsTab: "PROJETOS",
    skillsTab: "COMPETÊNCIAS",
    lens: (area: string) => `ÓTICA // ${area}`,
  },

  planetCore: {
    aria: (codename: string) => `Stack do setor ${codename}`,
    label: (codename: string) => `CORE // ${codename}`,
    buckets: {
      stack: "STACK",
      interface: "INTERFACE",
      data: "DADOS",
      platform: "PLATAFORMA",
      quality: "QUALIDADE",
      ai: "IA",
      llm: "MODELOS",
      orchestration: "ORQUESTRAÇÃO",
      mcp: "PROTOCOLOS",
      evaluation: "AVALIAÇÃO",
      skill: "SKILLS",
      other: "OUTROS",
    },
    seeProjectsWith: (technology: string) => `Ver projetos com ${technology}`,
    skills: (count: number) => `${count} COMPETÊNCIAS`,
    aiIntegrated: "IA INTEGRADA",
    collapse: "RECOLHER",
    showAll: (count: number) => `VER TUDO (+${count})`,
  },

  analytics: {
    beltCoverage: "Cobertura de IA & Agentic",
    beltStatus: "STATUS: ATIVA",
    planetCoverage: "Competências por área",
    planetStatus: "STATUS: ATUALIZADO",
    mappedTools: " Ferramentas Mapeadas (prontas para estudo): ",
    categories: {
      llm: "LLM",
      "agent-framework": "AGENT FRAMEWORK",
      orchestration: "ORCHESTRATION",
      evaluation: "EVALUATION",
      rag: "RAG",
      mcp: "MCP",
      "prompt-engineering": "PROMPT ENGINEERING",
      vision: "VISION & OCR",
    },
  },

  techCategories: {
    frontend: "Front-end",
    backend: "Back-end",
    database: "Banco de dados",
    infra: "Infra & Deploy",
    design: "Design",
    ai: "IA & Dados",
    tooling: "Ferramentas",
  } satisfies Record<TechCategory, string>,
};

export type Strings = typeof pt;

const en: Strings = {
  pitch:
    "Full stack with a design foundation: I deliver end-to-end products — from the design system to deploy — with tests, CI and AI in the loop.",

  console: {
    cliOrbit: "❯ orbit --status=online // Choose an area or take a Jump",
    cliSalto: "❯ jump --index=projects --status=online",
    cliDashboard: (area: string) => `❯ orbit --area="${area}" --status=online`,
    cliDefault: "❯ orbit --status=online",
    footerSalto: "JUMP",
    footerOrbit: "ORBIT",
    footerStatus: "STATUS: ONLINE",
  },

  onboarding: {
    kicker: (name: string) => `${name} // FULL STACK`,
    role: "Full Stack Developer",
    copy:
      "Start with the projects or explore the orbit: each planet is an area and the belt is the AI layer.",
    projects: "VIEW PROJECTS",
    explore: "EXPLORE ORBIT",
    hint: "Tab navigates · Enter selects · Esc goes back",
    close: "Close welcome card",
  },

  profileHeader: {
    role: "FULL STACK DEVELOPER",
  },

  sidebarBrief: {
    label: "FEATURED CASES",
    openCase: (label: string) => `Open ${label} case`,
    caseHints: {
      "hellz-dashboard-01": "OCR + Postgres RLS · in use",
      "smartkitchen-01": "Next.js + Worker/D1 · in production",
      "footscout-01": "SSR + explainable scoring",
    },
  },

  footer: {
    location: "LOCATION:",
    status: "STATUS:",
    available: "OPEN TO WORK",
    visits: "VISITS:",
    newTab: " (opens in a new tab)",
    version: "PORTFOLIO // V1.1",
    language: "Language",
  },

  cv: {
    download: "DOWNLOAD CV",
    downloadAria: "Download CV",
    downloadTitle: "Opens the resume to print or save as PDF",
    generating: "GENERATING...",
    dialogTitle: (name: string) => `RESUME // ${name}`,
    dialogAria: (name: string) => `Resume of ${name}`,
    hint: "In the dialog, choose “Save as PDF”.",
    savePdf: "SAVE PDF",
    preparing: "PREPARING...",
    close: "CLOSE",
    portraitAlt: (name: string) => `Portrait of ${name}`,
    sections: {
      experience: "Experience",
      skills: "Skills",
      selectedProjects: "Selected projects",
      otherProjects: "Other projects",
      education: "Education",
      languages: "Languages",
    },
    updated: (date: string) => `Updated ${date}`,
  },

  salto: {
    ariaLabel: "Project and experience index",
    back: "ORBIT",
    backAria: "Back to the orbit",
    title: "JUMP",
    projects: (count: number) => `${count} PROJECTS`,
    searchLabel: "Search projects",
    searchPlaceholder: "Search projects, tech or role...",
    areaLabel: "AREA",
    areaFilterAria: "Filter by area",
    allAreas: "ALL",
    technologyLabel: "TECHNOLOGY",
    allTechnologies: "All technologies",
    techIndexAria: "Filter by technology",
    techIndexTitle: "TECHNOLOGIES",
    allTech: "All",
    syncing: "SYNCING...",
    techChip: (technology: string) => `TECHNOLOGY: ${technology} ✕`,
    clearFilters: "CLEAR FILTERS",
    empty: "No projects match these filters.",
  },

  projects: {
    built: "WHAT I BUILT",
    challenge: "CHALLENGE",
    impact: "IMPACT",
    decisions: "DECISIONS & TRADE-OFFS",
    why: "Why:",
    cost: "Cost:",
    architecture: "ARCHITECTURE",
    fullStack: "FULL STACK USED",
    featured: "FEATURED",
    viewFullCase: "VIEW FULL CASE",
    viewFullCaseAria: (title: string) => `View full case: ${title}`,
    backToProjects: "PROJECTS",
    backToProjectsAria: "Back to projects",
    imageAlt: (title: string) => `Project interface: ${title}`,
    newTabAria: (label: string) => `${label} (opens in a new tab)`,
    filterByTech: (technology: string) => `Filter projects by ${technology}`,
    seeProjectsWith: (technology: string) => `See projects with ${technology}`,
    hideDetails: "Hide details",
    showDetails: "Show details",
    detailsAria: (expanded: boolean, title: string) =>
      `${expanded ? "Hide" : "Show"} details for ${title}`,
    viewAsCards: "View projects as cards",
    viewAsList: "View projects as a list",
    viewModeAria: "Project layout",
    cards: "CARDS",
    list: "LIST",
    syncing: "SYNCING...",
    empty: "[ERROR]: No missions in the archive.",
  },

  orbit: {
    salto: "JUMP",
    saltoHint: "PROJECT INDEX",
    saltoAria: "Open project index (Jump)",
    saltoTitle: "Open project index",
    openBeltAria: (area: string, name: string) => `Open ${area} (${name})`,
    openAreaAria: (area: string) => `Open ${area} area`,
    captionAreasLabel: "AREAS",
    captionAreas: "Design · Front-end · Back-end · Data · Infra",
    captionBeltLabel: "BELT",
    captionBelt: "AI & Agentic",
  },

  dashboard: {
    back: "SYSTEM",
    backAria: "Back to the system",
    sector: (codename: string) => `SECTOR // ${codename}`,
    focus: "FOCUS:",
    projectsTab: "PROJECTS",
    skillsTab: "SKILLS",
    lens: (area: string) => `VIEW // ${area}`,
  },

  planetCore: {
    aria: (codename: string) => `Sector stack ${codename}`,
    label: (codename: string) => `CORE // ${codename}`,
    buckets: {
      stack: "STACK",
      interface: "INTERFACE",
      data: "DATA",
      platform: "PLATFORM",
      quality: "QUALITY",
      ai: "AI",
      llm: "MODELS",
      orchestration: "ORCHESTRATION",
      mcp: "PROTOCOLS",
      evaluation: "EVALUATION",
      skill: "SKILLS",
      other: "OTHER",
    },
    seeProjectsWith: (technology: string) => `See projects with ${technology}`,
    skills: (count: number) => `${count} SKILLS`,
    aiIntegrated: "AI INTEGRATED",
    collapse: "COLLAPSE",
    showAll: (count: number) => `SHOW ALL (+${count})`,
  },

  analytics: {
    beltCoverage: "AI & agentic coverage",
    beltStatus: "STATUS: ACTIVE",
    planetCoverage: "Skills by area",
    planetStatus: "STATUS: UP TO DATE",
    mappedTools: " Mapped tools (ready to study): ",
    categories: {
      llm: "LLM",
      "agent-framework": "AGENT FRAMEWORK",
      orchestration: "ORCHESTRATION",
      evaluation: "EVALUATION",
      rag: "RAG",
      mcp: "MCP",
      "prompt-engineering": "PROMPT ENGINEERING",
      vision: "VISION & OCR",
    },
  },

  techCategories: {
    frontend: "Front-end",
    backend: "Back-end",
    database: "Databases",
    infra: "Infra & Deploy",
    design: "Design",
    ai: "AI & Data",
    tooling: "Tooling",
  },
};

export const strings = { pt, en } satisfies Record<Locale, Strings>;
