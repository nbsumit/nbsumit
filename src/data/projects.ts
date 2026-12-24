/**
 * Public work shown on nbsumit.com.
 * To add a project later, append an item to PROJECTS and, if it needs a new
 * group, add that group to GROUPS. Say what is free and what is sold.
 * Keep every number something a visitor can see on the live site.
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

export interface Highlight {
  value: string;
  label: string;
}

export interface Project {
  id: string;
  name: string;
  group: GroupId;
  /** Share of the row the card takes in the gallery. */
  size: 'wide' | 'half' | 'third';
  /** The product's own colour, for its light on the card and the orbit map. */
  accent: string;
  domain: string;
  badge: string;
  url: string;
  summary: string;
  body: string;
  /** Three facts, each visible on the live site. */
  highlights: Highlight[];
  action: string;
  links?: ProjectLink[];
  /** Also stored as name-960.webp and name-2400.webp for srcset. */
  image: ProjectImage;
  /** A close crop for the smaller cards, where a whole window is unreadable. */
  thumb?: { src: string; alt: string };
}

export const GROUPS: { id: GroupId; title: string; shortLabel: string; intro?: string }[] = [
  {
    id: 'software',
    title: 'Independent software',
    shortLabel: 'Software',
    intro:
      'Orbis, Orbis3D and Orbis Studio belong to the same family, and they are separate tools that exchange .orbx projects. Orbis is for maps and spatial analysis. Orbis3D is for terrain. Orbis Studio is for thematic cartography and print maps.',
  },
  {
    id: 'venture',
    title: 'Products and ventures',
    shortLabel: 'Products',
    intro: 'Practical web tools for small businesses and everyday job applications, built to stay fast and direct.',
  },
  {
    id: 'education',
    title: 'Education',
    shortLabel: 'Education',
    intro:
      'Free study sites with notes, past questions and timed mock tests, and affordable revision sheets, for Indian exams from SSC and Railways to GATE.',
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'orbis',
    name: 'Orbis',
    group: 'software',
    size: 'wide',
    accent: '#5ec4b0',
    domain: 'orbis.nbsumit.com',
    badge: 'v1.0.1 · Free',
    url: 'https://orbis.nbsumit.com/',
    summary: 'A desktop-style GIS that runs in the browser, for maps, attribute tables and spatial analysis.',
    body: 'Open shapefiles, GeoPackage, CSV and GeoTIFF files and work as in a desktop GIS, with layers, attribute tables, styling, a raster calculator, reusable workflows and print layouts. Files are read and processed on your computer, with no account, and projects exchange cleanly with Orbis3D and Orbis Studio through .orbx packages. Orbis Agent runs an analysis step by step on the map, with a demo that needs no key. With your own AI key, it sends the model a layer summary and tool results.',
    highlights: [
      { value: '158', label: 'processing tools' },
      { value: '11', label: 'workspaces, one project' },
      { value: '53', label: 'step-by-step tutorials' },
    ],
    action: 'Open Orbis',
    links: [{ label: 'Tutorials', href: 'https://orbis.nbsumit.com/tutorial/' }],
    image: {
      src: '/work/orbis.webp',
      width: 1440,
      height: 900,
      alt: 'The Orbis workspace in dark mode, with a map of a sample district showing wards inside and outside a 20-minute hospital service area, a layers panel, and Orbis Agent results showing 82.3% of people served.',
      tone: 'dark',
    },
  },
  {
    id: 'orbis3d',
    name: 'Orbis3D',
    group: 'software',
    size: 'wide',
    accent: '#d9a86c',
    domain: 'orbis3d.nbsumit.com',
    badge: 'v1.0.1 · Free',
    url: 'https://orbis3d.nbsumit.com/',
    summary: 'Turns elevation data into interactive 3D terrain you can measure, analyse and simulate in the browser.',
    body: 'Open an elevation model and turn it into 3D terrain you can light, colour and measure. Orbis3D computes slope, aspect, hillshade, contours and elevation profiles, traces streams and watersheds, and runs runoff, flood and landslide models. It reads GeoTIFF, COG, ESRI ASCII Grid, SRTM, NetCDF and GRIB, and exchanges .orbx projects with Orbis and Orbis Studio. After the first visit it also works offline.',
    highlights: [
      { value: '20', label: 'terrain analysis models' },
      { value: '0.001°', label: 'slope match with GDAL' },
      { value: '44', label: 'step-by-step tutorials' },
    ],
    action: 'Open Orbis3D',
    links: [{ label: 'Tutorials', href: 'https://orbis3d.nbsumit.com/tutorial/' }],
    image: {
      src: '/work/orbis3d.webp',
      width: 1440,
      height: 900,
      alt: 'The Orbis3D workspace in dark mode, with 3D terrain of the Nanda Devi massif coloured by elevation, computed streams drawn in blue, and an elevation profile chart below.',
      tone: 'dark',
    },
  },
  {
    id: 'orbis-studio',
    name: 'Orbis Studio',
    group: 'software',
    size: 'wide',
    accent: '#76b9f0',
    domain: 'maps.nbsumit.com',
    badge: 'v0.2 · Free',
    url: 'https://maps.nbsumit.com/',
    summary: 'A dedicated cartography and map design studio in the browser, for thematic maps, relief shading and print layouts.',
    body: 'Open GeoJSON, TopoJSON, Shapefile, CSV, GeoParquet or elevation files, or start with built-in local CC0 samples, and style across 27 thematic map types and 43 projections. CartoLint checks projection choice, colour-vision safety and contrast with 19 automated rules before you export high-DPI PNG, layered SVG or vector PDF. Projects move cleanly between Orbis, Orbis3D and Orbis Studio through .orbx packages, and files never leave your browser.',
    highlights: [
      { value: '27', label: 'thematic map types' },
      { value: '43', label: 'map projections' },
      { value: '20', label: 'technical tutorials' },
    ],
    action: 'Open Orbis Studio',
    links: [{ label: 'Tutorials', href: 'https://maps.nbsumit.com/tutorial/' }],
    image: {
      src: '/work/orbis-studio.webp',
      width: 1440,
      height: 900,
      alt: 'The Orbis Studio workspace in dark mode, showing a Global Clean Energy and Metro Scale proportional symbol map on an Equal Earth world projection with a Viridis colour ramp, Flannery scaling controls on the right, and CartoLint OK in the status bar.',
      tone: 'dark',
    },
  },
  {
    id: 'bittyfy',
    name: 'Bittyfy',
    group: 'venture',
    size: 'half',
    accent: '#f3f1ea',
    domain: 'bittyfy.com',
    badge: 'Free + Prepaid',
    url: 'https://bittyfy.com',
    summary: 'A page, links and print-ready QR codes for small businesses, at one simple address.',
    body: 'A page, a link and a QR code at an address you choose, such as bittyfy.com/yourname. Build a menu, price list, visiting card, resume or business profile from a page template, then design cards, posters and stickers in Studio. Point a link somewhere new at any time and the printed code keeps working. Free pages and links never stop working, and scans are counted without tracking visitors.',
    highlights: [
      { value: '29', label: 'free print templates' },
      { value: '5', label: 'page templates' },
      { value: 'Never', label: 'auto-renews' },
    ],
    action: 'Open Bittyfy',
    links: [
      { label: 'Print studio', href: 'https://bittyfy.com/features/studio' },
    ],
    image: {
      src: '/work/bittyfy.webp',
      width: 1440,
      height: 900,
      alt: 'The Bittyfy Studio page in dark theme, with the headline Print it once. Change where it goes any time, a green and cream café table card with a QR code, and the top of a row of print templates.',
      tone: 'dark',
    },
    thumb: {
      src: '/work/bittyfy-close.webp',
      alt: 'A green and cream café table card with a QR code to scan for the menu, made in Bittyfy Studio.',
    },
  },
  {
    id: 'applyready',
    name: 'ApplyReady',
    group: 'venture',
    size: 'half',
    accent: '#a5a2ff',
    domain: 'applyready.in',
    badge: 'Free · Open Source',
    url: 'https://applyready.in',
    summary: 'Free, open-source tools for resumes, photos, signatures and PDFs, run entirely in the browser.',
    body: 'A resume builder with 15 single-column templates, plus image tools that bring a photo or signature to the exact pixel size and KB limit a form asks for. Merge, split, reorder and compress PDFs, process photos in batches, or keep each applicant\'s files apart in temporary workspaces. Everything runs in the browser, with no uploads, no account and no ads.',
    highlights: [
      { value: '15', label: 'resume templates' },
      { value: '10', label: 'PDF tools' },
      { value: '8', label: 'image tools' },
    ],
    action: 'Open ApplyReady',
    links: [
      { label: 'Resume builder', href: 'https://applyready.in/resume.html' },
      { label: 'Source code', href: 'https://github.com/nbsumit/applyready' },
    ],
    image: {
      src: '/work/applyready.webp',
      width: 1440,
      height: 900,
      alt: 'The ApplyReady resume builder in dark theme, with a list of resume templates on the left and a live preview of a sample resume in the Classic Professional template on the right.',
      tone: 'dark',
    },
    thumb: {
      src: '/work/applyready-close.webp',
      alt: 'A sample resume in the Classic Professional template, in the ApplyReady live preview.',
    },
  },
  {
    id: 'ekpanna',
    name: 'Ekpanna',
    group: 'education',
    size: 'wide',
    accent: '#ffb547',
    domain: 'ekpanna.com',
    badge: '44 Exams · Hindi + English',
    url: 'https://ekpanna.com',
    summary: 'One-page revision sheets, free notes and offline mock tests for 44 Indian exams, in Hindi and English.',
    body: 'Ekpanna puts each exam topic on one A4 page. The free study site covers 44 exam editions, from SSC, Railways and state police to school boards, NEET, JEE, UPSC and GATE. Its CBT mock tests keep working offline once open, it needs no login, and it shows no ads. All 44 also have paid revision sheet PDFs from ₹99 per subject, in Hindi and English (English only for GATE).',
    highlights: [
      { value: '44', label: 'exam editions live' },
      { value: '2,613', label: 'free topic notes' },
      { value: '527', label: 'free CBT mock tests' },
    ],
    action: 'Open Ekpanna',
    links: [
      { label: 'Free notes & mocks', href: 'https://static.ekpanna.com/' },
      { label: 'Revision sheet store', href: 'https://ekpanna.com/store/' },
    ],
    image: {
      src: '/work/ekpanna.webp',
      width: 1440,
      height: 900,
      alt: 'The Ekpanna free study home page in English, with the headline One page, one topic, a list showing 44 live editions, 2613 free notes and 527 CBT mocks, and a sample A4 revision sheet on geometry and mensuration.',
      tone: 'light',
    },
  },
  {
    id: 'gate-cs-mastery',
    name: 'GATE CS Mastery',
    group: 'education',
    size: 'third',
    accent: '#8fd3a0',
    domain: 'gatecsmastery.com',
    badge: 'Free Labs + Mocks',
    url: 'https://gatecsmastery.com',
    summary: 'Free interactive labs, notes and mock tests for GATE Computer Science, with revision PDFs sold separately.',
    body: 'The free study site needs no account. Its interactive labs run a real simulation step by step, beside 226 short notes, previous year questions from 2011 to 2026 with worked solutions, and timed mock tests. The store sells cheat sheets and formula sheets for all 12 subjects, practice sheets and a 30-day workbook, with sample pages to view before buying.',
    highlights: [
      { value: '86', label: 'interactive labs' },
      { value: '1,690', label: 'solved questions' },
      { value: '323', label: 'timed mocks' },
    ],
    action: 'Open GATE CS Mastery',
    links: [
      { label: 'Free study material', href: 'https://static.gatecsmastery.com/' },
      { label: 'Learning lab', href: 'https://static.gatecsmastery.com/learn/' },
    ],
    image: {
      src: '/work/gate-cs-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The CPU scheduling lab on GATE CS Mastery in dark mode, with four processes in a table and a coloured Gantt chart of when each one runs, beside a list of ten lesson stages.',
      tone: 'dark',
    },
    thumb: {
      src: '/work/gate-cs-mastery-close.webp',
      alt: 'A coloured Gantt chart from the CPU scheduling lab, showing when each of four processes runs and when it finishes.',
    },
  },
  {
    id: 'gate-da-mastery',
    name: 'GATE DA Mastery',
    group: 'education',
    size: 'third',
    accent: '#5fc9b4',
    domain: 'da.gatecsmastery.com',
    badge: 'Free Notes + Mocks',
    url: 'https://da.gatecsmastery.com/',
    summary: 'Free short notes and 284 timed mock tests for GATE Data Science and Artificial Intelligence.',
    body: 'All study material on the site is free and needs no account: concise short notes, and timed mock tests with GATE marking and a worked solution for every question. The tests include the 3 official papers from 2024 to 2026 and 25 full-length mocks. Cheat sheet packs and practice books for all 8 subjects are sold separately on gatecsmastery.com.',
    highlights: [
      { value: '284', label: 'timed mocks' },
      { value: '67', label: 'short notes' },
      { value: '8', label: 'subjects' },
    ],
    action: 'Open GATE DA',
    links: [
      { label: 'DA cheat sheets', href: 'https://gatecsmastery.com/da/' },
    ],
    image: {
      src: '/work/gate-da-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The GATE DA mock tests page in dark mode, stating 284 timed tests, with five cards for full-length, previous year, topic-wise, subject-wise and multi-subject tests.',
      tone: 'dark',
    },
    thumb: {
      src: '/work/gate-da-mastery-close.webp',
      alt: 'Three kinds of GATE DA mock test: 25 full-length tests, 3 previous year papers and 188 topic-wise tests.',
    },
  },
  {
    id: 'gate-ce-mastery',
    name: 'GATE Civil Mastery',
    group: 'education',
    size: 'third',
    accent: '#c5d86d',
    domain: 'gatecemastery.com',
    badge: 'Free Practice + Sheets',
    url: 'https://gatecemastery.com',
    summary: 'Free timed tests, notes and past papers for GATE Civil Engineering, with revision sheets sold separately.',
    body: 'The free practice site needs no account. It has 178 short notes, previous year questions with solutions and timed GATE mock tests, plus 80 UPSC ESE and 40 SSC JE practice papers. The store sells 14 cheat sheet packs, 13 formula sheets and 12 practice books built from past ESE and state AE questions, each with sample pages.',
    highlights: [
      { value: '691', label: 'timed mocks' },
      { value: '1,820', label: 'solved questions' },
      { value: '28', label: 'past papers' },
    ],
    action: 'Open GATE Civil Mastery',
    links: [
      { label: 'Free practice & PYQs', href: 'https://static.gatecemastery.com/' },
      { label: 'Practice books', href: 'https://gatecemastery.com/practice-books' },
    ],
    image: {
      src: '/work/gate-ce-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'A free short note on GATE Civil Mastery in dark mode, with a diagram of the moment-area theorems: the elastic curve of a beam above its M/EI diagram, beside a list of the sections of the page.',
      tone: 'dark',
    },
    thumb: {
      src: '/work/gate-ce-mastery-close.webp',
      alt: 'A diagram of the moment-area theorems: the elastic curve of a beam above its M/EI diagram.',
    },
  },
];
