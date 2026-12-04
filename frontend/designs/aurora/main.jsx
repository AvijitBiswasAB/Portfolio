// Design: "Aurora" — dark, premium product-site look. Animated aurora glow, floating glass nav,
// rotating role line, count-up stats, cursor spotlight on cards, rating gauges, skills marquee.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { shortUrl, useContactForm, useProfile } from '../shared/data.js';
import { CountUp, useReveal } from '../shared/motion.jsx';
import Switcher from '../shared/Switcher.jsx';
import './aurora.css';

const NAV = [
  ['about', 'About'],
  ['work', 'Work'],
  ['projects', 'Projects'],
  ['cp', 'CP'],
  ['skills', 'Skills'],
];
const RATING_MAX = 3000;

// ---------- effects ----------
function useSpotlight() {
  useEffect(() => {
    const onMove = (e) => {
      const card = e.target.closest?.('.au-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

function useActiveSection(ready) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!ready) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setActive(en.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ['home', ...NAV.map(([id]) => id), 'achievements', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ready]);
  return active;
}

// ---------- small components ----------
function Rotator({ items }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % items.length), 2600);
    return () => clearInterval(id);
  }, [items.length]);
  return (
    <span className="au-rot">
      <span className="au-sr">{items.join(', ')}</span>
      <span key={i} className="au-rot-item" aria-hidden="true">{items[i]}</span>
    </span>
  );
}

function Gauge({ rating, color }) {
  const len = Math.PI * 40;
  const ratio = Math.min(1, Number(rating) / RATING_MAX);
  return (
    <svg className="au-gauge" viewBox="0 0 100 56" role="img" aria-label={`Rating ${rating} out of ${RATING_MAX}`}>
      <path d="M10 50 A40 40 0 0 1 90 50" className="au-gauge-track" />
      <path
        d="M10 50 A40 40 0 0 1 90 50"
        className="au-gauge-fill"
        style={{ stroke: color, strokeDasharray: len, '--off': len * (1 - ratio), '--len': len }}
      />
      <text x="50" y="47" textAnchor="middle">{rating}</text>
    </svg>
  );
}

function Heading({ id, eyebrow, children }) {
  return (
    <header className="au-head" data-reveal>
      <p className="au-eyebrow">{eyebrow}</p>
      <h2 id={id}>{children}</h2>
    </header>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="au-arrow" aria-hidden="true">
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
);

// ---------- app ----------
function App() {
  const { profile, error, reload } = useProfile();
  useSpotlight();
  useReveal(!!profile, 'au-js');
  const active = useActiveSection(!!profile);

  if (error) {
    return (
      <main className="au-state">
        <p className="au-eyebrow">Connection lost</p>
        <p>{error}</p>
        <button className="au-btn au-btn-primary" onClick={reload}>Try again</button>
      </main>
    );
  }
  if (!profile) {
    return (
      <main className="au-state">
        <span className="au-loader" aria-label="Loading" />
      </main>
    );
  }

  const p = profile;
  const now = p.education[0];
  const allSkills = p.skills.flatMap((s) => s.items);
  const half = Math.ceil(allSkills.length / 2);

  return (
    <>
      <div className="au-bg" aria-hidden="true">
        <i className="b1" />
        <i className="b2" />
        <i className="b3" />
        <div className="au-grid" />
      </div>

      <nav className="au-nav" aria-label="Main">
        <a href="#top" className="au-logo" aria-label="Back to top">
          {p.name.split(' ').map((w) => w[0]).join('')}
        </a>
        <div className="au-nav-links">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>{label}</a>
          ))}
        </div>
        <a href="#contact" className="au-btn au-btn-primary au-btn-sm">Contact</a>
      </nav>

      <main id="top">
        <section id="home" className="au-hero au-wrap" aria-labelledby="hero-h">
          <p className="au-badge">
            <i aria-hidden="true" />
            {now.degree.replace(/.*\((.*)\).*/, '$1')} · {now.short}
          </p>
          <h1 id="hero-h">{p.name}</h1>
          <p className="au-role">
            <Rotator items={p.headline.split(' · ')} />
          </p>
          <p className="au-tagline">{p.tagline}</p>
          <div className="au-cta">
            <a href="#projects" className="au-btn au-btn-primary">
              View my work <Arrow />
            </a>
            <a href="#contact" className="au-btn au-btn-glass">Get in touch</a>
            {p.socials.github && (
              <a href={p.socials.github} className="au-btn au-btn-glass au-btn-icon" target="_blank" rel="noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" /></svg>
              </a>
            )}
          </div>

          <dl className="au-stats">
            {p.stats.map((s) => (
              <div key={s.label} className="au-card au-stat" data-reveal>
                <dt>{s.label}</dt>
                <dd>
                  <CountUp value={s.value} />
                  {s.note && <span className="au-stat-note">{s.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="au-marquee" aria-hidden="true">
          {[allSkills.slice(0, half), allSkills.slice(half)].map((row, r) => (
            <div key={r} className={`au-marquee-row ${r ? 'rev' : ''}`}>
              {[...row, ...row].map((s, i) => (
                <span key={i}>{s}</span>
              ))}
            </div>
          ))}
        </div>

        <section id="about" className="au-section au-wrap" aria-labelledby="about-h">
          <Heading id="about-h" eyebrow="Education">
            Where I&apos;ve <em>studied</em>
          </Heading>
          <div className="au-edu">
            {p.education.map((e, i) => (
              <article key={e.school} className="au-card au-edu-card" data-reveal style={{ '--delay': `${i * 80}ms` }}>
                <p className="au-mono">{e.period}</p>
                <h3>{e.school}</h3>
                <p>{e.degree}</p>
                <p className="au-muted">{e.field}</p>
                {i === 0 && <span className="au-chip au-chip-live">Current</span>}
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="au-section au-wrap" aria-labelledby="work-h">
          <Heading id="work-h" eyebrow="Experience">
            Where I&apos;ve <em>worked</em>
          </Heading>
          <ol className="au-timeline">
            {p.experience.map((x) => (
              <li key={x.role} data-reveal>
                <article className="au-card au-exp">
                  <header>
                    <div>
                      <h3>{x.org}</h3>
                      <p className="au-exp-role">{x.role}</p>
                    </div>
                    <span className="au-chip">{x.type}</span>
                  </header>
                  <ul className="au-points">
                    {x.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  <ul className="au-tags">
                    {x.tags.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="au-section au-wrap" aria-labelledby="projects-h">
          <Heading id="projects-h" eyebrow="Projects">
            Things I&apos;ve <em>shipped</em>
          </Heading>
          <div className="au-projects">
            {p.projects.map((pr, i) => (
              <article key={pr.name} className="au-card au-project" data-reveal style={{ '--delay': `${i * 100}ms`, '--hue': i * 70 }}>
                <div className="au-project-art" aria-hidden="true">
                  <span>{pr.name}</span>
                </div>
                <div className="au-project-body">
                  <div className="au-project-top">
                    <h3>{pr.name}</h3>
                    {pr.featured && <span className="au-chip">Featured</span>}
                  </div>
                  <p className="au-muted">{pr.summary}</p>
                  <ul className="au-points">
                    {pr.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  <ul className="au-tags">
                    {pr.tags.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                  <div className="au-links">
                    {pr.links.map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                        {l.label} <Arrow />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="cp" className="au-section au-wrap" aria-labelledby="cp-h">
          <Heading id="cp-h" eyebrow="Competitive programming">
            Rated across <em>{p.codingProfiles.length} platforms</em>
          </Heading>
          <div className="au-cp">
            {p.codingProfiles.map((c, i) => (
              <a
                key={c.platform}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="au-card au-cp-card"
                data-reveal
                style={{ '--c': c.color, '--delay': `${(i % 3) * 70}ms` }}
              >
                <div className="au-cp-top">
                  <span className="au-cp-name"><i aria-hidden="true" />{c.platform}</span>
                  <Arrow />
                </div>
                <p className="au-mono au-muted">@{c.handle}</p>
                {c.rating ? <Gauge rating={c.rating} color={c.color} /> : <p className="au-cp-rank">{c.rank ?? c.highlights[0]}</p>}
                <p className="au-cp-meta">
                  {c.rating && c.rank && <span className="au-chip">{c.rank}</span>}
                  {c.highlights
                    .filter((h) => c.rating || c.rank || h !== c.highlights[0])
                    .map((h) => <span key={h}>{h}</span>)}
                </p>
              </a>
            ))}
          </div>
        </section>

        <section id="achievements" className="au-section au-wrap" aria-labelledby="ach-h">
          <Heading id="ach-h" eyebrow="Achievements">
            Highlights <em>so far</em>
          </Heading>
          <ul className="au-ach">
            {p.achievements.map((a, i) => (
              <li key={a.title} className="au-card" data-reveal style={{ '--delay': `${(i % 2) * 70}ms` }}>
                <span className="au-ach-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3" /></svg>
                </span>
                <div>
                  <h3>
                    {a.url ? (
                      <a href={a.url} target="_blank" rel="noreferrer">{a.title} <Arrow /></a>
                    ) : (
                      a.title
                    )}
                  </h3>
                  <p className="au-muted">{a.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="skills" className="au-section au-wrap" aria-labelledby="skills-h">
          <Heading id="skills-h" eyebrow="Skills">
            My <em>toolbox</em>
          </Heading>
          <div className="au-skills">
            {p.skills.map((s, i) => (
              <div key={s.group} className="au-card au-skill" data-reveal style={{ '--delay': `${(i % 3) * 70}ms` }}>
                <h3 className="au-mono">{s.group}</h3>
                <ul className="au-tags">
                  {s.items.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="au-section au-wrap" aria-labelledby="contact-h">
          <div className="au-contact" data-reveal>
            <div className="au-contact-inner">
              <div>
                <p className="au-eyebrow">Contact</p>
                <h2 id="contact-h">
                  Let&apos;s build something <em>together</em>
                </h2>
                <p className="au-muted au-contact-copy">
                  Open to internships, research collaborations and interesting engineering problems. Drop a message
                  and I&apos;ll get back to you.
                </p>
                <div className="au-contact-links">
                  {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
                  {p.socials.github && (
                    <a href={p.socials.github} target="_blank" rel="noreferrer">{shortUrl(p.socials.github)} <Arrow /></a>
                  )}
                  {p.socials.linkedin && (
                    <a href={p.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow /></a>
                  )}
                </div>
              </div>
              <Contact />
            </div>
          </div>
        </section>
      </main>

      <footer className="au-foot au-wrap">
        <span>© {new Date().getFullYear()} {p.name}</span>
        <span className="au-mono">built with React · Express · MongoDB</span>
      </footer>
      <Switcher current="Aurora" />
    </>
  );
}

function Contact() {
  const { form, update, submit, status, error, fieldErrors, reset } = useContactForm();

  if (status === 'sent') {
    return (
      <div className="au-sent" role="status">
        <span className="au-sent-icon" aria-hidden="true">✓</span>
        <h3>Message sent</h3>
        <p className="au-muted">Thanks for reaching out — I&apos;ll reply soon.</p>
        <button className="au-btn au-btn-glass" onClick={reset}>Send another</button>
      </div>
    );
  }

  return (
    <form className="au-form" onSubmit={submit} noValidate>
      <Field label="Name" name="name" value={form.name} onChange={update} error={fieldErrors.name} autoComplete="name" placeholder="Your name" />
      <Field label="Email" name="email" type="email" value={form.email} onChange={update} error={fieldErrors.email} autoComplete="email" placeholder="you@example.com" />
      <Field label="Subject" name="subject" value={form.subject} onChange={update} error={fieldErrors.subject} placeholder="Optional" wide />
      <Field label="Message" name="message" value={form.message} onChange={update} error={fieldErrors.message} placeholder="Tell me about it…" textarea wide />
      <input type="text" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      {status === 'error' && <p className="au-error au-wide" role="alert">{error}</p>}
      <button className="au-btn au-btn-primary au-wide" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'} <Arrow />
      </button>
    </form>
  );
}

function Field({ label, name, error, textarea, wide, ...props }) {
  const id = `au-${name}`;
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={`au-field ${wide ? 'au-wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={name} rows={textarea ? 5 : undefined} aria-invalid={!!error} {...props} />
      {error && <p className="au-error">{error}</p>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
