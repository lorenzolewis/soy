// The only place facts about Lorenzo live. Every entry is confirmed by him
// (spec #14); add nothing he hasn't confirmed. Terms are defined in GLOSSARY.md.

export interface Link {
  label: string;
  href: string;
}

export interface Experience {
  org: string;
  years: string;
  /** Most senior first. */
  titles: string[];
  /** The organisation's website, if it has one. */
  href?: string;
}

export interface Project {
  name: string;
  description: string;
  /** Where the project can be seen, if it is public. */
  href?: string;
  /** Not open to the public; shown with a lock. */
  private?: boolean;
}

export interface OpenSourceRole {
  project: string;
  role: string;
  href: string;
}

export const name = "Lorenzo Lewis";

export const intro =
  "Engineer and English teacher based in Valencia, with a background in automation, developer tools and open source.";

/** The public contact address, confirmed by Lorenzo (2026-11-28). */
export const email = "me@lorenzo.soy";

export const links: Link[] = [
  { label: "GitHub", href: "https://github.com/lorenzolewis" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/lorenzolewis" },
];

export const experience: Experience[] = [
  {
    org: "Learn with Lorenzo",
    years: "2024 – now",
    titles: ["English Teacher"],
    href: "https://learnwithlorenzo.com",
  },
  { org: "CrabNebula", years: "2023 – 2024", titles: ["Senior Marketing Manager"] },
  {
    org: "Accenture",
    years: "2018 – 2022",
    titles: [
      "Application Automation Engineer Specialist",
      "Management Consultant",
      "Consulting Analyst",
    ],
  },
];

export const projects: Project[] = [
  {
    name: "Board",
    description: "A live, collaborative space for teaching online.",
    private: true,
  },
  {
    name: "Tá Falado",
    description: "A mobile-friendly archive of the Brazilian Portuguese podcast.",
    href: "https://tafalado.lorenzo.soy",
  },
];

export const openSource: OpenSourceRole[] = [
  { project: "Tauri", role: "Community lead", href: "https://github.com/tauri-apps/tauri" },
  {
    project: "Astro / Starlight",
    role: "Maintainer",
    href: "https://github.com/withastro/starlight",
  },
];
