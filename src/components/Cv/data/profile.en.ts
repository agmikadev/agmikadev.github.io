import { cvProfile, type CvProfile } from "./profile";

/**
 * English resume. Contact data is never duplicated: it spreads the canonical
 * `cvProfile.contact` so a single source stays in charge of the identity.
 */
export const cvProfileEn: CvProfile = {
  name: cvProfile.name,
  title: "Full Stack Developer",
  summary:
    "Full Stack Developer with a design foundation. I build end-to-end products — from the design system in Figma to deploy — with React, Next.js, TypeScript, PostgreSQL and Cloudflare Workers/D1. I bridge design and engineering, using AI agents to speed up design-to-code, quality audits and delivery.",
  photo: cvProfile.photo,
  contact: cvProfile.contact,
  experience: [
    {
      role: "Full Stack Developer",
      organization: "Freelance",
      start: "Jan 2025",
      end: "Present",
      highlights: [
        "End-to-end full stack applications with Next.js, React and TypeScript, from the design system in Figma to deploy.",
        "Custom APIs on Cloudflare Workers + D1, authentication and permissions, with PostgreSQL/Supabase when the domain calls for it.",
        "Agentic AI in the loop: design-to-code via Figma MCP, quality audits, OCR and task automation.",
      ],
    },
    {
      role: "Junior Front-end Developer",
      organization: "Technological Innovations Lab, UFC",
      start: "Jan 2023",
      end: "Dec 2025",
      highlights: [
        "Atomic design systems conceived in Figma and implemented in the interfaces.",
        "Development with React.js, Vue.js, Flutter and low/no-code tools (FlutterFlow).",
        "AI (Claude) used for code optimization, review and bug fixing.",
      ],
    },
    {
      role: "Graphic Interface Design Intern",
      organization: "Educational Media Lab, UFC",
      start: "Jan 2019",
      end: "Dec 2020",
      highlights: [
        "Assisted in designing interfaces for educational games.",
        "Assisted in designing gamified experiences.",
        "Collected visual references for moodboards.",
      ],
    },
  ],
  education: [
    {
      institution: "Federal University of Ceará",
      degree: "B.Sc. in Digital Systems and Media",
      start: "2016",
      end: "2022",
      status: "Completed",
    },
    {
      institution: "EEEP Walter Ramos Araújo",
      degree: "Technical Diploma in IT",
      start: "2013",
      end: "2015",
    },
  ],
  languages: [
    { name: "Portuguese", level: "Native" },
    { name: "English", level: "Advanced (C1)" },
  ],
  skills: [
    {
      label: "Front-end",
      items: cvProfile.skills[0].items,
    },
    {
      label: "Back-end",
      items: cvProfile.skills[1].items,
    },
    {
      label: "Data",
      items: cvProfile.skills[2].items,
    },
    {
      label: "Infra & Deploy",
      items: cvProfile.skills[3].items,
    },
    {
      label: "Design",
      items: cvProfile.skills[4].items,
    },
    {
      label: "AI & Agentic",
      items: cvProfile.skills[5].items,
    },
  ],
  projectSelection: cvProfile.projectSelection,
};
