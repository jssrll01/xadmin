import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adm } from './db.js';
import { SkRows, EmptyState, useXaToast } from './Kit.jsx';

const when = (d) => new Date(d).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function DigitalSales() {
  const { push } = useXaToast();
  const [rows, setRows] = useState(null);
  useEffect(() => {
    adm('admin_digital_purchases', { p_limit: 200 }).then(setRows).catch((e) => { push(e.message, 'error'); setRows([]); });
  }, [push]);
  const total = (rows || []).reduce((s, r) => s + (Number(r.price) || 0), 0);
  return (
    <div style={{ padding: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, margin: 0 }}>Digital Purchases</h2>
        <Link to="/xf-digital" className="neu-btn" style={{ marginLeft: 'auto' }}>Files</Link>
      </div>
      {rows && rows.length > 0 && (
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 8 }}>
          {rows.length} purchases shown · ₱{total.toLocaleString()} total
        </div>
      )}
      <div className="neu-card" style={{ padding: 8 }}>
        {rows === null && <SkRows rows={4} cols={3} />}
        {rows && rows.length === 0 && <EmptyState title="No purchases yet" hint="Bought files appear here." />}
        {rows && rows.map((r, i) => (
          <div key={r.id} style={{ padding: '11px 8px', borderTop: i ? '1px solid var(--border)' : 'none' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title || 'Deleted file'}</div>
              <div style={{ fontWeight: 800 }}>₱{Number(r.price).toLocaleString()}</div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{r.buyer || String(r.user_id).slice(0, 8)} · {when(r.created_at)} · {r.ref}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
