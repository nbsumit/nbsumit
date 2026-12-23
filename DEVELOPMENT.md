# nbsumit.com

Personal site for Sumit. Vite, React and TypeScript, deployed to GitHub Pages from `main`.

## Commands

```bash
npm install
npm run dev
npm run build
npm test
```

`npm run build` typechecks and bundles into `dist/`. GitHub Actions publishes that artifact to GitHub Pages. `public/CNAME` keeps the custom domain `nbsumit.com`.

## Where things live

- `src/space/engine.ts` draws the sky behind the whole page: the starfield, the deep field and the pointer's stardust. It pans with the scroll and steps its own quality down on slow devices.
- `src/App.tsx` is the opening (the count, the NB mark drawing itself, the moon on the ring) and passes pointer and scroll to the sky.
- `src/index.css` is the sky's and the opening's styling. Leave its timing and geometry alone unless you are changing the animation on purpose.
- `src/site.css` and `src/components/` are the page that follows the opening.
- `src/motion/` is everything that moves below the opening: one shared frame loop, the arrival on scroll, scroll-driven progress and the card tilt.
- `src/components/Orrery.tsx` is the orbit map of the projects. `src/components/Ascent.tsx` is the launch path.
- `src/data/projects.ts` is the list of public work. Add a project there, give it a starting angle in `Orrery.tsx`, and save its screenshot in `public/work/` at three widths: `name-960.webp`, `name.webp` (1440) and `name-2400.webp`, all 16:10.
- `src/config/socials.ts` is the profiles that were checked and are linked.
- `src/config/site.ts` is the name, title, navigation and email.

Reduced motion skips the opening sequence and shows the page. A link to a section (`/#philosophy`) does the same, so the link lands on that section.
