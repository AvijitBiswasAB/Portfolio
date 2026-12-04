// Design: "Prism" — soft, light, glassy (visionOS-style). Pastel moving mesh background,
// frosted panels, a holographic ID card that tilts and shines with the cursor,
// tabbed experience, a swipeable project carousel, rating rings and filterable skills.
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { shortUrl, useContactForm, useProfile } from '../shared/data.js';
import { CountUp, reducedMotion, useReveal } from '../shared/motion.jsx';
import Switcher from '../shared/Switcher.jsx';
import './prism.css';

const NAV = [
  ['work', 'Experience'],
  ['projects', 'Projects'],
  ['cp', 'Ratings'],
  ['skills', 'Skills'],
];
const RATING_MAX = 3000;

// Short text for the middle of an unrated platform's ring:
// "World Rank 334" → "#334", "700+ problems solved" → "700+", "Expert" → "Expert".
function ringLabel(c) {
  const rankNum = c.rank?.match(/\d[\d,]*/)?.[0];
  if (rankNum) return `#${rankNum}`;
  if (c.rank) return c.rank;
  return c.highlights[0]?.match(/[\d,]+\+?/)?.[0] ?? '—';
}

// ---------- holographic ID card ----------
function IdCard({ p }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!window.matchMedia('(pointer: fine)').matches || reducedMotion()) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    };
    const onLeave = () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const now = p.education[0];
  const initials = p.name.split(' ').map((w) => w[0]).join('');
  const rated = p.stats.filter((s) => !/solved/i.test(s.label)).slice(0, 3);

  return (
    <div className="px-card-stage">
      <figure ref={ref} className="px-id" aria-label={`ID card: ${p.name}, ${now.short}`}>
        <div className="px-id-top">
          <span className="px-mono">PORTFOLIO · {new Date().getFullYear()}</span>
          <span className="px-chip" aria-hidden="true" />
        </div>
        <div className="px-id-main">
          <span className="px-avatar" aria-hidden="true">{initials}</span>
          <div>
            <p className="px-id-name">{p.name}</p>
            <p className="px-id-role">{p.headline.split(' · ')[0]}</p>
          </div>
        </div>
        <dl className="px-id-rows">
          <div>
            <dt>Institute</dt>
            <dd>{now.short}</dd>
          </div>
          <div>
            <dt>Program</dt>
            <dd>{now.degree.replace(/.*\((.*)\).*/, '$1')}</dd>
          </div>
          {rated.map((s) => (
            <div key={s.label}>
              <dt>{s.label.replace(/ max$/i, '')}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="px-id-foot">
          <span className="px-barcode" aria-hidden="true" />
          <span className="px-mono">{p.socials.github ? shortUrl(p.socials.github) : p.location}</span>
        </div>
        <span className="px-holo" aria-hidden="true" />
        <span className="px-shine" aria-hidden="true" />
      </figure>
    </div>
  );
}

// ---------- sections ----------
function Heading({ id, kicker, children }) {
  return (
    <header className="px-head" data-reveal>
      <p className="px-kicker">{kicker}</p>
      <h2 id={id}>{children}</h2>
    </header>
  );
}

function Experience({ items }) {
  const [i, setI] = useState(0);
  const x = items[i];
  const onKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = (i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
    setI(next);
    document.getElementById(`px-tab-${next}`)?.focus();
  };
  return (
    <div className="px-glass px-exp" data-reveal>
      <div className="px-tabs" role="tablist" aria-label="Roles" onKeyDown={onKey}>
        {items.map((it, idx) => (
          <button
            key={it.role}
            id={`px-tab-${idx}`}
            role="tab"
            aria-selected={idx === i}
            aria-controls="px-tabpanel"
            tabIndex={idx === i ? 0 : -1}
            className={idx === i ? 'on' : ''}
            onClick={() => setI(idx)}
          >
            <b>{it.org}</b>
            <span>{it.type}</span>
          </button>
        ))}
      </div>
      <div id="px-tabpanel" role="tabpanel" aria-labelledby={`px-tab-${i}`} className="px-tabpanel" key={i}>
        <h3>{x.role}</h3>
        <p className="px-muted">{x.org}</p>
        <ul className="px-points">
          {x.points.map((pt) => <li key={pt}>{pt}</li>)}
        </ul>
        <ul className="px-tags">
          {x.tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Projects({ items }) {
  const track = useRef(null);
  const [overflows, setOverflows] = useState(false);

  // Only show the arrows when the cards don't all fit.
  useEffect(() => {
    const el = track.current;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scroll = (dir) => {
    const el = track.current;
    const card = el.querySelector('li');
    el.scrollBy({ left: dir * (card ? card.offsetWidth + 20 : el.clientWidth), behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  return (
    <div className="px-carousel" data-reveal>
      {overflows && (
        <div className="px-carousel-nav">
          <button className="px-round" onClick={() => scroll(-1)} aria-label="Previous project">←</button>
          <button className="px-round" onClick={() => scroll(1)} aria-label="Next project">→</button>
        </div>
      )}
      <ul ref={track} className="px-track" aria-label="Projects">
        {items.map((pr, i) => (
          <li key={pr.name} className="px-glass px-project">
            <div className="px-project-art" style={{ '--h': i * 60 }} aria-hidden="true">
              <span>{pr.name}</span>
            </div>
            <div className="px-project-body">
              <div className="px-project-top">
                <h3>{pr.name}</h3>
                {pr.featured && <span className="px-pill">Featured</span>}
              </div>
              <p className="px-muted">{pr.summary}</p>
              <ul className="px-points">
                {pr.points.map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
              <ul className="px-tags">
                {pr.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <div className="px-links">
                {pr.links.map((l, li) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className={`px-btn px-btn-sm ${li ? 'px-btn-glass' : 'px-btn-ink'}`}>
                    {l.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Skills({ groups }) {
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? groups.flatMap((g) => g.items.map((it) => [g.group, it])) : groups.find((g) => g.group === filter).items.map((it) => [filter, it]);
  return (
    <div className="px-glass px-skills" data-reveal>
      <div className="px-seg" role="group" aria-label="Filter skills">
        {['All', ...groups.map((g) => g.group)].map((g) => (
          <button key={g} aria-pressed={filter === g} className={filter === g ? 'on' : ''} onClick={() => setFilter(g)}>
            {g}
          </button>
        ))}
      </div>
      <ul className="px-skill-cloud" key={filter} aria-live="polite">
        {shown.map(([g, it], idx) => (
          <li key={`${g}-${it}`} style={{ '--k': idx, '--g': groups.findIndex((x) => x.group === g) }}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

// ---------- app ----------
function App() {
  const { profile, error, reload } = useProfile();
  useReveal(!!profile, 'px-js');

  if (error) {
    return (
      <main className="px-state">
        <div className="px-glass px-state-card">
          <p className="px-kicker">Can&apos;t reach the API</p>
          <p>{error}</p>
          <button className="px-btn px-btn-ink" onClick={reload}>Try again</button>
        </div>
      </main>
    );
  }
  if (!profile) {
    return (
      <main className="px-state">
        <span className="px-spinner" aria-label="Loading" />
      </main>
    );
  }

  const p = profile;
  const first = p.name.split(' ')[0];

  return (
    <>
      <div className="px-mesh" aria-hidden="true">
        <i /><i /><i /><i />
      </div>

      <header className="px-nav px-glass">
        <a href="#top" className="px-brand">
          <span className="px-brand-dot" aria-hidden="true" />
          {p.name}
        </a>
        <nav aria-label="Main">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </nav>
        <a href="#contact" className="px-btn px-btn-ink px-btn-sm">Contact</a>
      </header>

      <main id="top">
        <section className="px-hero px-wrap" aria-labelledby="hero-h">
          <div className="px-hero-copy">
            <p className="px-pill px-pill-live"><i aria-hidden="true" /> Open to internships &amp; research</p>
            <h1 id="hero-h">
              Hey, I&apos;m {first}.<br />
              <span className="px-grad">I build &amp; I compete.</span>
            </h1>
            <p className="px-sub">{p.headline}</p>
            <p className="px-lede">{p.tagline}</p>
            <div className="px-cta">
              <a href="#projects" className="px-btn px-btn-ink">See projects</a>
              <a href="#contact" className="px-btn px-btn-glass">Get in touch</a>
              {p.socials.github && (
                <a href={p.socials.github} className="px-btn px-btn-glass" target="_blank" rel="noreferrer">GitHub ↗</a>
              )}
            </div>
          </div>
          <IdCard p={p} />
        </section>

        <section className="px-wrap" aria-label="Stats">
          <dl className="px-stats">
            {p.stats.map((s, i) => (
              <div key={s.label} className="px-glass px-stat" data-reveal style={{ '--delay': `${i * 70}ms` }}>
                <dt>{s.label}</dt>
                <dd>
                  <CountUp value={s.value} />
                  {s.note && <span className="px-pill px-pill-sm">{s.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="about" className="px-section px-wrap" aria-labelledby="edu-h">
          <Heading id="edu-h" kicker="Education">Learning at the best.</Heading>
          <div className="px-edu">
            {p.education.map((e, i) => (
              <article key={e.school} className="px-glass px-edu-card" data-reveal style={{ '--delay': `${i * 80}ms` }}>
                <span className="px-edu-badge" aria-hidden="true">{e.short.split(' ')[0]}</span>
                <div>
                  <p className="px-mono px-muted">{e.period}</p>
                  <h3>{e.school}</h3>
                  <p>{e.degree}</p>
                  <p className="px-muted">{e.field}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="px-section px-wrap" aria-labelledby="work-h">
          <Heading id="work-h" kicker="Experience">Where I&apos;ve made an impact.</Heading>
          <Experience items={p.experience} />
        </section>

        <section id="projects" className="px-section px-wrap" aria-labelledby="projects-h">
          <Heading id="projects-h" kicker="Projects">Things I&apos;ve shipped.</Heading>
          <Projects items={p.projects} />
        </section>

        <section id="cp" className="px-section px-wrap" aria-labelledby="cp-h">
          <Heading id="cp-h" kicker="Competitive programming">Ratings across platforms.</Heading>
          <ul className="px-rings">
            {p.codingProfiles.map((c, i) => {
              const pct = c.rating ? Math.min(100, (Number(c.rating) / RATING_MAX) * 100) : 100;
              return (
                <li key={c.platform} className="px-glass px-ring-card" data-reveal style={{ '--c': c.color, '--p': pct, '--delay': `${(i % 3) * 70}ms` }}>
                  <a href={c.url} target="_blank" rel="noreferrer">
                    <span className={`px-ring ${c.rating ? '' : 'px-ring-soft'}`} role="img" aria-label={c.rating ? `${c.platform} rating ${c.rating}` : `${c.platform}: ${c.rank ?? c.highlights[0] ?? ''}`}>
                      <span>{c.rating ?? ringLabel(c)}</span>
                    </span>
                    <span className="px-ring-text">
                      <b>{c.platform} ↗</b>
                      <span className="px-mono px-muted">@{c.handle}</span>
                      <span className="px-ring-meta">
                        {c.rank && <span className="px-pill px-pill-sm">{c.rank}</span>}
                        {c.highlights.slice(0, 1).map((h) => <span key={h} className="px-muted">{h}</span>)}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="achievements" className="px-section px-wrap" aria-labelledby="ach-h">
          <Heading id="ach-h" kicker="Achievements">Moments I&apos;m proud of.</Heading>
          <ol className="px-achs">
            {p.achievements.map((a, i) => (
              <li key={a.title} className="px-glass px-ach" data-reveal style={{ '--delay': `${(i % 2) * 70}ms` }}>
                <span className="px-ach-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{a.url ? <a href={a.url} target="_blank" rel="noreferrer">{a.title} ↗</a> : a.title}</h3>
                  <p className="px-muted">{a.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="px-section px-wrap" aria-labelledby="skills-h">
          <Heading id="skills-h" kicker="Skills">The toolbox.</Heading>
          <Skills groups={p.skills} />
        </section>

        <section id="contact" className="px-section px-wrap" aria-labelledby="contact-h">
          <div className="px-glass px-contact" data-reveal>
            <div>
              <p className="px-kicker">Contact</p>
              <h2 id="contact-h">
                Let&apos;s create <span className="px-grad">something great.</span>
              </h2>
              <p className="px-muted px-contact-copy">
                Open to internships, research collaborations and interesting engineering problems. Drop a message
                and I&apos;ll get back to you.
              </p>
              <div className="px-contact-links">
                {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
                {p.socials.github && <a href={p.socials.github} target="_blank" rel="noreferrer">{shortUrl(p.socials.github)} ↗</a>}
                {p.socials.linkedin && <a href={p.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
              </div>
            </div>
            <Contact />
          </div>
        </section>
      </main>

      <footer className="px-wrap px-foot">
        <span>© {new Date().getFullYear()} {p.name}</span>
        <span className="px-mono">{p.location}</span>
      </footer>
      <Switcher current="Prism" />
    </>
  );
}

function Contact() {
  const { form, update, submit, status, error, fieldErrors, reset } = useContactForm();

  if (status === 'sent') {
    return (
      <div className="px-sent" role="status">
        <span className="px-sent-icon" aria-hidden="true">✓</span>
        <h3>Message sent</h3>
        <p className="px-muted">Thanks for reaching out — I&apos;ll reply soon.</p>
        <button className="px-btn px-btn-glass" onClick={reset}>Send another</button>
      </div>
    );
  }

  return (
    <form className="px-form" onSubmit={submit} noValidate>
      <Field label="Name" name="name" value={form.name} onChange={update} error={fieldErrors.name} autoComplete="name" placeholder="Your name" />
      <Field label="Email" name="email" type="email" value={form.email} onChange={update} error={fieldErrors.email} autoComplete="email" placeholder="you@example.com" />
      <Field label="Subject" name="subject" value={form.subject} onChange={update} error={fieldErrors.subject} placeholder="Optional" wide />
      <Field label="Message" name="message" value={form.message} onChange={update} error={fieldErrors.message} placeholder="What's on your mind?" textarea wide />
      <input type="text" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      {status === 'error' && <p className="px-error px-wide" role="alert">{error}</p>}
      <button className="px-btn px-btn-ink px-wide" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

function Field({ label, name, error, textarea, wide, ...props }) {
  const id = `px-${name}`;
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={`px-field ${wide ? 'px-wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={name} rows={textarea ? 5 : undefined} aria-invalid={!!error} {...props} />
      {error && <p className="px-error">{error}</p>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
