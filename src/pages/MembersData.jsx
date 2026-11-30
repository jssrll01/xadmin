import { getAdminPin } from '../lib/pin.js';
import React, { useCallback, useEffect, useState } from 'react';
import useAutoClear from '../xa/useAutoClear.js';
import { supabase } from '../supabase.js';
import { dateTime } from '../lib/format.js';
import '../styles/members-ui.css';

const call = async (fn, args = {}) => {
  const { data, error } = await supabase.rpc(fn, { p_code: getAdminPin(), ...args });
  if (error) throw error;
  return data;
};
const card = { background: 'var(--surface)', borderRadius: 16, padding: 12, marginBottom: 10, boxShadow: 'none', border: '1px solid var(--border)' };
const sm = { padding: '4px 10px', fontSize: 11 };
const inp = { padding: 8, borderRadius: 10, minWidth: 150 };
const sk = { height: 80, borderRadius: 16, marginBottom: 10, background: 'rgba(148,163,184,.3)', animation: 'xsk 1.2s ease-in-out infinite' };

export default function MembersData() {
  const [tab, setTab] = useState('follows');
  const [q, setQ] = useState('');
  useAutoClear(q, setQ);
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ a: '', b: '' });

  const load = useCallback(async () => {
    try {
      const fn = { follows: 'admin_follows_list', photos: 'admin_avatars_list' }[tab];
      const d = await call(fn, { p_q: q || null });
      setRows(Array.isArray(d) ? d : []); setErr('');
    } catch (e) { setRows([]); setErr(e.message); }
  }, [tab, q]);
  useEffect(() => { setRows(null); const h = setTimeout(load, 250); return () => clearTimeout(h); }, [load]);

  const act = async (fn, args, ask) => {
    if (ask && !window.confirm(ask)) return false;
    setBusy(true);
    try { await call(fn, args); await load(); setErr(''); setBusy(false); return true; }
    catch (e) { setErr(e.message); setBusy(false); return false; }
  };

  return (
    <div className="mu-ui mu-md" style={{ padding: 16 }}>
      <style>{'@keyframes xsk{0%,100%{opacity:.4}50%{opacity:1}}'}</style>
      <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 12px' }}>Members Data</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {[['follows', 'Follows'], ['photos', 'Profile photos']].map(([id, l]) => (
          <button key={id} className="neu-btn" onClick={() => setTab(id)} style={{ padding: '8px 14px', fontWeight: 700, opacity: tab === id ? 1 : .6, outline: tab === id ? '2px solid #2563EB' : 'none' }}>{l}</button>
        ))}
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search username" style={inp} />
      </div>
      {err && <p style={{ color: '#DC2626' }}>{err}</p>}

      {tab === 'follows' && (
        <div style={{ ...card, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input value={f.a} onChange={e => setF({ ...f, a: e.target.value })} placeholder="Follower @username" style={inp} />
          <span>follows</span>
          <input value={f.b} onChange={e => setF({ ...f, b: e.target.value })} placeholder="Creator @username" style={inp} />
          <button className="neu-btn" style={{ padding: '8px 14px' }} disabled={busy || !f.a || !f.b} onClick={async () => { if (await act('admin_follow_add', { p_user: f.a, p_creator: f.b })) setF({ a: '', b: '' }); }}>Add follow</button>
        </div>
      )}

      {!rows && [0, 1, 2].map(i => <div key={i} style={sk} />)}
      {rows && rows.length === 0 && <div style={{ ...card, textAlign: 'center', color: 'var(--text-dim)' }}>No records.</div>}

      {tab === 'follows' && rows && rows.map(r => (
        <div key={r.user_id + r.creator_id} style={{ ...card, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ flex: 1 }}><b>@{r.follower}</b> → <b>@{r.creator}</b><br /><small style={{ color: 'var(--text-dim)' }}>{dateTime(r.created_at)}</small></span>
          <button className="neu-btn" style={{ ...sm, color: '#DC2626' }} disabled={busy} onClick={() => act('admin_follow_delete', { p_user: r.user_id, p_creator: r.creator_id }, 'Remove this follow?')}>remove</button>
        </div>
      ))}

      {tab === 'photos' && rows && rows.map(p => (
        <div key={p.user_id} style={{ ...card, display: 'flex', gap: 12, alignItems: 'center' }}>
          <img src={p.avatar_url} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
          <span style={{ flex: 1, fontWeight: 800 }}>@{p.username}</span>
          <button className="neu-btn" style={sm} disabled={busy} onClick={() => { const u = window.prompt('New photo URL:', p.avatar_url); if (u) act('admin_avatar_set', { p_user: p.user_id, p_url: u }); }}>change URL</button>
          <button className="neu-btn" style={{ ...sm, color: '#DC2626' }} disabled={busy} onClick={() => act('admin_avatar_set', { p_user: p.user_id, p_url: '' }, 'Remove this photo?')}>remove</button>
        </div>
      ))}
    </div>
  );
}
