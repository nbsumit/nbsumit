import { useCallback, useEffect, useRef, useState, type CSSProperties, type SVGProps } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, Maximize2, X } from 'lucide-react';
import { SITE } from '../config/site';
import { SOCIALS, type SocialLink } from '../config/socials';
import { GROUPS, PROJECTS, type GroupId, type Project } from '../data/projects';
import { useCardTilt, useReveal, useScrollProgress } from '../motion/hooks';
import { clamp01 } from '../motion/ticker';
import { Ascent } from './Ascent';
import { Mark } from './Nav';
import { MotionToggle } from './MotionToggle';
import { Orrery } from './Orrery';

type FilterId = 'all' | GroupId;

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

function SocialIcon({ id }: { id: SocialLink['id'] }) {
  if (id === 'github') {
    return (
      <Icon fill="currentColor">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.56 9.56 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
      </Icon>
    );
  }
  if (id === 'linkedin') {
    return (
      <Icon fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </Icon>
    );
  }
  if (id === 'instagram') {
    return (
      <Icon fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.4" cy="6.6" r="0.8" fill="currentColor" stroke="none" />
      </Icon>
    );
  }
  if (id === 'x') {
    return (
      <Icon fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </Icon>
    );
  }
  return (
    <Icon fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </Icon>
  );
}

function SocialList({ variant = 'cards' }: { variant?: 'cards' | 'inline' }) {
  return (
    <ul className={variant === 'cards' ? 'social-grid' : 'socials socials-names'}>
      {SOCIALS.map((social) => (
        <li key={social.id}>
          <a href={social.url} target="_blank" rel="noopener noreferrer" className={variant === 'cards' ? 'social-card' : undefined}>
            <span className="social-left">
              <SocialIcon id={social.id} />
              <span className="social-name">{social.name}</span>
            </span>
            {variant === 'cards' ? (
              <span className="social-right">
                <span className="handle">{social.handle}</span>
                <ArrowUpRight size={15} strokeWidth={1.7} className="ext-arrow" aria-hidden="true" />
              </span>
            ) : null}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function External({ href, primary = false, children }: { href: string; primary?: boolean; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={primary ? 'action-link is-primary' : 'action-link'}
    >
      <span>{children}</span>
      <ArrowUpRight size={15} strokeWidth={1.75} className="ext-arrow" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Each screenshot is stored at three widths: name-960, name (1440) and name-2400. */
const srcSet = (src: string) => {
  const base = src.replace(/\.webp$/, '');
  return `${base}-960.webp 960w, ${src} 1440w, ${base}-2400.webp 2400w`;
};

const SIZES: Record<Project['size'], string> = {
  wide: '(max-width: 859px) calc(100vw - 4rem), (max-width: 1180px) 54vw, 640px',
  half: '(max-width: 859px) calc(100vw - 4rem), (max-width: 1180px) 45vw, 530px',
  third: '(max-width: 859px) calc(100vw - 4rem), (max-width: 1080px) 45vw, 345px',
};

const TILT: Record<Project['size'], number> = { wide: 1.3, half: 2.2, third: 3 };

function ProjectCard({
  project,
  order,
  onInspect,
}: {
  project: Project;
  order: number;
  onInspect: (project: Project) => void;
}) {
  const [more, setMore] = useState(false);
  return (
    // The slot holds the anchor and never moves, so a link lands in the right
    // place even while the card inside it is still arriving.
    <div
      className={`card-slot is-${project.size}`}
      id={project.id}
      style={{ '--glow': project.accent, '--order': order } as CSSProperties}
    >
    <article className="project-card" data-reveal="" data-tilt={TILT[project.size]}>
      <span className="card-light" aria-hidden="true" />
      <div className="shot-shell">
        <button
          type="button"
          className={`shot-trigger${project.image.tone === 'light' ? ' is-light-shot' : ''}`}
          onClick={() => onInspect(project)}
          aria-label={`Inspect ${project.name} screenshot in full view`}
        >
          <img
            src={project.thumb?.src ?? project.image.src}
            srcSet={project.thumb ? undefined : srcSet(project.image.src)}
            sizes={project.thumb ? undefined : SIZES[project.size]}
            width={project.image.width}
            height={project.image.height}
            alt={project.thumb?.alt ?? project.image.alt}
            loading="lazy"
            decoding="async"
          />
          <span className="shot-caption" aria-hidden="true">
            <span className="shot-domain">{project.domain}</span>
            <span className="shot-expand">
              <Maximize2 size={13} strokeWidth={1.8} />
              <span>Preview</span>
            </span>
          </span>
        </button>
      </div>

      <div className="project-copy">
        <div className="project-head">
          <h4>{project.name}</h4>
          <span className="project-badge">{project.badge}</span>
        </div>
        <p className="summary">{project.summary}</p>
        <p className={more ? 'project-body is-full' : 'project-body'} id={`${project.id}-more`}>
          {project.body}
        </p>
        <button
          type="button"
          className="more-btn"
          aria-expanded={more}
          aria-controls={`${project.id}-more`}
          onClick={() => setMore((v) => !v)}
        >
          {more ? 'Show less' : 'Read more'}
          <span className="sr-only"> about {project.name}</span>
        </button>
        <dl className="highlights">
          {project.highlights.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="actions">
          <External href={project.url} primary>
            {project.action}
          </External>
          {project.links?.map((link) => (
            <External key={link.href} href={link.href}>
              {link.label}
            </External>
          ))}
        </div>
      </div>
    </article>
    </div>
  );
}

const BELIEF =
  "I believe technology should make life easier, knowledge more accessible, and opportunities less dependent on someone's financial circumstances.".split(
    ' ',
  );

/** The belief lights up word by word as it is scrolled into reading position. */
function Belief() {
  const ref = useRef<HTMLQuoteElement>(null);
  const light = useCallback((p: number) => {
    const words = ref.current?.querySelectorAll<HTMLElement>('.word');
    words?.forEach((word, i) => {
      const lit = clamp01((p * (words.length + 5) - i) / 5);
      word.style.opacity = (0.44 + 0.56 * lit).toFixed(3);
    });
  }, []);
  useScrollProgress(ref, 0.9, 0.58, light);

  return (
    <blockquote ref={ref} className="belief">
      {BELIEF.map((word, i) => (
        <span key={i}>
          <span className="word">{word}</span>{' '}
        </span>
      ))}
    </blockquote>
  );
}

function Lightbox({
  project,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  project: Project;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Focus moves in on open and back to where it was on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
      else if (e.key === 'Tab') {
        const stops = dialogRef.current?.querySelectorAll<HTMLElement>('a, button');
        if (!stops?.length) return;
        const first = stops[0];
        const final = stops[stops.length - 1];
        const at = document.activeElement;
        if (e.shiftKey && at === first) {
          e.preventDefault();
          final.focus();
        } else if (!e.shiftKey && at === final) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onPrev, onNext]);

  // Outside main, so it covers the navigation and the stardust.
  return createPortal(
    <div
      ref={dialogRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} screenshot preview`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-dialog">
        <div className="lightbox-bar">
          <div className="lightbox-title">
            <strong>{project.name}</strong>
            <span>{project.domain}</span>
          </div>
          <div className="lightbox-controls">
            <span className="lightbox-count" aria-live="polite">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <button type="button" className="lightbox-btn" onClick={onPrev} aria-label="Previous project">
              <ChevronLeft size={18} strokeWidth={1.7} aria-hidden="true" />
            </button>
            <button type="button" className="lightbox-btn" onClick={onNext} aria-label="Next project">
              <ChevronRight size={18} strokeWidth={1.7} aria-hidden="true" />
            </button>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="lightbox-visit"
            >
              <span>Visit</span>
              <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <button ref={closeRef} type="button" className="lightbox-btn" onClick={onClose} aria-label="Close preview">
              <X size={18} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
        </div>

        <figure key={project.id} className={`lightbox-frame${project.image.tone === 'light' ? ' is-light-shot' : ''}`}>
          <img
            src={project.image.src}
            srcSet={srcSet(project.image.src)}
            sizes="min(calc(100vw - 2rem), 70rem)"
            width={project.image.width}
            height={project.image.height}
            alt={project.image.alt}
          />
        </figure>
        <p className="lightbox-summary">{project.summary}</p>
      </div>
    </div>,
    document.body,
  );
}

const COUNT: Record<number, string> = { 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve' };

export function Site() {
  const [filter, setFilter] = useState<FilterId>('all');
  const [inspectIndex, setInspectIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const visibleGroups = filter === 'all' ? GROUPS : GROUPS.filter((g) => g.id === filter);

  const openInspect = (project: Project) => {
    const idx = PROJECTS.findIndex((p) => p.id === project.id);
    if (idx >= 0) setInspectIndex(idx);
  };

  const closeInspect = useCallback(() => setInspectIndex(null), []);
  const prevInspect = useCallback(
    () => setInspectIndex((curr) => (curr === null ? null : (curr - 1 + PROJECTS.length) % PROJECTS.length)),
    [],
  );
  const nextInspect = useCallback(
    () => setInspectIndex((curr) => (curr === null ? null : (curr + 1) % PROJECTS.length)),
    [],
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked */
    }
  };

  const workRef = useRef<HTMLDivElement>(null);
  useReveal(filter);
  useCardTilt(workRef);

  // From the orbit map: show everything again, then go to the project.
  const [goTo, setGoTo] = useState<string | null>(null);
  const showHidden = useCallback((id: string) => {
    setFilter('all');
    setGoTo(id);
  }, []);
  useEffect(() => {
    if (!goTo) return;
    // Following the hash also moves :target and the place Tab continues from.
    if (window.location.hash === `#${goTo}`) document.getElementById(goTo)?.scrollIntoView({ block: 'start' });
    else window.location.hash = goTo;
    setGoTo(null);
  }, [goTo]);

  return (
    <>
      <section id="about" className="section" tabIndex={-1}>
        <div className="column">
          <div className="about-grid">
            <div className="about-main" data-reveal="">
              <h2>Building quiet, useful software on the open web.</h2>
              <div className="prose">
                <p>
                  Most of what I make starts as an idea I want to try. The part I care about is whether it becomes
                  something a person can actually use.
                </p>
                <p>
                  I work on my own. Useful matters more to me than impressive. When a product can be free, I keep it
                  free. When it cannot, I keep it as affordable as the work allows.
                </p>
              </div>
            </div>

            <dl className="facts-list" data-reveal="">
              <div className="fact-row">
                <dt>Focus</dt>
                <dd>Local-first geospatial tools, small-business utilities, open exam prep</dd>
              </div>
              <div className="fact-row">
                <dt>Live products</dt>
                <dd>{PROJECTS.length} independent web products</dd>
              </div>
              <div className="fact-row">
                <dt>Principle</dt>
                <dd>No ads, no dark patterns, free whenever possible</dd>
              </div>
              <div className="fact-row">
                <dt>Based in</dt>
                <dd>India</dd>
              </div>
              <div className="fact-row">
                <dt>Direct</dt>
                <dd>
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="projects" className="section">
        <div className="column">
          <div className="projects-header">
            <div data-reveal="">
              <h2>Projects</h2>
              <p className="lede">
                {COUNT[PROJECTS.length] ?? PROJECTS.length} live products across independent software, everyday tools, and
                exam education. Click any frame to inspect it full-screen.
              </p>
            </div>
            <div className="filter-bar" role="group" aria-label="Filter projects by category">
              <button
                type="button"
                aria-pressed={filter === 'all'}
                className={filter === 'all' ? 'filter-btn is-active' : 'filter-btn'}
                onClick={() => setFilter('all')}
              >
                <span>All</span>
                <span className="filter-count">{PROJECTS.length}</span>
              </button>
              {GROUPS.map((group) => {
                const count = PROJECTS.filter((p) => p.group === group.id).length;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={filter === group.id}
                    className={filter === group.id ? 'filter-btn is-active' : 'filter-btn'}
                    onClick={() => setFilter(group.id)}
                  >
                    <span>{group.shortLabel}</span>
                    <span className="filter-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="sr-only" role="status">
            {`Showing ${filter === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.group === filter).length} projects`}
          </p>

          <Orrery filter={filter} onHidden={showHidden} />

          <div ref={workRef}>
          {visibleGroups.map((group) => {
            const items = PROJECTS.filter((project) => project.group === group.id);
            return (
              <div className="group" key={group.id}>
                <div className="group-head" data-reveal="">
                  <h3 className="group-title">{group.title}</h3>
                  {group.intro && <p className="group-intro">{group.intro}</p>}
                </div>
                <div className="work-grid">
                  {items.map((project, order) => (
                    <ProjectCard key={project.id} project={project} order={order} onInspect={openInspect} />
                  ))}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </section>

      <section id="philosophy" className="section">
        <div className="column column-narrow">
          <h2 data-reveal="">What guides the work</h2>
          <Belief />
          <div className="prose" data-reveal="">
            <p>
              People should know their rights, and they should be able to reach useful knowledge, useful tools and real
              opportunities.
            </p>
            <p>
              I keep what I build free when I can, and as affordable as I can when I cannot. Orbis and Orbis3D put
              serious geospatial tools in any browser for free. ApplyReady stays free and open source. Ekpanna and the
              GATE CS, GATE DA and GATE Civil Mastery portals keep core notes, past questions and timed mock tests free
              without accounts, and keep revision sheets affordable. Bittyfy puts practical digital tools within reach
              of small businesses.
            </p>
            <p>
              I am not interested in technology that exists only to be sold. It should solve a real problem. Something
              useful to many people matters more to me than something that only looks impressive.
            </p>
            <p>Technology and human values should work together. That is the standard I want the work to meet.</p>
          </div>
          <p className="motto" data-reveal="">
            <span className="sr-only">Personal motto. </span>
            Be kind
          </p>
        </div>
      </section>

      <section id="vision" className="section">
        <div className="column">
          <div className="vision-grid">
            <div className="vision-copy" data-reveal="">
              <h2>Longer horizon</h2>
              <div className="prose">
                <p>
                  I want to help as many people as possible, and I want more people to understand their rights. I want
                  knowledge and opportunities to be easier to reach. Further out, I want to build a space company.
                  Through all of it, I want technology and human values to work together for people.
                </p>
              </div>
            </div>
            <Ascent />
          </div>
        </div>
      </section>

      <section id="connect" className="section">
        <div className="column column-narrow">
          <h2 data-reveal="">Write to me</h2>
          <div className="prose" data-reveal="">
            <p>
              Write to me about a collaboration, a product, an idea, or a professional connection. Ordinary conversation
              is welcome too.
            </p>
          </div>
          <div className="email-row" data-reveal="">
            <a className="email-anchor" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
            <button type="button" className="copy-btn" onClick={copyEmail}>
              {copied ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.7} aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy email'}</span>
            </button>
          </div>
          <SocialList variant="cards" />
        </div>
      </section>

      {inspectIndex !== null && (
        <Lightbox
          project={PROJECTS[inspectIndex]}
          index={inspectIndex}
          total={PROJECTS.length}
          onClose={closeInspect}
          onPrev={prevInspect}
          onNext={nextInspect}
        />
      )}
    </>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="foot">
      <div className="column">
        <div className="foot-top">
          <a className="foot-brand" href="#top">
            <Mark />
            <span>Sumit</span>
            <span className="handle">nbsumit</span>
          </a>
          <nav aria-label="Footer">
            {SITE.nav.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <a className="foot-mail" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
        </div>
        <div className="foot-bottom">
          <p className="foot-motto">Be kind</p>
          <SocialList variant="inline" />
          <MotionToggle />
          <p className="copy">&copy; {year} Sumit</p>
        </div>
      </div>
    </footer>
  );
}
