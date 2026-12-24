export interface NavLink {
  label: string;
  href: string;
  id: string;
}

export const SITE = {
  name: 'Sumit',
  fullName: 'Sumit Sengar',
  handle: 'nbsumit',
  domain: 'nbsumit.com',
  url: 'https://nbsumit.com/',
  title: 'Sumit | Independent Founder & Builder',
  description:
    'Sumit is an independent founder and builder. He makes useful products: Orbis, Orbis3D, Orbis Studio, Bittyfy, ApplyReady, Ekpanna, GATE CS Mastery, GATE DA Mastery and GATE Civil Mastery.',
  email: 'hello@nbsumit.com',
  role: 'Independent Founder & Builder',
  nav: [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'projects', label: 'Projects', href: '#projects' },
    { id: 'philosophy', label: 'Philosophy', href: '#philosophy' },
    { id: 'vision', label: 'Vision', href: '#vision' },
    { id: 'connect', label: 'Connect', href: '#connect' },
  ] as NavLink[],
};
