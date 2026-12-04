// Floating pill for switching between the site's designs. Styled inline so it looks
// the same on every design and depends on none of their CSS.
//
// MAIN is the design served at "/" (see the <script> in frontend/index.html).
// Every other design lives at its own path.
import { useEffect, useState } from 'react';

const MAIN = 'aurora';

const DESIGNS = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'pop', label: 'Pop' },
  { id: 'prism', label: 'Prism' },
  { id: 'cosmos', label: 'Cosmos' },
  { id: 'classic', label: 'Classic' },
].map((d) => ({ ...d, href: d.id === MAIN ? '/' : `/${d.id}/` }));

function useNarrow() {
  const query = '(max-width: 480px)';
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

export default function Switcher({ current, bottom = 16 }) {
  const narrow = useNarrow();
  return (
    <nav
      aria-label="Choose a design"
      style={{
        position: 'fixed',
        right: narrow ? '50%' : 16,
        transform: narrow ? 'translateX(50%)' : undefined,
        bottom,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        maxWidth: 'calc(100vw - 16px)',
        padding: 4,
        borderRadius: 999,
        border: '1px solid rgba(255,255,255,.12)',
        background: 'rgba(18,18,22,.88)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        boxShadow: '0 8px 28px rgba(0,0,0,.3)',
        font: `500 ${narrow ? 12 : 12.5}px/1 system-ui, -apple-system, sans-serif`,
        whiteSpace: 'nowrap',
      }}
    >
      {!narrow && (
        <span aria-hidden="true" style={{ padding: '0 6px 0 10px', color: '#8a8a96', fontSize: 11, letterSpacing: '.06em' }}>
          DESIGN
        </span>
      )}
      {DESIGNS.map((d) => {
        const active = d.label === current;
        return (
          <a
            key={d.id}
            href={d.href}
            aria-current={active ? 'page' : undefined}
            style={{
              padding: narrow ? '8px 9px' : '8px 12px',
              borderRadius: 999,
              textDecoration: 'none',
              color: active ? '#111' : '#e8e8ee',
              background: active ? '#fff' : 'transparent',
              transition: 'background .2s',
            }}
          >
            {d.label}
          </a>
        );
      })}
    </nav>
  );
}
