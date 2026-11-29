import React, { useEffect, useRef } from 'react';

export default function DnSheet({ onClose, label, children }) {
  const panel = useRef(null);
  const drag = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') closeRef.current(); };
    document.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (panel.current) panel.current.focus();
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, []);

  const down = (e) => {
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (panel.current) panel.current.style.transition = 'none';
  };
  const move = (e) => {
    if (!drag.current || !panel.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.dy = dy;
    panel.current.style.transform = 'translateY(' + dy + 'px)';
  };
  const up = () => {
    if (!drag.current || !panel.current) return;
    const dy = drag.current.dy;
    drag.current = null;
    panel.current.style.transition = '';
    if (dy > 100) closeRef.current(); else panel.current.style.transform = '';
  };

  return (
    <div className="dn-sroot" role="presentation">
      <div className="dn-back" onClick={() => closeRef.current()} />
      <div className="dn-sheet" ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <div className="dn-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span className="dn-handle" />
        </div>
        <div className="dn-sbody">{children}</div>
      </div>
    </div>
  );
}
