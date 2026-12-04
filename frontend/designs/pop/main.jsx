// Design: "Pop" — loud, light neo-brutalist. Chunky display type with letter-by-letter entrance,
// stickers, tilted marquee bands, text scramble, magnetic buttons, cursor follower,
// sticky stacking experience cards, a ratings leaderboard and a black contact block.
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { shortUrl, useContactForm, useProfile } from '../shared/data.js';
import { CountUp, reducedMotion, useReveal } from '../shared/motion.jsx';
import Switcher from '../shared/Switcher.jsx';
import './pop.css';

const COLORS = ['lime', 'blue', 'pink', 'orange', 'violet'];
const TILTS = [-2, 1.6, -1.2, 2.2, -1.8, 1.2, -2.4, 1.8];
const NAV = [
  ['work', 'Work'],
  ['projects', 'Projects'],
  ['cp', 'CP'],
  ['skills', 'Skills'],
];
const RATING_MAX = 3000;
const finePointer = () => window.matchMedia('(pointer: fine)').matches && !reducedMotion();

// ---------- interaction hooks ----------
function useMagnet() {
  useEffect(() => {
    if (!finePointer()) return;
    let current = null;
    const onMove = (e) => {
      const el = e.target.closest?.('.pp-mag');
      if (current && current !== el) current.style.translate = '';
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

function useTilt() {
  useEffect(() => {
    if (!finePointer()) return;
    let current = null;
    const onMove = (e) => {
      const el = e.target.closest?.('.pp-tilt');
      if (current && current !== el) {
        current.style.setProperty('--rx', '0deg');
        current.style.setProperty('--ry', '0deg');
      }
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

function Progress() {
  const ref = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const k = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      ref.current.style.transform = `scaleX(${k})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div ref={ref} className="pp-progress" aria-hidden="true" />;
}

function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!finePointer()) return;
    const el = ref.current;
    el.hidden = false;
    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let raf;
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.toggle('big', !!e.target.closest?.('a, button, input, textarea, .pp-ch'));
    };
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = requestAnimationFrame(loop);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} className="pp-cursor" hidden aria-hidden="true" />;
}

// ---------- small components ----------
const GLYPHS = '!<>-_/[]{}=+*^?#01ABXZ';

function Scramble({ items }) {
  const [text, setText] = useState(items[0]);
  useEffect(() => {
    if (items.length < 2 || reducedMotion()) return;
    let i = 0;
    let raf;
    let timer;
    const cycle = () => {
      i = (i + 1) % items.length;
      const to = items[i];
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 750);
        const n = Math.floor(k * to.length);
        let out = to.slice(0, n);
        for (let j = n; j < to.length; j++) out += to[j] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        setText(out);
        if (k < 1) raf = requestAnimationFrame(tick);
        else timer = setTimeout(cycle, 2300);
      };
      raf = requestAnimationFrame(tick);
    };
    timer = setTimeout(cycle, 2300);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [items.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <span className="pp-sr">{items.join(', ')}</span>
      <span aria-hidden="true">{text}</span>
    </>
  );
}

function Marquee({ items, tone }) {
  const seq = [...items, ...items, ...items];
  return (
    <div className={`pp-band pp-band-${tone}`} aria-hidden="true">
      <div className="pp-band-track">
        {[...seq, ...seq].map((t, i) => (
          <span key={i}>
            {t} <b>✺</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function SpinBadge({ value, label }) {
  const text = `${label} ✺ ${label} ✺ `.toUpperCase();
  return (
    <div className="pp-spin" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path id="pp-circle" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
        </defs>
        <text>
          <textPath href="#pp-circle" textLength="286">{text}</textPath>
        </text>
      </svg>
      <span>{value}</span>
    </div>
  );
}

function Title({ n, id, children }) {
  return (
    <header className="pp-title" data-reveal>
      <span className="pp-title-n">({String(n).padStart(2, '0')})</span>
      <h2 id={id}>{children}</h2>
    </header>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="pp-arrow" aria-hidden="true">
    <path d="M4 12 12 4M5.5 4H12v6.5" />
  </svg>
);

// ---------- app ----------
function App() {
  const { profile, error, reload } = useProfile();
  useReveal(!!profile, 'pp-js');
  useMagnet();
  useTilt();

  if (error) {
    return (
      <main className="pp-state">
        <p className="pp-sticker pp-bg-pink">Oops — API down</p>
        <p>{error}</p>
        <button className="pp-btn pp-btn-ink" onClick={reload}>Try again</button>
      </main>
    );
  }
  if (!profile) {
    return (
      <main className="pp-state">
        <span className="pp-loading" aria-label="Loading">
          <i /><i /><i />
        </span>
      </main>
    );
  }

  const p = profile;
  const roles = p.headline.split(' · ');
  const words = p.name.split(' ');
  const solved = p.stats.find((s) => /solved/i.test(s.label));
  const now = p.education[0];
  const abbr = (deg) => deg.replace(/.*\((.*)\).*/, '$1');

  return (
    <>
      <Progress />
      <Cursor />

      <header className="pp-header">
        <a href="#top" className="pp-logo pp-mag" aria-label="Back to top">
          {words.map((w) => w[0]).join('')}
        </a>
        <nav className="pp-nav" aria-label="Main">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </nav>
        <a href="#contact" className="pp-btn pp-btn-ink pp-btn-sm pp-mag">Let&apos;s talk</a>
      </header>

      <main id="top">
        <section className="pp-hero pp-wrap" aria-labelledby="hero-h">
          <div className="pp-blobs" aria-hidden="true">
            <i /><i /><i />
          </div>

          <p className="pp-sticker pp-bg-lime pp-hero-sticker">
            <i className="pp-dot" aria-hidden="true" /> Open to internships &amp; research
          </p>

          <h1 id="hero-h" className="pp-name" aria-label={p.name}>
            {words.map((w, wi) => (
              <span key={w} className={`pp-word ${wi % 2 ? 'pp-outline' : ''}`} aria-hidden="true">
                {[...w].map((ch, ci) => (
                  <span key={ci} className="pp-ch" style={{ '--i': wi * 6 + ci }}>{ch}</span>
                ))}
              </span>
            ))}
          </h1>

          <div className="pp-hero-grid">
            <p className="pp-role">
              <span className="pp-role-arrow" aria-hidden="true">↳</span>
              <Scramble items={roles} />
            </p>
            <div>
              <p className="pp-tagline">{p.tagline}</p>
              <div className="pp-cta">
                <a href="#projects" className="pp-btn pp-btn-lime pp-mag">See my work <Arrow /></a>
                <a href="#contact" className="pp-btn pp-btn-paper pp-mag">Get in touch</a>
                {p.socials.github && (
                  <a href={p.socials.github} className="pp-btn pp-btn-paper pp-mag" target="_blank" rel="noreferrer">
                    GitHub <Arrow />
                  </a>
                )}
              </div>
            </div>
          </div>

          {solved && <SpinBadge value={solved.value} label={solved.label} />}
          <p className="pp-sticker pp-bg-blue pp-float" aria-hidden="true">{abbr(now.degree)} @ {now.short}</p>
        </section>

        <div className="pp-bands">
          <Marquee items={roles} tone="ink" />
          <Marquee items={[...p.stats.map((s) => `${s.value} ${s.label}`)]} tone="pink" />
        </div>

        <section className="pp-wrap pp-section" aria-label="Stats">
          <dl className="pp-stats">
            {p.stats.map((s, i) => (
              <div key={s.label} className={`pp-card pp-stat pp-bg-${COLORS[i % COLORS.length]}`} data-reveal style={{ '--delay': `${i * 80}ms` }}>
                <dt>{s.label}</dt>
                <dd>
                  <CountUp value={s.value} />
                </dd>
                {s.note && <span className="pp-stat-note">{s.note}</span>}
              </div>
            ))}
          </dl>
        </section>

        <section id="about" className="pp-wrap pp-section" aria-labelledby="edu-h">
          <Title n={1} id="edu-h">Education</Title>
          <div className="pp-tickets">
            {p.education.map((e, i) => (
              <article key={e.school} className={`pp-ticket pp-bg-${i ? 'violet' : 'orange'}`} data-reveal style={{ '--delay': `${i * 90}ms` }}>
                <div className="pp-ticket-main">
                  <p className="pp-mono">{e.period}</p>
                  <h3>{e.school}</h3>
                  <p className="pp-strong">{e.degree}</p>
                  <p>{e.field}</p>
                </div>
                <div className="pp-ticket-stub" aria-hidden="true">
                  <span>{abbr(e.degree)}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="pp-wrap pp-section" aria-labelledby="work-h">
          <Title n={2} id="work-h">Experience</Title>
          <div className="pp-stack">
            {p.experience.map((x, i) => (
              <article key={x.role} className="pp-card pp-exp" style={{ '--i': i }}>
                <header className={`pp-exp-head pp-bg-${COLORS[(i + 1) % COLORS.length]}`}>
                  <div>
                    <h3>{x.org}</h3>
                    <p>{x.role}</p>
                  </div>
                  <span className="pp-tag pp-tag-ink">{x.type}</span>
                </header>
                <div className="pp-exp-body">
                  <ul className="pp-points">
                    {x.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  <ul className="pp-tags">
                    {x.tags.map((t) => <li key={t} className="pp-tag">{t}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="projects" className="pp-wrap pp-section" aria-labelledby="projects-h">
          <Title n={3} id="projects-h">Projects</Title>
          <div className="pp-projects">
            {p.projects.map((pr, i) => (
              <article key={pr.name} className={`pp-project ${i % 2 ? 'flip' : ''}`} data-reveal>
                <div className={`pp-window pp-tilt pp-bg-${COLORS[(i * 2 + 2) % COLORS.length]}`} aria-hidden="true">
                  <div className="pp-window-bar">
                    <i /><i /><i />
                    <span>{pr.links[0] ? shortUrl(pr.links[0].url).split('/')[0] : pr.name.toLowerCase()}</span>
                  </div>
                  <div className="pp-window-body">
                    <span className="pp-window-title">{pr.name}</span>
                    <span className="pp-window-sub">{pr.tags.slice(0, 3).join(' · ')}</span>
                  </div>
                </div>
                <div className="pp-project-info">
                  <p className="pp-mono">Project {String(i + 1).padStart(2, '0')}{pr.featured ? ' · Featured' : ''}</p>
                  <h3>{pr.name}</h3>
                  <p className="pp-lead">{pr.summary}</p>
                  <ul className="pp-points">
                    {pr.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  <ul className="pp-tags">
                    {pr.tags.map((t) => <li key={t} className="pp-tag">{t}</li>)}
                  </ul>
                  <div className="pp-cta">
                    {pr.links.map((l, li) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className={`pp-btn pp-btn-sm pp-mag ${li ? 'pp-btn-paper' : 'pp-btn-ink'}`}>
                        {l.label} <Arrow />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="cp" className="pp-wrap pp-section" aria-labelledby="cp-h">
          <Title n={4} id="cp-h">Leaderboard</Title>
          <ol className="pp-board">
            {p.codingProfiles.map((c, i) => (
              <li
                key={c.platform}
                className="pp-row"
                data-reveal
                style={{ '--c': c.color, '--w': `${Math.min(100, ((Number(c.rating) || 0) / RATING_MAX) * 100)}%`, '--delay': `${i * 50}ms` }}
              >
                <span className="pp-row-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <a className="pp-row-name" href={c.url} target="_blank" rel="noreferrer">
                  <b><i aria-hidden="true" />{c.platform} <Arrow /></b>
                  <span className="pp-mono">@{c.handle}{c.highlights.length ? ` · ${c.highlights.join(' · ')}` : ''}</span>
                </a>
                <span className="pp-row-bar">
                  {c.rating && (
                    <span className="pp-meter" role="img" aria-label={`Rating ${c.rating} of ${RATING_MAX}`}>
                      <span />
                    </span>
                  )}
                </span>
                <span className="pp-row-rating">{c.rating ?? '—'}</span>
                <span className="pp-row-rank">{c.rank ? <span className="pp-tag">{c.rank}</span> : '—'}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="achievements" className="pp-wrap pp-section" aria-labelledby="ach-h">
          <Title n={5} id="ach-h">Achievements</Title>
          <ul className="pp-achs">
            {p.achievements.map((a, i) => (
              <li
                key={a.title}
                className={`pp-card pp-ach pp-bg-${COLORS[i % COLORS.length]}`}
                data-reveal
                style={{ '--r': `${TILTS[i % TILTS.length]}deg`, '--delay': `${(i % 4) * 60}ms` }}
              >
                <span className="pp-ach-n" aria-hidden="true">#{i + 1}</span>
                <h3>
                  {a.url ? (
                    <a href={a.url} target="_blank" rel="noreferrer">{a.title} <Arrow /></a>
                  ) : (
                    a.title
                  )}
                </h3>
                <p>{a.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="skills" className="pp-wrap pp-section" aria-labelledby="skills-h">
          <Title n={6} id="skills-h">Skills</Title>
          <div className="pp-skills">
            {p.skills.map((s, i) => (
              <div key={s.group} className="pp-skill-row" data-reveal style={{ '--c': `var(--${COLORS[i % COLORS.length]})` }}>
                <h3>{s.group}</h3>
                <ul>
                  {s.items.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="pp-contact" aria-labelledby="contact-h">
          <Marquee items={['Say hello', "Let's build", 'Open to work']} tone="lime" />
          <div className="pp-wrap pp-contact-grid">
            <div>
              <h2 id="contact-h">
                Let&apos;s <span className="pp-hl">talk.</span>
              </h2>
              <p className="pp-contact-copy">
                Open to internships, research collaborations and interesting engineering problems. Drop a message
                and I&apos;ll get back to you.
              </p>
              <div className="pp-contact-links">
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
          <footer className="pp-wrap pp-foot">
            <span>© {new Date().getFullYear()} {p.name}</span>
            <span className="pp-mono">made loud with React</span>
          </footer>
        </section>
      </main>
      <Switcher current="Pop" />
    </>
  );
}

function Contact() {
  const { form, update, submit, status, error, fieldErrors, reset } = useContactForm();

  if (status === 'sent') {
    return (
      <div className="pp-card pp-sent pp-bg-lime" role="status">
        <p className="pp-sent-big">Sent! ✺</p>
        <p>Thanks for reaching out — I&apos;ll reply soon.</p>
        <button className="pp-btn pp-btn-ink" onClick={reset}>Send another</button>
      </div>
    );
  }

  return (
    <form className="pp-card pp-form" onSubmit={submit} noValidate>
      <Field label="Name" name="name" value={form.name} onChange={update} error={fieldErrors.name} autoComplete="name" />
      <Field label="Email" name="email" type="email" value={form.email} onChange={update} error={fieldErrors.email} autoComplete="email" />
      <Field label="Subject (optional)" name="subject" value={form.subject} onChange={update} error={fieldErrors.subject} wide />
      <Field label="Message" name="message" value={form.message} onChange={update} error={fieldErrors.message} textarea wide />
      <input type="text" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      {status === 'error' && <p className="pp-error pp-wide" role="alert">{error}</p>}
      <button className="pp-btn pp-btn-lime pp-wide" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'} <Arrow />
      </button>
    </form>
  );
}

function Field({ label, name, error, textarea, wide, ...props }) {
  const id = `pp-${name}`;
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={wide ? 'pp-wide' : undefined}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={name} rows={textarea ? 5 : undefined} aria-invalid={!!error} {...props} />
      {error && <p className="pp-error">{error}</p>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
