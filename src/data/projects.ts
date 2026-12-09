/**
 * Public work shown on nbsumit.com.
 * To add a project later, append an item to PROJECTS and, if it needs a new
 * group, add that group to GROUPS. Copy and status should match the live site.
 */

export type GroupId = 'software' | 'venture' | 'education';

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  tone?: 'dark' | 'light';
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  id: string;
  name: string;
  group: GroupId;
  domain: string;
  badge: string;
  url: string;
  summary: string;
  body: string;
  /** What is true today, including anything that is only a direction. */
  status: string;
  action: string;
  links?: ProjectLink[];
  image: ProjectImage;
}

export const GROUPS: { id: GroupId; index: string; title: string; shortLabel: string; intro?: string }[] = [
  {
    id: 'software',
    index: '01',
    title: 'Independent software',
    shortLabel: 'Software',
    intro:
      'Orbis and Orbis3D belong to the same family, and they are separate tools. Orbis is for maps and spatial analysis. Orbis3D is for terrain.',
  },
  {
    id: 'venture',
    index: '02',
    title: 'Products and ventures',
    shortLabel: 'Products',
    intro: 'Practical web tools for small businesses and everyday job applications, built to stay fast and direct.',
  },
  {
    id: 'education',
    index: '03',
    title: 'Education',
    shortLabel: 'Education',
    intro:
      'Open study portals, timed exam-authentic mock tests, and concise one-page revision sheets across Indian competitive exams and GATE.',
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'orbis',
    name: 'Orbis',
    group: 'software',
    domain: 'orbis.nbsumit.com',
    badge: 'v1.0 · Free',
    url: 'https://orbis.nbsumit.com/',
    summary: 'A local-first GIS application in the browser, for geospatial data.',
    body: 'Orbis 1.0.0 opens vector and raster data and follows the habits of a desktop GIS: layers, attribute tables, styling and classification, a processing toolbox with 158 tools, a raster calculator, a workflow canvas, Data Doctor, a tutorial centre, and print-ready maps. Files are read and processed on your own computer with no account.',
    status: 'Version 1.0.0. Free to use.',
    action: 'Open Orbis',
    image: {
      src: '/work/orbis.webp',
      width: 1440,
      height: 900,
      alt: 'The Orbis workspace in dark mode, with a classified ward map, an attribute table and a processing tool.',
      tone: 'dark',
    },
  },
  {
    id: 'orbis3d',
    name: 'Orbis3D',
    group: 'software',
    domain: 'orbis3d.nbsumit.com',
    badge: 'v1.0 · Open Source',
    url: 'https://orbis3d.nbsumit.com/',
    summary: '3D terrain analysis in the browser, in its own workspace.',
    body: 'Orbis3D 1.0.0 sits beside Orbis. Open an elevation model and turn it into terrain you can light, colour and measure. It computes slope, aspect, hillshade, contours and profiles, tracks runoff and flood simulation, reads GeoTIFF, COG, ESRI ASCII Grid and SRTM, and exports 3D models or .orbx packages that reopen in Orbis.',
    status: 'Version 1.0.0. Free and open source.',
    action: 'Open Orbis3D',
    image: {
      src: '/work/orbis3d.webp',
      width: 1440,
      height: 900,
      alt: 'Orbis3D 1.0.0 showing a 3D terrain model of the Nanda Devi SRTM elevation data.',
      tone: 'dark',
    },
  },
  {
    id: 'bittyfy',
    name: 'Bittyfy',
    group: 'venture',
    domain: 'bittyfy.com',
    badge: 'Free + Prepaid',
    url: 'https://bittyfy.com',
    summary: 'A digital presence and QR platform for small businesses.',
    body: 'A page, a link and a QR code at an address you choose, such as bittyfy.com/yourname. Use it as a menu, a business profile or a list of links. Print the code once and change where it points any time while the printed card keeps working.',
    status: 'Free pages never stop working and nothing auto-renews. Prepaid plans add custom styling and scan counts.',
    action: 'Open Bittyfy',
    image: {
      src: '/work/bittyfy.webp',
      width: 1440,
      height: 900,
      alt: 'The Bittyfy homepage, with a named link and a QR code ready to print.',
      tone: 'dark',
    },
  },
  {
    id: 'applyready',
    name: 'ApplyReady',
    group: 'venture',
    domain: 'applyready.in',
    badge: 'Free · Open Source',
    url: 'https://applyready.in',
    summary: 'Free browser tools for resumes and job-application documents.',
    body: 'A clean resume builder paired with utilities that prepare photos, signatures and PDFs to the exact pixel dimensions and KB limits a portal asks for, plus merge, split and compress tools. Everything runs locally in the browser with no uploads, no account and no ads.',
    status: 'Free and open source forever.',
    action: 'Open ApplyReady',
    image: {
      src: '/work/applyready.webp',
      width: 1440,
      height: 900,
      alt: 'The ApplyReady homepage, with the resume builder and image and PDF tools.',
      tone: 'dark',
    },
  },
  {
    id: 'ekpanna',
    name: 'Ekpanna',
    group: 'education',
    domain: 'ekpanna.com',
    badge: '6 Exams · Hindi + English',
    url: 'https://ekpanna.com',
    summary: 'One-page revision sheets and free offline exam prep for Indian competitive exams.',
    body: 'Ekpanna pairs a free, zero-ad study portal with affordable one-page A4 revision sheet packs. Live across SSC CGL, SSC CHSL, SSC MTS, SSC GD 2027, RRB NTPC and RRB Group D, the free site needs no login and offers bilingual Hindi and English topic notes, previous-year-pattern questions, and 84 offline CBT mock tests built around real exam interfaces. Paid packs start at ₹99 and include both Hindi and English PDFs.',
    status: '6 national exams live in Hindi and English (SSC CGL, CHSL, MTS, GD, RRB NTPC and Group D) with 84 free CBT mocks.',
    action: 'Open Ekpanna',
    links: [
      {
        label: 'Free notes & mocks',
        href: 'https://static.ekpanna.com/',
      },
    ],
    image: {
      src: '/work/ekpanna.webp',
      width: 1440,
      height: 900,
      alt: 'The Ekpanna homepage in English mode covering 6 SSC and RRB exams with free offline study and one-page A4 revision packs.',
      tone: 'light',
    },
  },
  {
    id: 'gate-cs-mastery',
    name: 'GATE CS Mastery',
    group: 'education',
    domain: 'gatecsmastery.com',
    badge: 'Free Study + Sheets',
    url: 'https://gatecsmastery.com',
    summary: 'Comprehensive study material and cheat sheets for GATE Computer Science.',
    body: 'Subject-wise cheat sheets and formula sheets cover the syllabus with full page previews before you buy. The companion study site is free and needs no account: 226 short notes, 1,690 previous year questions from 2011 to 2026 with worked solutions, and 210 timed mock tests including past papers.',
    status: 'Notes, past questions and 210 mock tests are free. Cheat sheets and formula sheets are sold.',
    action: 'Open GATE CS Mastery',
    links: [
      {
        label: 'Free study material',
        href: 'https://static.gatecsmastery.com/',
      },
    ],
    image: {
      src: '/work/gate-cs-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The free GATE CS study site, with short notes, previous year questions and mock tests.',
      tone: 'dark',
    },
  },
  {
    id: 'gate-da-mastery',
    name: 'GATE DA Mastery',
    group: 'education',
    domain: 'da.gatecsmastery.com',
    badge: '100% Free · 75 Mocks',
    url: 'https://da.gatecsmastery.com/',
    summary: 'Free short notes and timed mock tests for GATE Data Science and AI.',
    body: 'Built for GATE Data Science and Artificial Intelligence with no login and no paywall: 8 official syllabus subjects, 67 concise short notes with formulas and common exam traps, 3 official GATE DA past papers (2024 to 2026), and 75 timed mock tests with authentic GATE marking. Scores stay privately in your browser.',
    status: '67 short notes and 75 timed mock tests are free and live. Dedicated DA cheat sheets planned.',
    action: 'Open GATE DA',
    links: [
      {
        label: 'GATE CS site',
        href: 'https://gatecsmastery.com/',
      },
    ],
    image: {
      src: '/work/gate-da-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The free GATE DA study portal in dark mode, featuring 8 subjects, 67 short notes and 75 timed mock tests.',
      tone: 'dark',
    },
  },
  {
    id: 'gate-ce-mastery',
    name: 'GATE Civil Mastery',
    group: 'education',
    domain: 'gatecemastery.com',
    badge: 'Free Practice + Sheets',
    url: 'https://gatecemastery.com',
    summary: 'Syllabus-aligned cheat sheets and free practice for GATE Civil Engineering.',
    body: 'Organised by the official GATE CE 2027 syllabus across 14 subject cheat sheet packs, 13 formula sheets and workbooks with page previews before buying. The free companion practice site is live with no account: 178 short notes, 1,820 previous year questions, 28 past papers and 291 timed mock tests.',
    status: 'Cheat sheets, formula sheets, 178 free short notes, 1,820 PYQs and 291 mock tests are live.',
    action: 'Open GATE Civil Mastery',
    links: [
      {
        label: 'Free practice & PYQs',
        href: 'https://static.gatecemastery.com/',
      },
    ],
    image: {
      src: '/work/gate-ce-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The GATE Civil Mastery homepage, with cheat sheet packs organised by subject.',
      tone: 'dark',
    },
  },
];
