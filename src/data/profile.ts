export type Lang = 'de' | 'en';

interface Station {
  /** Zeitraum, schon formatiert (Gedankenstrich bei Spannen). */
  period: Record<Lang, string>;
  title: Record<Lang, string>;
  place: string;
  details?: Record<Lang, string>;
}

/** Quelle: .scratch/portfolio/content-brief.md, Abschnitt Person. Nur belegte Fakten. */
export const links = {
  github: 'https://github.com/jfuerlinger',
  linkedin: 'https://www.linkedin.com/in/josef-f%C3%BCrlinger-417ba025',
} as const;

export const profile = {
  de: {
    title: 'Josef Fürlinger – Softwareentwickler und Lehrer',
    description:
      'Josef Fürlinger, Oberösterreich: Lead Developer & Solution Architect bei smartpoint und Professor an der HTL Leonding. Profil, Stationen und Projekte.',
    summaryHeading: 'Profil',
    summary: [
      'Ich bin Josef „Joe“ Fürlinger aus Oberösterreich. Ich arbeite als Lead Developer & Solution Architect bei smartpoint in Linz, einer IT-Beratung im Microsoft-Umfeld, und unterrichte als Professor Informatik und Programmieren an der HTL Leonding.',
      'Meine Themen sind C# und .NET (ASP.NET Core, Entity Framework, Aspire), TypeScript (Vue, React, Angular), Docker und Homelab sowie Azure. Dazu kommen kleinere Arbeiten in Rust und Swift.',
    ],
    stationsHeading: 'Stationen',
    educationHeading: 'Ausbildung',
    linksHeading: 'Links',
    linkLabels: { github: 'Josef Fürlinger auf GitHub', linkedin: 'Josef Fürlinger auf LinkedIn' },
    projectsHeading: 'Projekte',
    projectsPlaceholder: 'Platzhalter, Inhalt folgt.',
  },
  en: {
    title: 'Josef Fürlinger – Software developer and teacher',
    description:
      'Josef Fürlinger, Upper Austria: Lead Developer & Solution Architect at smartpoint and professor at HTL Leonding. Profile, career and projects.',
    summaryHeading: 'Profile',
    summary: [
      'I am Josef “Joe” Fürlinger from Upper Austria. I work as Lead Developer & Solution Architect at smartpoint in Linz, an IT consultancy in the Microsoft ecosystem, and teach computer science and programming as a professor at HTL Leonding.',
      'My topics are C# and .NET (ASP.NET Core, Entity Framework, Aspire), TypeScript (Vue, React, Angular), Docker and homelab, and Azure. In addition, smaller work in Rust and Swift.',
    ],
    stationsHeading: 'Career',
    educationHeading: 'Education',
    linksHeading: 'Links',
    linkLabels: { github: 'Josef Fürlinger on GitHub', linkedin: 'Josef Fürlinger on LinkedIn' },
    projectsHeading: 'Projects',
    projectsPlaceholder: 'Placeholder, content to follow.',
  },
} as const;

export const stations: Station[] = [
  {
    period: { de: 'seit 2009', en: 'since 2009' },
    title: { de: 'smartpoint dataformers GmbH', en: 'smartpoint dataformers GmbH' },
    place: 'Linz',
    details: {
      de: 'Software Engineer ab 2009, CRM Team Leader und Senior Consultant ab 2012, Lead Developer & Solution Architect seit Oktober 2017.',
      en: 'Software Engineer from 2009, CRM Team Leader and Senior Consultant from 2012, Lead Developer & Solution Architect since October 2017.',
    },
  },
  {
    period: { de: 'seit September 2017', en: 'since September 2017' },
    title: { de: 'Professor, HTL Leonding', en: 'Professor, HTL Leonding' },
    place: 'Leonding',
    details: { de: 'Informatik und Programmieren.', en: 'Computer science and programming.' },
  },
  {
    period: { de: '2004–2009', en: '2004–2009' },
    title: { de: 'Software Engineer, voestalpine group-IT', en: 'Software Engineer, voestalpine group-IT' },
    place: 'Linz',
  },
];

export const education: Station[] = [
  {
    period: { de: '2004–2009', en: '2004–2009' },
    title: {
      de: 'FH Hagenberg, Software Engineering (MSc, mit ausgezeichnetem Erfolg)',
      en: 'FH Hagenberg, Software Engineering (MSc, with distinction)',
    },
    place: 'Hagenberg',
    details: {
      de: 'Auslandsstudium am Blekinge Institute of Technology, Schweden (2008).',
      en: 'Study abroad at Blekinge Institute of Technology, Sweden (2008).',
    },
  },
  {
    period: { de: '1998–2003', en: '1998–2003' },
    title: { de: 'HTL Leonding, Matura in EDV und Organisation', en: 'HTL Leonding, Matura in IT and organisation' },
    place: 'Leonding',
  },
];
