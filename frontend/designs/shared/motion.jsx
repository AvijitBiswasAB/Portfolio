// Motion helpers shared by the designs: scroll reveal and count-up numbers.
// Both respect prefers-reduced-motion and fall back to showing everything.
import { useEffect, useRef, useState } from 'react';

const SR_ONLY = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };

export const reducedMotion =() => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Adds `.in` to every [data-reveal] element as it scrolls into view.
// `rootClass` goes on <html> so CSS only hides elements once JS is running.
export function useReveal(ready, rootClass) {
  useEffect(() => {
    if (!ready) return;
    const els = document.querySelectorAll('[data-reveal]:not(.in)');
    if (!('IntersectionObserver' in window) || reducedMotion()) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    document.documentElement.classList.add(rootClass);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        }),
      { rootMargin: '0px 0px -6% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready, rootClass]);
}

// Counts "4,000+" up from 0 when it first becomes visible. Non-numeric values render as-is.
export function CountUp({ value }) {
  const m = /^([\d,]+)(.*)$/.exec(value);
  const target = m ? Number(m[1].replace(/,/g, '')) : null;
  const [n, setN] = useState(target);
  const ref = useRef(null);

  useEffect(() => {
    if (target === null || reducedMotion() || !('IntersectionObserver' in window)) return;
    setN(0);
    let raf;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1400);
        setN(Math.round(target * (1 - (1 - k) ** 3)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  if (target === null) return <span ref={ref}>{value}</span>;
  const shown = value.includes(',') ? n.toLocaleString('en-US') : String(n);
  return (
    <span ref={ref}>
      <span style={SR_ONLY}>{value}</span>
      <span aria-hidden="true">
        {shown}
        {m[2]}
      </span>
    </span>
  );
}
