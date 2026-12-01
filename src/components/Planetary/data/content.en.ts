// English content overlay. Keyed by id so D1 can keep serving Portuguese while
// the static TypeScript archive stays the fallback. Missing fields fall through
// to the Portuguese source. Relative imports only: `scripts/check-en-content.ts`
// loads this file through tsx, which does not resolve the `@/` alias.
import type { MissionType } from "./MissionData";
import {
  MISSION_PERSPECTIVES,
  type MissionPerspective,
  type MissionPerspectives,
} from "./perspectives";
import type { BeltTool } from "./BeltData";
import type { PlanetModel } from "./PlanetaryData";
import type { Locale } from "../../../i18n/locale";

export const MISSIONS_EN: Record<
  string,
  Partial<
    Pick<
      MissionType,
      | "title"
      | "role"
      | "summary"
      | "highlights"
      | "challenges"
      | "impact"
      | "aiWorkflow"
      | "impactMetric"
      | "decisions"
      | "architecture"
    >
  >
> = {
  "smartkitchen-01": {
    title: "SmartKitchen — Inventory Management",
    role: "Full Stack Developer",
    summary:
      "Inventory and loss tracking for an industrial kitchen, built from an atomic Figma design system, with real auth and a custom Cloudflare Worker + D1 API.",
    highlights: [
      "9 functional areas, from dashboard and products to inventory, users and approvals",
      "Real auth with Better Auth, 4 hierarchical roles and server-side authorization",
      "Custom Cloudflare Worker + D1 API with shared Zod contracts",
      "24-hour approval flow for destructive actions, with a rollback cron",
      "Figma fidelity with tokens, comparative renders and design audits",
    ],
    challenges:
      "Deliver Figma fidelity without inventing layout, while auth, permissions, D1 and approvals worked end to end.",
    impact:
      "App in production on Vercel with real data in D1 and auth on Neon; every screen reads from and writes to the database.",
    aiWorkflow:
      "Figma reads through MCP/REST, token extraction, design audits and AI-assisted implementation.",
    impactMetric: "9 functional areas · 4 access roles · in production with real data",
    architecture: ["Next.js (Vercel)", "Better Auth", "Hono Worker + Zod", "Cloudflare D1"],
    decisions: [
      {
        decision: "Custom Cloudflare Worker + D1 API with shared Zod contracts",
        why: "A single typed contract between front end and back end, validated on both sides.",
        tradeoff: "More infrastructure to maintain than a ready-made BaaS.",
      },
      {
        decision: "24-hour approval for destructive actions, with a rollback cron",
        why: "Inventory mistakes are expensive in an industrial kitchen; nothing disappears without review.",
        tradeoff: "An extra pending state in the model and a scheduled job to operate.",
      },
    ],
  },

  "hellz-dashboard-01": {
    title: "Hellz — Guild Dashboard",
    role: "Full Stack Developer",
    summary:
      "Stats dashboard for a Ragnarok Origin guild: screenshots become data through server-side OCR, class-and-role rankings are computed in Postgres, officers get an anti-cheat queue and access follows the guild role on Discord.",
    highlights: [
      "Server-side OCR (Node + Tesseract with a pinned model) behind an HMAC-signed Edge gateway; the browser reader stays as the fallback",
      "Points and OVR by class+role computed in Postgres; authorization only in RLS and SECURITY DEFINER RPCs",
      "Anti-cheat triage queue for officers, with per-stat flags and a recorded decision before validating",
      "A custom Discord bot syncs the guild role with dashboard access through signed events",
      "PIN login with bcrypt and server-side lockout; JWTs with key rotation by kid",
      "140 append-only migrations with a canonical manifest, 217 test files and smoke runs against production",
    ],
    challenges:
      "Turn inconsistent screenshots from 160 players into reliable data and keep the ranking honest, without leaving authorization, rank math or OCR reading in the client's hands.",
    impact:
      "Dashboard in production used by the guild: append-only data, rankings computed in the database, a public showcase of the best players per class and access that follows who is in the guild's Discord.",
    aiWorkflow:
      "Deterministic server-side OCR (sharp preprocessing, pinned Tesseract and model) with mandatory human correction; consented captures feed calibration and real samples form the regression harness.",
    impactMetric: "In use by the guild: 160 players ranked by class and role",
    architecture: [
      "React 19 + Tesseract.js (fallback)",
      "Supabase Edge Functions",
      "Server-side OCR (Vercel + HMAC)",
      "Postgres (RLS + RPCs)",
      "Discord bot (Fly.io)",
    ],
    decisions: [
      {
        decision: "Server-side OCR with the browser reader as a fallback",
        why: "A single deterministic reader with a pinned model gives the same result on any device.",
        tradeoff:
          "More infrastructure (Edge gateway, Vercel function, HMAC secret), and no failure may block a submission.",
      },
      {
        decision: "A Discord bot that only watches the guild role and sends signed events",
        why: "Dashboard access follows who is in the guild, with no manual registration.",
        tradeoff: "One more process to host; by design, the bot holds no database key.",
      },
      {
        decision: "Points, OVR and rankings calculated inside Postgres",
        why: "The client cannot be trusted; the rank must be the same for everyone.",
        tradeoff: "Logic in SQL is harder to test — mitigated with a regression harness.",
      },
      {
        decision: "OCR with mandatory manual correction before saving",
        why: "Screenshots vary a lot; one wrong number distorts the entire ranking.",
        tradeoff: "One more step for the player when submitting data.",
      },
      {
        decision: "Append-only data with audit trails for officers",
        why: "Full history to settle ranking disputes.",
        tradeoff: "Queries must select the most recent record.",
      },
    ],
  },

  "footscout-01": {
    title: "FootScout — U15 Scouting",
    role: "Full Stack Developer",
    summary:
      "Scouting dashboard for U15 prospects: manual observations become visual profiles, with weighted scoring, radar and side-by-side comparison.",
    highlights: [
      "Staged 5-step form with autosave, drafts and change guards",
      "Weighted 1–5 scoring with a transparent breakdown per attribute and weights via URL",
      "Radar chart and side-by-side comparison with dual radar (Recharts)",
      "React Router 7 in framework mode with SSR and dedicated routes",
      "Turso/libSQL for decisions and the Sign/Monitor/Pass history",
    ],
    challenges:
      "Make the score reflect what the division looks for without hiding the math; every weight change must be explainable and comparable.",
    impact:
      "v1.0 + v1.1 in production, with 20 completed scouting plans and a closed observation → score → decision loop.",
    impactMetric: "v1.0 + v1.1 in production · observation → score → decision loop complete",
    architecture: ["React Router 7 (SSR)", "Zod + React Hook Form", "Turso / libSQL", "Vercel"],
    decisions: [
      {
        decision: "Score weights in the URL",
        why: "Reproducible comparisons shared between scouts.",
        tradeoff: "Long URLs and parameters that need validation.",
      },
      {
        decision: "Transparent score breakdown per attribute",
        why: "Every weight change must be explainable to the coaching staff.",
        tradeoff: "A denser interface than a single number.",
      },
    ],
  },

  "uimaga-01": {
    title: "UIMaga — Design System",
    role: "Frontend & Design Systems",
    summary:
      "Interactive showcase of a token-driven design system: primitives, atomic components and light/dark themes that consume tokens exclusively.",
    highlights: [
      "766 lines of CSS tokens and 850 lines of TypeScript constants, with light/dark",
      "Atomic components with no hardcoded values — changing a token updates the system",
      "Interactive docs with copy-to-clipboard and value previews",
      "Primitives → atoms → organisms hierarchy and persisted theme",
      "Static deploy on Vercel",
    ],
    challenges:
      "Keep token purity across every component without freezing the system's evolution; every new component must start from the token, not the pixel.",
    impact:
      "Navigable, published design system used as a living reference for visual consistency and token architecture.",
    impactMetric: "766 token lines · no hardcoded values in components",
    architecture: ["CSS + TS tokens", "Primitives", "Atoms", "Organisms", "Interactive docs"],
    decisions: [
      {
        decision: "Components consume tokens exclusively",
        why: "Changing a token updates the whole system, including the light/dark theme.",
        tradeoff: "Every new component requires creating or reusing a token before the pixel.",
      },
    ],
  },

  "portal-egressos-01": {
    title: "PPGTE-UFC Alumni Portal",
    role: "Full Stack Developer",
    summary:
      "Multi-page professional portal showcasing projects and technical articles from the graduate program.",
    highlights: [
      "Vue.js + Node.js + PostgreSQL full-stack architecture with clear separation of concerns",
      "Multi-page system with dedicated pages for each alumnus and article",
      "Responsive design focused on accessibility and intuitive navigation",
      "RESTful API with organized routes and data validation",
      "Continuous deployment on Vercel with automated builds",
    ],
    challenges:
      "Organize a large volume of academic content into intuitive navigation while keeping performance and a clear separation of concerns between frontend, backend and database.",
    impact:
      "Working portal serving as the digital showcase for the graduate program, with dedicated access to each alumnus's projects and publications.",
    aiWorkflow:
      "AI used for architecture analysis — suggesting separation between structure, styling and behavior. PostgreSQL query optimization and automated validation of responsive design inconsistencies before deploy.",
  },

  "portfolio-01": {
    title: "Portfolio 3D — Star System",
    role: "Frontend Engineering & Full Stack",
    summary:
      "This site: a 3D project index with two navigation flows (orbit and express index), content served by an edge API with a static fallback and a CV generated from the same data.",
    impactMetric: "54 Playwright + 24 Vitest tests · bilingual PT/EN · 417 KB initial bundle",
    highlights: [
      "CI on pull requests: lint, types, tokens, seed, Vitest and e2e against the production build",
      "Bilingual PT/EN site: a typed overlay over the same ids, with a coverage check in CI",
      "Design token linter: dimensions and colours outside tokens.css block the build",
      "Cloudflare Worker + D1 with a 3.5 s timeout and fallback to the static TypeScript file",
      "Orbit loop written straight to the DOM via refs — zero React renders per frame",
      "Three.js loaded on demand: it only downloads when a planet is opened",
    ],
    challenges:
      "Keep a 3D scene and a spatial metaphor without hiding the content: recruiters need to reach a case in one click, and the site has to work if the API goes down.",
    impact:
      "Static site on GitHub Pages with content updatable through D1 without a new deploy, keyboard accessible and reduced-motion friendly, protected by CI gates.",
    architecture: [
      "React 19 + Vite (GitHub Pages)",
      "Cloudflare Worker",
      "D1",
      "Static TypeScript fallback",
    ],
    decisions: [
      {
        decision: "Content in D1 with the TypeScript file as source of truth and fallback",
        why: "The site never goes empty: if the Worker fails, the visitor sees the same static content.",
        tradeoff: "Two copies of the content to keep in sync (solved with a seed generator).",
      },
      {
        decision: "Layout and keyboard e2e tests as the base, with Vitest for pure logic",
        why: "The real bugs in this project are layout, focus and keyboard bugs; the logic that decides what visitors see (CV, tags, perspectives) has unit tests.",
        tradeoff: "A slower e2e suite and OS-sensitive pixel snapshots (they only run locally).",
      },
      {
        decision: "English as a static overlay over the same content",
        why: "D1 keeps serving Portuguese, and a field without a translation falls back to the original without breaking the page.",
        tradeoff: "English text only changes with a new frontend deploy.",
      },
      {
        decision: "Mandatory tokens via a custom linter",
        why: "Visual consistency guaranteed by the machine, not by manual review.",
        tradeoff: "Every new dimension requires creating a token before use.",
      },
    ],
    aiWorkflow:
      "Agentic AI-assisted development: data architecture, Three.js geometry optimization, performance analysis and incremental refactoring with AI code review.",
  },

  "antigos-01": {
    title: "Entre Antigos e Mileniuns",
    role: "Frontend Developer",
    summary:
      "Educational platform that teaches Ancient Greek using Ceará popular culture — cordel, sayings and the informal language of the Northeast.",
    highlights: [
      "Innovative pedagogical approach: a bridge between classical Greek culture and Brazilian Northeastern tradition",
      "Cordel and popular sayings integrated into the Ancient Greek learning process",
      "Structured frontend with semantic HTML, responsive CSS and JavaScript for interactivity",
      "Cultural and pedagogical accessibility as a guiding design principle",
    ],
    challenges:
      "Create a learning experience that was culturally authentic without oversimplifying the academic content of Ancient Greek.",
    impact:
      "Working platform that democratizes access to Ancient Greek through Northeastern culture, with accessible navigation and contextualized content.",
  },

  "polaris-browser-01": {
    title: "Polaris Browser Icon",
    role: "UI Designer",
    summary:
      "Visual identity and vector icon for a fictional browser with a navigation and stellar orientation concept.",
    highlights: [
      "Vector icon with a 'Find your North' concept — central pole star and navigation stars in the background",
      "Green-blue gradient palette symbolizing orientation and digital exploration",
      "Built to iOS/macOS guidelines with rounded corners and a modern skeuomorphic finish",
      "Full design in Figma + Adobe Illustrator with multi-resolution export",
    ],
    challenges:
      "Translate the abstract concept of 'navigation and orientation' into an icon that instantly communicated the browser's purpose.",
    impact:
      "Production-ready icon with a memorable visual identity, applicable across multiple platforms and resolutions.",
  },

  "mangazal-01": {
    title: "Mangazal — Geek Social Network",
    role: "UI/UX Designer",
    summary:
      "Social network app focused on manga and geek culture with an integrated marketplace for buying and selling collectibles.",
    highlights: [
      "Mobile interface with a discussion forum + marketplace for collectibles (comics, action figures)",
      "Right-to-left (RTL) orientation in strategic UI elements — a nod to Japanese manga reading",
      "Vibrant orange-yellow palette with dark mode, creating an immersive atmosphere for geek culture",
      "UX Research with the target user to validate navigation and content discovery flows",
    ],
    challenges:
      "Balance the Japanese cultural reference (RTL) with usability for Brazilian users used to LTR.",
    impact:
      "Complete mobile app design with a strong visual identity and validated flows, ready for development handoff.",
  },

  "sunpower-01": {
    title: "SunPower — Solar Energy Dashboard",
    role: "UI/UX Designer",
    summary:
      "Mobile dashboard for monitoring residential solar energy with real-time statistics and actionable insights.",
    highlights: [
      "Dashboard with real-time production and consumption statistics, performance charts and monthly comparisons",
      "Data Visualization as the central principle — complex information presented visually and actionably",
      "Solar-yellow visual identity with black contrast for legibility and impact",
      "Actionable insights putting the user in full control of energy production",
    ],
    challenges:
      "Present technical solar energy data in a way non-technical users understand, without losing the precision of the information.",
    impact:
      "Complete dashboard interface with clear visualizations that turn solar energy data into informed decisions for the user.",
  },

  "maxvidro-01": {
    title: "MaxVidro — Glass Cutting System",
    role: "Full Stack Developer",
    summary:
      "Application for glass cutting optimization with bin packing algorithms and automated generation of technical files.",
    highlights: [
      "Combinatorial optimization algorithms (cutting stock / bin packing) to minimize glass sheet waste",
      "Automated generation of technical files with detailed measurements and glass types",
      "Simple interface for data input with optimized cutting layout output",
      "Predictive analysis to estimate waste before the actual cut",
    ],
    challenges:
      "Solve the NP-hard cutting stock problem with efficient heuristics that worked in acceptable time for different sheet configurations.",
    impact:
      "Working system that significantly reduced material waste in the glass industry, generating optimized cutting layouts automatically.",
    aiWorkflow:
      "AI assisting in heuristic selection for the bin packing algorithm and result validation. Predictive analysis to estimate waste before the actual cut. Automated debugging of edge cases in the optimization logic.",
  },
};

export const PERSPECTIVES_EN: Record<string, Record<string, Partial<MissionPerspective>>> = {
  "smartkitchen-01": {
    "ai-belt": {
      role: "AI-Assisted Full Stack Developer",
      summary:
        "Full-stack system built from an atomic Figma design system, with AI reading the design and a custom Cloudflare Worker + D1 API.",
      highlights: [
        "Figma reads through MCP/REST and token extraction into code",
        "Fidelity audits with screen-by-screen comparative renders",
        "Worker + D1 with Zod contracts shared between web and API",
        "24-hour approval flow with an automatic rollback cron",
      ],
      challenges:
        "Translate an extensive design file into 9 functional areas without inventing layout, while still running auth, permissions and a serverless database.",
      impact:
        "App in production with real data in D1; the design system became a contract between Figma, frontend and API.",
      aiWorkflow:
        "AI used for Figma reads, token extraction, consistency audits and assisted implementation; final validation was done with renders and tests.",
    },
    aesthetica: {
      role: "Product Designer & Design Systems",
      summary:
        "Translation of the atomic Figma design into an inventory system with 9 areas, tokens and reusable components.",
      highlights: [
        "Figma file audit with 6 blockers and 22 high-severity issues documented",
        "Design tokens and atomic components used as a contract between design and code",
        "Screen-by-screen comparative renders to validate visual fidelity",
      ],
      challenges:
        "Keep Figma fidelity without inventing layout, even with inconsistencies in the original file.",
      impact: "Navigable design system implemented with tokens, reducing ad hoc visual decisions.",
    },
    interactron: {
      role: "Frontend Engineer",
      summary:
        "Next.js 15 interface with 9 areas, dense tables, validated forms and a mobile drawer.",
      highlights: [
        "Next.js App Router + React 19 + TypeScript",
        "Atomic components, tables and reusable forms",
        "Responsive at 390/1024/1440 with a mobile drawer",
        "Loading, error and confirmation states in destructive flows",
      ],
      challenges:
        "Deliver 9 areas with visual consistency and responsiveness without duplicating components.",
      impact:
        "Frontend in production with complete navigation and layouts adapted to three breakpoints.",
    },
    nodeon: {
      role: "Backend Engineer",
      summary:
        "Custom Cloudflare Worker + D1 API, Better Auth and server-side hierarchical authorization.",
      highlights: [
        "Worker + D1 with CRUD for products, batches, inventory and dashboard",
        "Better Auth with 4 roles and server-side authorization",
        "24-hour approval flow with a rollback cron",
        "Zod contracts shared between web and API",
      ],
      challenges:
        "Guarantee authorization and integrity in a flow with asynchronous approval and automatic rollback.",
      impact: "Real data persisted in D1 and auth on Neon, with access rules enforced in the API.",
    },
    "infra-x": {
      role: "Deploy & Infra",
      summary: "Full-stack deploy with Vercel, Worker + D1 and reproducible migrations/seed.",
      highlights: [
        "Frontend on Vercel and API on Cloudflare Workers",
        "D1 migrations and reproducible seed",
        "Worker cron to revert expired approvals",
      ],
      challenges:
        "Coordinate two providers (Vercel + Cloudflare) and keep migrations/seed consistent.",
      impact:
        "Application in production with continuous deployment and a free serverless database.",
    },
  },

  "hellz-dashboard-01": {
    interactron: {
      role: "Frontend Engineer",
      summary:
        "React 19 dashboard with a public EAFC-style card showcase, class rankings, an OCR submission flow and an officer triage queue.",
      highlights: [
        "Public showcase of the best players per class, with a carousel and class picker",
        "Screenshot submission with OCR and mandatory manual correction",
        "Anti-cheat triage queue with per-stat flags and a quick validate action",
      ],
      challenges:
        "Display complex rankings, an OCR flow with human correction and an officer queue without losing clarity on a phone.",
      impact: "Dashboard used by the guild to track players, validate submissions and plan wars.",
    },
    nodeon: {
      role: "Backend Engineer",
      summary:
        "Postgres with RLS and SECURITY DEFINER RPCs, Edge Functions for login and OCR, and access synced with Discord.",
      highlights: [
        "PIN login with bcrypt, server-side lockout and JWTs with key rotation by kid",
        "Points and OVR by class+role computed in Postgres",
        "Signed events from the Discord bot grant or revoke access",
      ],
      challenges: "Ensure ranking, authorization and access live on the server, not in the UI.",
      impact: "Reliable, auditable data for rankings, validation and war rosters.",
    },
    "logus-prime": {
      role: "Data / OCR Engineer",
      summary:
        "Deterministic server-side OCR that extracts 57 stats from screenshots and flags suspicious values before validation.",
      highlights: [
        "A single Node reader (sharp + Tesseract with a pinned model), with the browser as the fallback",
        "Per-stat flags and anti-cheat rules reviewed by officers",
        "Harness with real samples for regression",
      ],
      challenges: "Handle inconsistent screenshots and out-of-range values without inventing data.",
      impact: "Data from about 160 players extracted with human validation.",
    },
    "infra-x": {
      role: "Deploy & QA",
      summary:
        "CI with lint, types, migrations manifest and build; deploy on Vercel, Edge Functions on Supabase and the bot on Fly.io.",
      highlights: [
        "140 append-only migrations with a canonical manifest and a repo-to-production drift check",
        "Post-deploy gate for headers, bundle and functions",
        "Discord bot in Docker on Fly.io",
      ],
      challenges: "Keep migrations, schema and three runtimes in sync in a fast-moving project.",
      impact: "Release gate with tests, production smoke runs and deploy verification.",
    },
    "ai-belt": {
      role: "AI / OCR Engineer",
      summary:
        "OCR as an AI layer: deterministic server-side reading, human correction and calibration with consented captures.",
      highlights: [
        "Pinned model and preprocessing for reproducible results",
        "Mandatory human correction before persisting",
        "Consented capture vault with 90-day retention to calibrate the OCR",
      ],
      challenges:
        "Avoid invented data in an OCR pipeline and improve reading without storing more than needed.",
      impact: "Vision pipeline reliable enough for rankings.",
      aiWorkflow:
        "Deterministic server-side reading + consented captures for calibration; the reader was iterated with real samples, a 57-field proof grid and automated extraction tests.",
    },
  },

  "footscout-01": {
    aesthetica: {
      role: "Product Designer",
      summary: "Visual prospect profiles with radar, side-by-side comparison and score breakdown.",
      highlights: [
        "Radar chart and dual radar for comparison",
        "Visual hierarchy of the score and breakdown per attribute",
        "Staged 5-step form",
      ],
      challenges: "Make weighted scoring understandable visually.",
      impact: "Scouts understand why the score goes up or down.",
    },
    interactron: {
      role: "Frontend Engineer",
      summary: "React Router 7 with SSR, staged form, fixed hotbar and change guards.",
      highlights: [
        "React Router 7 in framework mode",
        "Staged form with autosave and drafts",
        "Comparison and listing with filters",
      ],
      challenges: "Manage long form state and navigation with unsaved changes.",
      impact: "Fast scouting flow with no data loss.",
    },
    "logus-prime": {
      role: "Scoring / Data Engineer",
      summary: "Weighted 1–5 scoring engine with a transparent breakdown and weights via URL.",
      highlights: [
        "Weighted averages per attribute",
        "Delta breakdown per weight",
        "Side-by-side comparison",
      ],
      challenges: "Make the scoring math explainable and comparable.",
      impact: "The division sees exactly why a player moves up or down.",
    },
    nodeon: {
      role: "Backend Engineer",
      summary: "Sign/Monitor/Pass decisions and history in Turso/libSQL.",
      highlights: [
        "Turso/libSQL for decisions and history",
        "One decision per player, with a change log",
        "Migration from JSON to a database",
      ],
      challenges: "Persist decisions and history without losing the simplicity of the flow.",
      impact: "Auditable decisions that can be queried in the database.",
    },
    "infra-x": {
      role: "Deploy",
      summary: "SSR build on Vercel and continuous deployment.",
      highlights: [
        "React Router 7 build",
        "Deploy on Vercel",
        "Typecheck and build in the pipeline",
      ],
      challenges: "Keep SSR and the build stable.",
      impact: "Application published and accessible.",
    },
  },

  "uimaga-01": {
    aesthetica: {
      role: "Design Systems Designer",
      summary:
        "Showcase of a token-driven design system with light/dark and interactive documentation.",
      highlights: [
        "766 lines of CSS tokens and 850 of TypeScript constants",
        "Color, spacing, typography, radius, opacity and blur categories",
        "Copy-to-clipboard and value previews",
      ],
      challenges: "Keep token purity without freezing the system's evolution.",
      impact: "Living reference for visual consistency.",
    },
    interactron: {
      role: "Frontend Engineer",
      summary: "Atomic components that consume tokens exclusively, with a persisted theme.",
      highlights: [
        "Primitives → atoms → organisms hierarchy",
        "Light/dark with persistence",
        "Components with no hardcoded values",
      ],
      challenges: "Build reusable components without hardcoding.",
      impact: "Changing a token updates the whole system.",
    },
    "infra-x": {
      role: "Deploy",
      summary: "Static deploy on Vercel.",
      highlights: ["Vite build", "Static deploy"],
      challenges: "Keep the showcase light.",
      impact: "Published design system.",
    },
  },

  "portfolio-01": {
    interactron: {
      role: "Frontend Engineer",
      summary: "3D solar system, project HUD and LEAP with filters by area and technology.",
      highlights: [
        "React Three Fiber + orbital animation",
        "Project cards and LEAP with tech sidebar",
        "Clickable canonical tags",
      ],
      challenges: "Balance 3D exploration and direct access to projects.",
      impact: "Portfolio navigable by area or by technology.",
    },
    nodeon: {
      role: "Backend Engineer",
      summary: "Cloudflare Worker + D1 for content and an anonymous visit counter.",
      highlights: [
        "/v1/missions, /v1/visits and /v1/stats API",
        "Seed generated from TypeScript",
        "Restricted CORS and static fallback",
      ],
      challenges: "Serve dynamic content without making the site dependent on the Worker.",
      impact: "Content updatable without redeploying the frontend.",
    },
    "logus-prime": {
      role: "Data / Content Engineer",
      summary: "Canonical technology taxonomy and deterministic seed.",
      highlights: [
        "Normalized aliases (React 19 → React)",
        "46 canonical technologies by category, checked in CI",
        "Seed generated from the TypeScript source",
      ],
      challenges: "Avoid duplicate tags and keep technology navigation consistent.",
      impact: "A recruiter filters React and sees every project.",
    },
    "infra-x": {
      role: "Deploy",
      summary: "GitHub Pages, GitHub Actions and a Worker on Cloudflare.",
      highlights: [
        "SPA deploy on GitHub Pages after CI",
        "Worker + D1 on Cloudflare, with versioned migrations and seed",
        "E2e against the production build on every pull request",
      ],
      challenges: "Keep the site static, the API separate and the deploy protected by gates.",
      impact: "Portfolio published with zero infrastructure cost.",
    },
    "ai-belt": {
      role: "AI-Assisted Developer",
      summary: "AI pipeline across design, code and performance.",
      highlights: [
        "Figma reads via MCP/REST",
        "Three.js optimization",
        "Code review and refactoring with agents",
      ],
      challenges: "Use AI without losing quality control.",
      impact: "Faster development with human validation.",
      aiWorkflow:
        "AI used to identify rendering bottlenecks, suggest instancing for the belt, optimize memory and refine GLSL shaders through iterative prompt engineering.",
    },
  },

  "portal-egressos-01": {
    "ai-belt": {
      role: "AI-Assisted Full Stack Developer",
      summary:
        "Multi-page professional portal showcasing projects and technical articles, built with a full-stack stack and AI assistance for architecture and quality.",
      highlights: [
        "Vue.js + Node.js + PostgreSQL full-stack architecture with clear separation of concerns",
        "Multi-page system with dedicated pages for each alumnus and article",
        "AI for architecture analysis and suggestions to separate structure, styling and behavior",
        "PostgreSQL query optimization with access-pattern analysis",
        "Automated detection of responsive design inconsistencies before deploy",
      ],
      challenges:
        "Organize a large volume of academic content into intuitive navigation while keeping performance and a clear separation of concerns between frontend, backend and database.",
      impact:
        "Working portal serving as the digital showcase for the graduate program, with dedicated pages for each alumnus's projects and publications.",
      aiWorkflow:
        "AI used for architecture analysis — suggesting separation between structure, styling and behavior. PostgreSQL query optimization and automated validation of responsive design inconsistencies before deploy.",
    },
    interactron: {
      role: "Frontend Engineer",
      summary: "Multi-page portal in Vue.js with dedicated pages for alumni and articles.",
      highlights: [
        "Multi-page navigation with dedicated routes",
        "Responsive, accessible layout",
        "Consumes the portal's REST API",
      ],
      challenges: "Organize a lot of academic content into simple navigation.",
      impact: "Digital showcase for the program with pages per alumnus and publication.",
    },
    nodeon: {
      role: "Backend Engineer",
      summary: "REST API in Node.js/Express with PostgreSQL via Sequelize.",
      highlights: [
        "REST routes organized by domain",
        "Relational modeling with Sequelize",
        "Data validation and separation of concerns",
      ],
      challenges: "Keep the API organized for a large content volume.",
      impact: "Stable backend serving the portal and its pages.",
    },
    "infra-x": {
      role: "Deploy",
      summary: "Continuous deployment on Vercel with automated builds.",
      highlights: ["Production build on Vercel", "Continuous deployment"],
      challenges: "Keep frontend and backend in sync at deploy time.",
      impact: "Portal published and publicly available.",
    },
  },

  "antigos-01": {
    aesthetica: {
      role: "Product / UI Designer",
      summary: "Educational platform connecting Ancient Greek to Ceará popular culture.",
      highlights: [
        "Bridge between classical Greek culture and Northeastern tradition",
        "Cordel and popular sayings as a pedagogical resource",
        "Accessible, culturally contextualized design",
      ],
      challenges: "Balance cultural authenticity and academic rigor.",
      impact: "Ancient Greek content more accessible to the Brazilian public.",
    },
    interactron: {
      role: "Frontend Engineer",
      summary: "Vue.js interface with cultural content and accessible navigation.",
      highlights: [
        "Vue.js components",
        "Semantic HTML and responsive CSS",
        "Interactions for the educational content",
      ],
      challenges: "Keep the experience light for extensive text content.",
      impact: "Working, navigable platform.",
    },
  },

  "sunpower-01": {
    aesthetica: {
      role: "UI/UX Designer",
      summary:
        "Mobile solar energy dashboard focused on data visualization and actionable insights.",
      highlights: [
        "Real-time production and consumption charts",
        "Monthly comparisons and clear visual hierarchy",
        "Solar identity with high contrast",
      ],
      challenges: "Present technical energy data to non-technical users.",
      impact: "Dashboard that turns energy data into decisions.",
    },
    "logus-prime": {
      role: "Data Visualization",
      summary: "Turning production and consumption data into actionable insights.",
      highlights: [
        "Monthly comparisons and production series",
        "Performance and consumption indicators",
        "Decision-oriented visualizations",
      ],
      challenges: "Keep technical precision without overloading the reading.",
      impact: "The user understands production, consumption and saving opportunities.",
    },
  },

  "maxvidro-01": {
    interactron: {
      role: "Frontend Engineer",
      summary: "Interface for measurement input and visualization of optimized cutting layouts.",
      highlights: [
        "Input of measurements and glass types",
        "Visualization of cutting layouts",
        "Automated generation of technical files",
      ],
      challenges: "Make a complex combinatorial problem operable in the interface.",
      impact: "The operator can generate and check the cutting plan.",
    },
    "logus-prime": {
      role: "Algorithms Engineer",
      summary: "Bin packing/cutting stock to minimize sheet waste.",
      highlights: [
        "Cutting stock heuristics",
        "Optimized layouts for different sheets",
        "Technical file generation with measurements",
      ],
      challenges: "Solve an NP-hard problem with acceptable response time.",
      impact: "Reduced material waste in production.",
    },
    "ai-belt": {
      role: "AI-Assisted Developer",
      summary: "AI in heuristic selection and predictive waste analysis.",
      highlights: [
        "Assisted heuristic selection",
        "Waste estimate before cutting",
        "Automated edge-case debugging",
      ],
      challenges: "Validate combinatorial results without losing trust in the algorithm.",
      impact: "Better-informed cutting decisions and less waste.",
      aiWorkflow:
        "Predictive models used to estimate waste before cutting, AI assisting in bin packing heuristic selection and validating combinatorial results in real time.",
    },
  },
};

export const BELT_TOOLS_EN: Record<string, { description?: string }> = {
  "llm-integration": {
    description:
      "Integration with large language models (LLMs) through APIs such as OpenAI, Anthropic Claude and Hugging Face. Ability to build chat interfaces, text generation and semantic analysis.",
  },
  "ml-models": {
    description:
      "Implementation and training of Machine Learning and Deep Learning models for classification, prediction and pattern recognition.",
  },
  "agentic-orchestration": {
    description:
      "Orchestration of autonomous multi-step agents for workflow automation, task decomposition and coordination between external tools.",
  },
  "rag-systems": {
    description:
      "Retrieval-Augmented Generation to connect LLMs to private knowledge bases, combining vector search with contextualized generation.",
  },
  "prompt-engineering": {
    description:
      "Systematic prompt design with techniques such as chain-of-thought, few-shot learning, role prompting and structured output to maximize LLM response quality.",
  },
  "mcp-protocol": {
    description:
      "Model Context Protocol — an open standard to connect AI models to data sources and external tools securely and consistently.",
  },
  "ai-evaluation": {
    description:
      "Systematic evaluation of AI models with quality metrics, hallucination tests, response benchmarking and drift monitoring.",
  },
  "predictive-analytics": {
    description:
      "Predictive analysis and real-time anomaly detection to anticipate failures, identify patterns and suggest proactive courses of action.",
  },
  "design-to-code": {
    description:
      "Figma reading pipeline via MCP/REST, token extraction and assisted implementation, with fidelity audits between design and code.",
  },
  "vision-ocr": {
    description:
      "Structured data extraction from images: preprocessing, OCR, character whitelist and human validation before persisting.",
  },
  "nlp-processing": {
    description:
      "Natural language processing for sentiment analysis, entity extraction, text summarization and document classification.",
  },
  "code-ai-optimization": {
    description:
      "AI for code optimization, automated bug detection, cyclomatic complexity analysis and refactoring suggestions.",
  },
};

export const PLANETS_EN: Record<
  string,
  {
    area?: string;
    type?: string;
    description?: string;
    stats?: Record<string, string>;
    capabilities?: Record<string, string>;
  }
> = {
  aesthetica: {
    area: "DESIGN",
    type: "Product, interface and design systems",
    description:
      "Product design and visual systems: research, high-fidelity prototyping, design tokens and components. This is where flows and visual identity are defined before code.",
    stats: {
      "Prototipagem de alta fidelidade com Figma": "High-fidelity prototyping with Figma",
      "Ilustração e edição vetorial com Adobe Illustrator":
        "Vector illustration and editing with Adobe Illustrator",
      "Pesquisa e validação de experiência (UX Research)":
        "Experience research and validation (UX Research)",
      "Estruturação de Design Systems escaláveis": "Structuring scalable design systems",
      "Implementação fiel de design systems (Figma → código)":
        "Faithful design system implementation (Figma → code)",
      "Auditoria de consistência visual e acessibilidade":
        "Visual consistency and accessibility audits",
      "Design responsivo multi-plataforma": "Multi-platform responsive design",
      "Visualização de dados e infográficos": "Data visualization and infographics",
      "Criação de identidade visual (Brand Design)": "Visual identity creation (Brand Design)",
    },
  },
  interactron: {
    area: "FRONT-END",
    type: "Interfaces, performance and accessibility",
    description:
      "Interfaces in React, Next.js and React Router, focused on performance, accessibility and design systems in production. From prototype to published component.",
    stats: {
      "Criação de arquitetura baseada em componentes com React.js":
        "Component-based architecture with React.js",
      "Aplicações full-stack com Next.js App Router":
        "Full-stack applications with Next.js App Router",
      "SSR, loaders e rotas com React Router 7": "SSR, loaders and routes with React Router 7",
      "Formulários e validação com React Hook Form + Zod":
        "Forms and validation with React Hook Form + Zod",
      "Visualização de dados com Recharts": "Data visualization with Recharts",
      "Programação JavaScript moderna": "Modern JavaScript programming",
      "Tipagem estática avançada com TypeScript": "Advanced static typing with TypeScript",
      "Estruturação semântica com HTML5": "Semantic structure with HTML5",
      "Estilização complexa com CSS3": "Complex styling with CSS3",
      "Estilização rápida com Tailwind CSS": "Rapid styling with Tailwind CSS",
      "Build e bundling com Vite": "Build and bundling with Vite",
      "Animação fluida de componentes com Framer Motion":
        "Smooth component animation with Framer Motion",
      "Implementação de interfaces responsivas PC e Mobile":
        "Responsive interfaces for desktop and mobile",
      "Gerenciamento de estado com Context API": "State management with Context API",
      "Requisições HTTP e gerenciamento de cache com Axios":
        "HTTP requests and cache management with Axios",
    },
  },
  nodeon: {
    area: "BACK-END",
    type: "APIs, auth and persistence",
    description:
      "APIs, authentication, data modeling and persistence. Node.js, Postgres, Supabase, Cloudflare D1 and serverless databases for real applications.",
    stats: {
      "Processamento de eventos assíncronos com Node.js":
        "Asynchronous event processing with Node.js",
      "Criação de rotas de API com Express.js": "API routes with Express.js",
      "Modelagem de dados relacionais com PostgreSQL": "Relational data modeling with PostgreSQL",
      "APIs serverless com Cloudflare Workers + D1": "Serverless APIs with Cloudflare Workers + D1",
      "Postgres com RLS e RPCs SECURITY DEFINER": "Postgres with RLS and SECURITY DEFINER RPCs",
      "Autenticação e autorização com Better Auth":
        "Authentication and authorization with Better Auth",
      "Modelagem e migrations com Drizzle ORM": "Modeling and migrations with Drizzle ORM",
      "Banco de dados NoSQL com MongoDB": "NoSQL database with MongoDB",
      "Mapeamento objeto-relacional com Prisma": "Object-relational mapping with Prisma",
      "Design e implementação de APIs RESTful": "RESTful API design and implementation",
      "Consulta de dados otimizada com GraphQL": "Optimized data queries with GraphQL",
      "Comunicação em tempo real com WebSockets": "Real-time communication with WebSockets",
      "Autenticação e autorização com JWT": "Authentication and authorization with JWT",
      "Validação de schemas e dados": "Schema and data validation",
      "Testes automatizados de backend": "Automated backend tests",
    },
  },
  "logus-prime": {
    area: "DATA & ALGORITHMS",
    type: "Scoring, OCR and automation",
    description:
      "Data analysis, weighted scoring, OCR and regression. The place to turn business rules and messy signals into reliable calculation.",
    stats: {
      "Resolução de algoritmos complexos com Python": "Solving complex algorithms with Python",
      "Pipelines de OCR e extração estruturada": "OCR and structured extraction pipelines",
      "Scoring ponderado e rankings": "Weighted scoring and rankings",
      "Regressão e ajuste de modelos empíricos": "Regression and empirical model fitting",
      "Automação de análise com Python e Streamlit":
        "Analysis automation with Python and Streamlit",
      "Estruturação de modelos complexos com TypeScript":
        "Structuring complex models with TypeScript",
      "Análise e manipulação de dados": "Data analysis and manipulation",
      "Implementação de modelos de Machine Learning": "Machine Learning model implementation",
      "Pipelines de transformação de dados (ETL)": "Data transformation pipelines (ETL)",
      "Design e otimização de algoritmos": "Algorithm design and optimization",
      "Estruturas de dados avançadas": "Advanced data structures",
      "Consulta de dados com GraphQL": "Data queries with GraphQL",
      "Análise estatística e probabilística": "Statistical and probabilistic analysis",
      "Otimização de algoritmos complexos com IA": "Optimizing complex algorithms with AI",
    },
  },
  "infra-x": {
    area: "INFRA & DEPLOY",
    type: "CI/CD, edge and observability",
    description:
      "CI/CD, deploy, edge and observability. GitHub Actions, Vercel, Cloudflare Workers and serverless databases to ship and operate applications.",
    stats: {
      "Controle de versão de código com Git": "Code version control with Git",
      "Deploy de aplicações frontend": "Frontend application deployment",
      "Deploy full-stack com Vercel + Cloudflare Workers":
        "Full-stack deploy with Vercel + Cloudflare Workers",
      "CI/CD com GitHub Actions": "CI/CD with GitHub Actions",
      "Migrations e bancos serverless (D1/Turso/Neon)":
        "Migrations and serverless databases (D1/Turso/Neon)",
      "Observabilidade e verificação pós-deploy": "Observability and post-deploy verification",
      "Configuração de servidores web (Nginx)": "Web server configuration (Nginx)",
      "Gerenciamento de dependências (npm)": "Dependency management (npm)",
      "Gestão de ambientes (Dev/Staging/Prod)": "Environment management (Dev/Staging/Prod)",
      "Testes de performance e carga": "Performance and load testing",
      "Segurança e criptografia de conexões": "Connection security and encryption",
    },
  },
  "ai-belt": {
    area: "AI & AGENTIC",
    type: "AI layer that cuts across every stage",
    description:
      "AI applied to the development cycle: LLMs, agents, RAG, MCP, OCR and design-to-code. A layer that accelerates and connects design, frontend, backend, data and infra.",
    stats: {},
  },
};

/**
 * Merge the English overlay for a mission's perspectives. The base starts from
 * the static Portuguese map so `resolveMissionPerspective`'s fallback keeps
 * working after the merge.
 */
function localizePerspectives(
  mission: MissionType,
  locale: Locale,
): MissionPerspectives | undefined {
  const overlay = PERSPECTIVES_EN[mission.id];
  if (locale === "pt" || !overlay) return undefined;

  const base: MissionPerspectives = {
    ...MISSION_PERSPECTIVES[mission.id],
    ...mission.perspectives,
  };
  const merged: MissionPerspectives = {};

  for (const [planetId, perspective] of Object.entries(base)) {
    if (!perspective) continue;
    merged[planetId] = { ...perspective, ...overlay[planetId] };
  }

  return merged;
}

/** English overlay on top of whatever source loaded (D1 or static). */
export function localizeMission(mission: MissionType, locale: Locale): MissionType {
  if (locale === "pt") return mission;

  const overlay = MISSIONS_EN[mission.id];
  const perspectives = localizePerspectives(mission, locale);
  if (!overlay && !perspectives) return mission;

  return {
    ...mission,
    ...overlay,
    ...(perspectives ? { perspectives } : {}),
  };
}

/** Planet text overlay; ids, geometry and colours never change. */
export function localizePlanet(planet: PlanetModel, locale: Locale): PlanetModel {
  if (locale === "pt") return planet;

  const overlay = PLANETS_EN[planet.id];
  if (!overlay) return planet;

  return {
    ...planet,
    area: overlay.area ?? planet.area,
    type: overlay.type ?? planet.type,
    description: overlay.description ?? planet.description,
    stats: planet.stats.map((stat) => ({
      ...stat,
      label: overlay.stats?.[stat.label] ?? stat.label,
    })),
  };
}

/** Belt tool descriptions shown in the AI-belt analytics tab. */
export function localizeBeltTools(tools: BeltTool[], locale: Locale): BeltTool[] {
  if (locale === "pt") return tools;

  return tools.map((tool) => {
    const description = BELT_TOOLS_EN[tool.id]?.description;
    return description ? { ...tool, description } : tool;
  });
}
