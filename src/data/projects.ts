/**
 * Public work shown on nbsumit.com.
 * To add a project later, append an item to PROJECTS and, if it needs a new
 * group, add that group to GROUPS. Copy and status should match the live site.
 */

export type GroupId = 'software' | 'venture' | 'education' | 'movement';

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  id: string;
  name: string;
  group: GroupId;
  url: string;
  summary: string;
  body: string;
  /** What is true today, including anything that is only a direction. */
  status: string;
  action: string;
  links?: ProjectLink[];
  image?: ProjectImage;
}

export const GROUPS: { id: GroupId; title: string; intro?: string }[] = [
  {
    id: 'software',
    title: 'Independent software',
    intro:
      'Orbis, Orbis3D and OrbisML belong to the same family, and they are separate tools. Orbis is for maps and spatial analysis. Orbis3D is for terrain. OrbisML is for land-cover maps from satellite imagery.',
  },
  {
    id: 'venture',
    title: 'Products and ventures',
  },
  {
    id: 'education',
    title: 'Education',
  },
  {
    id: 'movement',
    title: 'Movement',
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'orbis',
    name: 'Orbis',
    group: 'software',
    url: 'https://orbis.nbsumit.com/',
    summary: 'A GIS application in the browser, for geospatial data.',
    body: 'Orbis 1.0.0 is a local-first web GIS. It opens vector and raster data and follows the habits of a desktop GIS: layers, attribute tables, styling and classification, a processing toolbox with 158 tools, a raster calculator, a workflow canvas, Data Doctor, a tutorial centre, and maps prepared for print. Files are read and processed on your own computer. There is no account.',
    status: 'Version 1.0.0. Free to use.',
    action: 'Open Orbis',
    image: {
      src: '/work/orbis.webp',
      width: 1440,
      height: 900,
      alt: 'The Orbis Workflow Builder, with a terrain-derivatives workflow on the canvas.',
    },
  },
  {
    id: 'orbis3d',
    name: 'Orbis3D',
    group: 'software',
    url: 'https://orbis3d.nbsumit.com/',
    summary: '3D terrain in the browser, in its own workspace.',
    body: 'Orbis3D 1.0.0 sits beside Orbis. It is not a mode inside it. Open an elevation model and turn it into terrain you can light, colour and measure. The workspace computes slope, aspect, hillshade, contours and profiles, follows how water moves across a surface, and includes runoff tools and a flood simulation. It reads GeoTIFF, Cloud Optimized GeoTIFF, ESRI ASCII Grid and SRTM, and it can export a 3D model or an .orbx exchange package that reopens in Orbis. Processing stays on your computer.',
    status: 'Version 1.0.0. Free and open source.',
    action: 'Open Orbis3D',
    image: {
      src: '/work/orbis3d.webp',
      width: 1440,
      height: 900,
      alt: 'Orbis3D 1.0.0 showing a 3D terrain model of the Nanda Devi SRTM elevation data.',
    },
  },
  {
    id: 'orbisml',
    name: 'OrbisML',
    group: 'software',
    url: 'https://orbisml.nbsumit.com/',
    summary: 'Land cover maps from satellite imagery, in the browser.',
    body: 'OrbisML is a local-first GeoAI studio. Drop a Sentinel-2 or Landsat raster, or open the demo scene, and classify every pixel into a land-cover map. Three Orbis-LULC model tiers, Lite, Standard and Pro, run on your device. You can compare the map with the imagery in a split swipe, inspect confidence, and export a georeferenced GeoTIFF, a figure or a table. Nothing is uploaded.',
    status: 'Version 0.1.0. Free to use.',
    action: 'Open OrbisML',
    image: {
      src: '/work/orbisml.webp',
      width: 1440,
      height: 900,
      alt: 'OrbisML classifying a demo satellite scene, with a split swipe between imagery and the land-cover map.',
    },
  },
  {
    id: 'bittyfy',
    name: 'Bittyfy',
    group: 'venture',
    url: 'https://bittyfy.com',
    summary: 'A digital presence and QR platform for small businesses.',
    body: 'A page, a link and a QR code at an address you choose, such as bittyfy.com/yourname. The page can be a menu, a profile or a list of links. Print the code once. Change where it goes any time. The paper still works.',
    status:
      'Your free page and links never stop working. Nothing auto-renews. Prepaid plans for one or three years add a custom look, scan counts and no Bittyfy mark.',
    action: 'Open Bittyfy',
    image: {
      src: '/work/bittyfy.webp',
      width: 1440,
      height: 900,
      alt: 'The Bittyfy homepage, with a named link and a QR code ready to print.',
    },
  },
  {
    id: 'applyready',
    name: 'ApplyReady',
    group: 'venture',
    url: 'https://applyready.in',
    summary: 'Free tools for a resume and the documents a job application asks for.',
    body: 'ApplyReady is a resume builder, and it also prepares photos, signatures and PDFs to the size a form requires: exact pixel size and a KB limit, plus tools to merge, split and compress files. It runs in the browser. Files are not uploaded. There is no account, no advertising and no paid tier.',
    status: 'Free and open source.',
    action: 'Open ApplyReady',
    image: {
      src: '/work/applyready.webp',
      width: 1440,
      height: 900,
      alt: 'The ApplyReady homepage, with the resume builder and image and PDF tools.',
    },
  },
  {
    id: 'gate-cs-mastery',
    name: 'GATE CS Mastery',
    group: 'education',
    url: 'https://gatecsmastery.com',
    summary: 'Study material for the GATE Computer Science exam, with a substantial share of it free.',
    body: 'GATE CS Mastery is an educational project for GATE Computer Science. Cheat sheets and formula sheets cover the subjects, and you can preview pages before buying them. The study site beside them is free and needs no account: 226 short notes, 1,690 previous year questions from 2011 to 2026 with answers and solutions, and 210 timed mock tests, including past papers. Free timed mock tests for GATE DA are also available. Short notes and a study hub for GATE DA are coming soon.',
    status:
      'Notes, past questions and mock tests are free. Cheat sheets and formula sheets are sold. GATE DA notes are coming soon.',
    action: 'Open GATE CS Mastery',
    links: [
      {
        label: 'Free study material',
        href: 'https://static.gatecsmastery.com/',
      },
      {
        label: 'Free GATE DA mock tests',
        href: 'https://da.gatecsmastery.com/',
      },
    ],
    image: {
      src: '/work/gate-cs-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The free GATE CS study site, with short notes, previous year questions and mock tests.',
    },
  },
  {
    id: 'gate-ce-mastery',
    name: 'GATE Civil Mastery',
    group: 'education',
    url: 'https://gatecemastery.com',
    summary: 'Study material for the GATE Civil Engineering exam.',
    body: 'GATE Civil Mastery is organised by the official GATE CE 2027 syllabus: cheat sheets, formula sheets and workbooks, topic by topic. You can preview pages before buying them. A free practice site for previous year questions, papers and mock tests is coming soon. It will run in the browser and will not need an account.',
    status: 'Cheat sheets and formula sheets are available. Free previous year questions and mock tests are coming soon.',
    action: 'Open GATE Civil Mastery',
    links: [
      {
        label: 'Free practice (coming soon)',
        href: 'https://static.gatecemastery.com/',
      },
    ],
    image: {
      src: '/work/gate-ce-mastery.webp',
      width: 1440,
      height: 900,
      alt: 'The GATE Civil Mastery homepage, with cheat sheet packs organised by subject.',
    },
  },
  {
    id: 'hymhe',
    name: 'HYMHE',
    group: 'movement',
    url: 'https://hymhe.org/',
    summary: 'A youth-led global digital movement for healthy minds and a healthier earth.',
    body: 'HYMHE, Healthy Young Mind for Healthy Earth, promotes mental well-being, sustainability, youth leadership and positive social impact. It is a digital movement and a connected community: campaigns, resources and a place for young people to take part.',
    status: 'Open to people who want to join.',
    action: 'Open HYMHE',
    image: {
      src: '/work/hymhe.webp',
      width: 1440,
      height: 900,
      alt: 'The HYMHE homepage, Healthy Young Mind for Healthy Earth.',
    },
  },
];
