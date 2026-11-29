import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

// Same API and aria as xa/ui/Tabs: tabs = [[id, label, count?]]
export default function SlideTabs({ tabs, value, onChange, label = 'Sections' }) {
  const wrap = useRef(null);
  const sent = useRef(null);
  const [ind, setInd] = useState({ x: 0, w: 0, ready: false, anim: false });
  const [stuck, setStuck] = useState(false);
  const n = tabs.length;

  const measure = useCallback(() => {
    const root = wrap.current;
    const el = root && root.querySelector('button[aria-selected="true"]');
    if (!el) return;
    setInd((p) => ({ x: el.offsetLeft, w: el.offsetWidth, ready: true, anim: p.ready }));
    root.scrollLeft = Math.max(0, el.offsetLeft - 24);
  }, []);

  useLayoutEffect(() => { measure(); }, [value, n, measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  useEffect(() => {
    const el = sent.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKey = (e, i) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const k = (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    onChange(tabs[k][0]);
    const el = e.currentTarget.parentElement.children[k];
    if (el) el.focus();
  };

  return (
    <>
      <div ref={sent} className="st-sentinel" aria-hidden="true" />
      <div className={'st-bar' + (stuck ? ' stuck' : '')}>
        <div className="st-tabs" role="tablist" aria-label={label} ref={wrap}>
          {tabs.map(([id, text, count], i) => (
            <button key={id} type="button" role="tab" aria-selected={value === id} tabIndex={value === id ? 0 : -1}
              className={value === id ? 'on' : ''} onClick={() => onChange(id)} onKeyDown={(e) => onKey(e, i)}>
              {text}{count != null ? <small>{count}</small> : null}
            </button>
          ))}
          <span className={'st-ind' + (ind.anim ? ' go' : '')} aria-hidden="true"
            style={{ width: ind.w, transform: 'translateX(' + ind.x + 'px)', opacity: ind.ready ? 1 : 0 }} />
        </div>
      </div>
    </>
  );
}
