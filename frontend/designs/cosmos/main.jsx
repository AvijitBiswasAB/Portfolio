// Design: "Cosmos" — dark space / mission-control. Canvas starfield with parallax, twinkle and
// shooting stars, a ringed planet with orbiting moons, typewriter roles, HUD panels,
// and an orbit map where each coding platform is a planet (higher rating = closer orbit).
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { shortUrl, useContactForm, useProfile } from '../shared/data.js';
import { CountUp, reducedMotion, useReveal } from '../shared/motion.jsx';
import Switcher from '../shared/Switcher.jsx';
import './cosmos.css';

const NAV = [
  ['log', 'Missions'],
  ['projects', 'Launches'],
  ['orbit', 'Orbits'],
  ['skills', 'Systems'],
];

// ---------- starfield ----------
function Starfield() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = reducedMotion();
    let w = 0;
    let h = 0;
    let stars = [];
    let raf = 0;
    let mx = 0;
    let my = 0;
    let shooting = null;

    const draw = (t = 0) => {
      ctx.clearRect(0, 0, w, h);
      const sy = window.scrollY;
      for (const s of stars) {
        const x = (((s.x + mx * s.z * 24) % w) + w) % w;
        const y = (((s.y + my * s.z * 16 - sy * s.z * 0.18) % h) + h) % h;
        const twinkle = still ? 1 : 0.55 + 0.45 * Math.sin(s.tw + t * 0.0016 * (0.4 + s.z));
        ctx.globalAlpha = Math.max(0.08, twinkle * (0.25 + s.z * 0.75));
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (shooting) {
        const { x, y, life } = shooting;
        const a = 1 - life / 60;
        const g = ctx.createLinearGradient(x, y, x + 120, y - 50);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(1, 'rgba(124,246,255,0)');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 120, y - 50);
        ctx.stroke();
        shooting.x -= 13;
        shooting.y += 5.4;
        shooting.life += 1;
        if (shooting.life > 60) shooting = null;
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(700, Math.round((w * h) / 2400));
      stars = Array.from({ length: n }, () => {
        const z = Math.random() ** 1.6 * 0.9 + 0.1;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: z * 1.5 + 0.2,
          tw: Math.random() * Math.PI * 2,
          hue: z > 0.8 ? (Math.random() < 0.5 ? '#bfe6ff' : '#ffe2b8') : '#ffffff',
        };
      });
      if (still) draw();
    };

    const loop = (t) => {
      if (!shooting && Math.random() < 0.0035) {
        shooting = { x: w * (0.35 + Math.random() * 0.65), y: h * Math.random() * 0.45, life: 0 };
      }
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e) => {
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
    };

    const onScroll = () => draw();

    resize();
    window.addEventListener('resize', resize);
    if (still) {
      window.addEventListener('scroll', onScroll, { passive: true });
    } else {
      window.addEventListener('pointermove', onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} className="cs-stars" aria-hidden="true" />;
}

// ---------- small components ----------
function Typewriter({ items }) {
  const [txt, setTxt] = useState(() => (reducedMotion() ? items[0] : ''));
  useEffect(() => {
    if (reducedMotion()) return;
    let i = 0;
    let n = 0;
    let deleting = false;
    let timer;
    const step = () => {
      const full = items[i];
      if (!deleting) {
        n += 1;
        setTxt(full.slice(0, n));
        if (n === full.length) {
          deleting = true;
          timer = setTimeout(step, 1900);
          return;
        }
        timer = setTimeout(step, 60);
      } else {
        n -= 1;
        setTxt(full.slice(0, n));
        if (n === 0) {
          deleting = false;
          i = (i + 1) % items.length;
          timer = setTimeout(step, 380);
          return;
        }
        timer = setTimeout(step, 28);
      }
    };
    timer = setTimeout(step, 900);
    return () => clearTimeout(timer);
  }, [items.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <span className="cs-sr">{items.join(', ')}</span>
      <span aria-hidden="true">
        {txt}
        <i className="cs-caret" />
      </span>
    </>
  );
}

function Heading({ n, id, title, sub }) {
  return (
    <header className="cs-head" data-reveal>
      <p className="cs-code">[{String(n).padStart(2, '0')}] {sub}</p>
      <h2 id={id}>{title}</h2>
    </header>
  );
}

function Planet({ hue, size = 120, ring = true }) {
  return (
    <span className="cs-mini" style={{ '--hue': hue, '--s': `${size}px` }} aria-hidden="true">
      {ring && <i className="cs-mini-ring back" />}
      <i className="cs-mini-body" />
      {ring && <i className="cs-mini-ring front" />}
    </span>
  );
}

// ---------- orbit map ----------
function OrbitMap({ profiles, initials }) {
  const [active, setActive] = useState(null);
  // Highest rating gets the innermost orbit; unrated platforms go outside.
  const order = [...profiles].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  const n = order.length;

  return (
    <div className="cs-orbit-layout">
      <div className="cs-system" role="img" aria-label={`Orbit map of ${n} coding platforms; higher rating orbits closer to the center`}>
        <div className="cs-sun" aria-hidden="true">{initials}</div>
        {order.map((c, i) => {
          const size = 30 + (i * 60) / Math.max(1, n - 1); // % of the map (30%–90%)
          const dur = 26 + i * 9;
          return (
            <div
              key={c.platform}
              className={`cs-orb ${active === c.platform ? 'on' : ''}`}
              style={{ '--size': `${size}%`, '--dur': `${dur}s`, '--delay': `${-(dur * i) / n - i * 3}s`, '--c': c.color }}
              aria-hidden="true"
            >
              <span className="cs-world">
                <i />
                {/* zero-size pivot at the planet's center that spins the other way, keeping the label upright */}
                <span className="cs-pivot">
                  <b>{c.platform}</b>
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <ol className="cs-legend">
        {order.map((c, i) => (
          <li
            key={c.platform}
            style={{ '--c': c.color, '--delay': `${i * 60}ms` }}
            data-reveal
            onPointerEnter={() => setActive(c.platform)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(c.platform)}
            onBlur={() => setActive(null)}
          >
            <a href={c.url} target="_blank" rel="noreferrer" className={active === c.platform ? 'on' : ''}>
              <span className="cs-legend-orbit" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="cs-legend-main">
                <b><i aria-hidden="true" />{c.platform} ↗</b>
                <span className="cs-mono cs-dim">@{c.handle}{c.highlights.length ? ` · ${c.highlights.join(' · ')}` : ''}</span>
              </span>
              <span className="cs-legend-val">
                <b>{c.rating ?? '—'}</b>
                {c.rank && <span className="cs-tag">{c.rank}</span>}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---------- app ----------
function App() {
  const { profile, error, reload } = useProfile();
  useReveal(!!profile, 'cs-js');

  if (error) {
    return (
      <main className="cs-state">
        <Starfield />
        <div className="cs-hud cs-state-card">
          <p className="cs-code">SIGNAL LOST</p>
          <p>{error}</p>
          <button className="cs-btn cs-btn-primary" onClick={reload}>Retry link</button>
        </div>
      </main>
    );
  }
  if (!profile) {
    return (
      <main className="cs-state">
        <Starfield />
        <p className="cs-code cs-blink">ESTABLISHING LINK…</p>
      </main>
    );
  }

  const p = profile;
  const initials = p.name.split(' ').map((w) => w[0]).join('');
  const roles = p.headline.split(' · ');

  return (
    <>
      <Starfield />
      <div className="cs-nebula" aria-hidden="true" />

      <header className="cs-nav">
        <a href="#top" className="cs-brand">
          <span className="cs-brand-dot" aria-hidden="true" />
          {initials}
          <span className="cs-dim"> {'// mission control'}</span>
        </a>
        <nav aria-label="Main">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </nav>
        <a href="#contact" className="cs-btn cs-btn-primary cs-btn-sm">Open comms</a>
      </header>

      <main id="top">
        <section className="cs-hero cs-wrap" aria-labelledby="hero-h">
          <div className="cs-hero-copy">
            <p className="cs-code cs-signal">
              <i aria-hidden="true" /> INCOMING TRANSMISSION · EARTH / {p.location.toUpperCase()}
            </p>
            <h1 id="hero-h">{p.name}</h1>
            <p className="cs-type">
              <span className="cs-dim">&gt; </span>
              <Typewriter items={roles} />
            </p>
            <p className="cs-lede">{p.tagline}</p>
            <div className="cs-cta">
              <a href="#projects" className="cs-btn cs-btn-primary">Launch projects →</a>
              <a href="#contact" className="cs-btn cs-btn-ghost">Open comms</a>
              {p.socials.github && (
                <a href={p.socials.github} className="cs-btn cs-btn-ghost" target="_blank" rel="noreferrer">GitHub ↗</a>
              )}
            </div>
          </div>

          <div className="cs-planet-stage" aria-hidden="true">
            <div className="cs-orbit-ring o1"><i className="cs-moon" /></div>
            <div className="cs-orbit-ring o2"><i className="cs-moon m2" /></div>
            <div className="cs-planet">
              <i className="cs-ring back" />
              <i className="cs-planet-body" />
              <i className="cs-ring front" />
            </div>
            <span className="cs-coord c1">SECTOR · {p.education[0].short.toUpperCase()}</span>
            <span className="cs-coord c2">STATUS · OPEN TO WORK</span>
          </div>
        </section>

        <section className="cs-wrap" aria-label="Telemetry">
          <dl className="cs-telemetry">
            {p.stats.map((s, i) => (
              <div key={s.label} className="cs-hud cs-stat" data-reveal style={{ '--delay': `${i * 80}ms` }}>
                <dt className="cs-code">{s.label}</dt>
                <dd>
                  <CountUp value={s.value} />
                </dd>
                {s.note && <span className="cs-tag">{s.note}</span>}
                <span className="cs-stat-bar" aria-hidden="true" />
              </div>
            ))}
          </dl>
        </section>

        <section id="training" className="cs-section cs-wrap" aria-labelledby="edu-h">
          <Heading n={1} id="edu-h" title="Training" sub="EDUCATION" />
          <div className="cs-edu">
            {p.education.map((e, i) => (
              <article key={e.school} className="cs-hud cs-edu-card" data-reveal style={{ '--delay': `${i * 90}ms` }}>
                <Planet hue={i ? 200 : 265} size={64} ring={false} />
                <div>
                  <p className="cs-code">{e.period}</p>
                  <h3>{e.school}</h3>
                  <p>{e.degree}</p>
                  <p className="cs-dim">{e.field}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="log" className="cs-section cs-wrap" aria-labelledby="log-h">
          <Heading n={2} id="log-h" title="Mission log" sub="EXPERIENCE" />
          <ol className="cs-log">
            {p.experience.map((x, i) => (
              <li key={x.role} data-reveal>
                <article className="cs-hud cs-mission">
                  <header>
                    <p className="cs-code">MISSION {String(i + 1).padStart(2, '0')} · {x.type.toUpperCase()}</p>
                    <h3>{x.org}</h3>
                    <p className="cs-role">{x.role}</p>
                  </header>
                  <ul className="cs-points">
                    {x.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  <ul className="cs-tags">
                    {x.tags.map((t) => <li key={t} className="cs-tag">{t}</li>)}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="cs-section cs-wrap" aria-labelledby="proj-h">
          <Heading n={3} id="proj-h" title="Launches" sub="PROJECTS" />
          <div className="cs-launches">
            {p.projects.map((pr, i) => (
              <article key={pr.name} className="cs-hud cs-launch" data-reveal style={{ '--delay': `${i * 100}ms` }}>
                <div className="cs-launch-art">
                  <Planet hue={[280, 190, 30, 330][i % 4]} size={130} />
                  <span className="cs-code cs-launch-status">
                    <i aria-hidden="true" /> {pr.featured ? 'IN ORBIT · FEATURED' : 'IN ORBIT'}
                  </span>
                </div>
                <h3>{pr.name}</h3>
                <p className="cs-dim">{pr.summary}</p>
                <ul className="cs-points">
                  {pr.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
                <ul className="cs-tags">
                  {pr.tags.map((t) => <li key={t} className="cs-tag">{t}</li>)}
                </ul>
                <div className="cs-links">
                  {pr.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noreferrer">→ {l.label}</a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="orbit" className="cs-section cs-wrap" aria-labelledby="orbit-h">
          <Heading n={4} id="orbit-h" title="Orbits" sub="COMPETITIVE PROGRAMMING" />
          <OrbitMap profiles={p.codingProfiles} initials={initials} />
        </section>

        <section id="achievements" className="cs-section cs-wrap" aria-labelledby="ach-h">
          <Heading n={5} id="ach-h" title="Star chart" sub="ACHIEVEMENTS" />
          <ul className="cs-stars-grid">
            {p.achievements.map((a, i) => (
              <li key={a.title} className="cs-hud cs-star" data-reveal style={{ '--delay': `${(i % 4) * 60}ms` }}>
                <span className="cs-star-icon" aria-hidden="true">✦</span>
                <h3>{a.url ? <a href={a.url} target="_blank" rel="noreferrer">{a.title} ↗</a> : a.title}</h3>
                <p className="cs-dim">{a.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="skills" className="cs-section cs-wrap" aria-labelledby="skills-h">
          <Heading n={6} id="skills-h" title="Onboard systems" sub="SKILLS" />
          <div className="cs-systems">
            {p.skills.map((s, i) => (
              <div key={s.group} className="cs-hud cs-sys" data-reveal style={{ '--delay': `${(i % 3) * 70}ms` }}>
                <p className="cs-code">
                  <i className="cs-led" aria-hidden="true" /> {s.group.toUpperCase()} <span className="cs-dim">· ONLINE</span>
                </p>
                <ul className="cs-tags">
                  {s.items.map((t) => <li key={t} className="cs-tag cs-tag-sys">{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="cs-section cs-wrap" aria-labelledby="contact-h">
          <div className="cs-hud cs-comms" data-reveal>
            <div>
              <p className="cs-code cs-signal"><i aria-hidden="true" /> CHANNEL OPEN</p>
              <h2 id="contact-h">Send a transmission</h2>
              <p className="cs-dim cs-comms-copy">
                Open to internships, research collaborations and interesting engineering problems. Drop a message
                and I&apos;ll get back to you.
              </p>
              <div className="cs-comms-links">
                {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
                {p.socials.github && <a href={p.socials.github} target="_blank" rel="noreferrer">{shortUrl(p.socials.github)} ↗</a>}
                {p.socials.linkedin && <a href={p.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
              </div>
              <div className="cs-bars" aria-hidden="true"><i /><i /><i /><i /><i /></div>
            </div>
            <Contact />
          </div>
        </section>
      </main>

      <footer className="cs-wrap cs-foot">
        <span>© {new Date().getFullYear()} {p.name}</span>
        <span className="cs-code">SIGNAL ORIGIN: EARTH · {p.location.toUpperCase()}</span>
      </footer>
      <Switcher current="Cosmos" />
    </>
  );
}

function Contact() {
  const { form, update, submit, status, error, fieldErrors, reset } = useContactForm();

  if (status === 'sent') {
    return (
      <div className="cs-sent" role="status">
        <p className="cs-code cs-ok">● TRANSMISSION RECEIVED</p>
        <h3>Message sent.</h3>
        <p className="cs-dim">Thanks for reaching out — I&apos;ll reply soon.</p>
        <button className="cs-btn cs-btn-ghost" onClick={reset}>Send another</button>
      </div>
    );
  }

  return (
    <form className="cs-form" onSubmit={submit} noValidate>
      <Field label="Callsign (name)" name="name" value={form.name} onChange={update} error={fieldErrors.name} autoComplete="name" />
      <Field label="Return frequency (email)" name="email" type="email" value={form.email} onChange={update} error={fieldErrors.email} autoComplete="email" />
      <Field label="Subject" name="subject" value={form.subject} onChange={update} error={fieldErrors.subject} placeholder="Optional" wide />
      <Field label="Message" name="message" value={form.message} onChange={update} error={fieldErrors.message} textarea wide />
      <input type="text" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      {status === 'error' && <p className="cs-error cs-wide" role="alert">⚠ {error}</p>}
      <button className="cs-btn cs-btn-primary cs-wide" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Transmitting…' : 'Transmit →'}
      </button>
    </form>
  );
}

function Field({ label, name, error, textarea, wide, ...props }) {
  const id = `cs-${name}`;
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={`cs-field ${wide ? 'cs-wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={name} rows={textarea ? 5 : undefined} aria-invalid={!!error} {...props} />
      {error && <p className="cs-error">{error}</p>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
