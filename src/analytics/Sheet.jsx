import React, { useEffect, useRef } from 'react';

export default function Sheet({ open, onClose, title, children }) {
  const panel = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (panel.current) panel.current.focus();
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [open, onClose]);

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
    if (dy > 100) onClose(); else panel.current.style.transform = '';
  };

  if (!open) return null;
  return (
    <div className="sh-root" role="presentation">
      <div className="sh-back" onClick={onClose} />
      <div className="sh-panel" ref={panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <div className="sh-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span className="sh-handle" />
          <div className="sh-title">{title}</div>
        </div>
        <div className="sh-body">{children}</div>
      </div>
    </div>
  );
}
