import { getAdminPin } from '../lib/pin.js';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabase.js';
import { Link } from 'react-router-dom';
import { RotateCcw, Trash2, Search, ChevronRight, RefreshCw, Inbox } from 'lucide-react';
import '../styles/wallet-ui.css';

const call = async (fn, args = {}) => {
  const { data, error } = await supabase.rpc(fn, { p_code: getAdminPin(), ...args });
  if (error) throw error;
  return data;
};
const dt = (d) => new Date(d).toLocaleString();
const TABS = [['pins', 'PINs'], ['receipts', 'Receipts'], ['rewards', 'Review rewards']];
const ini = (s) => String(s || '?').replace('@', '').charAt(0).toUpperCase();
const d8 = (i) => ({ '--d': Math.min(i, 8) });

export default function WalletSecurity() {
  const [tab, setTab] = useState('pins');
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [upd, setUpd] = useState(null);
  const fns = { pins: 'admin_pin_list', receipts: 'admin_receipts_list', rewards: 'admin_review_rewards_list' };

  const load = useCallback(async () => {
    try { const d = await call(fns[tab], { p_limit: 150 }); setRows(Array.isArray(d) ? d : []); setErr(''); setUpd(new Date()); }
    catch (e) { setRows([]); setErr(e.message); }
  }, [tab]);
  useEffect(() => { setRows(null); load(); }, [load]);

  const reset = async (r) => {
    if (!window.confirm('Reset the Xwallet PIN of @' + (r.username || r.email) + '? They must set a new one.')) return;
    try { await call('admin_pin_reset', { p_user: r.user_id }); load(); } catch (e) { setErr(e.message); }
  };
  const del = async (r) => {
    if (!window.confirm('Delete receipt ' + r.receipt_no + '?')) return;
    try { await call('admin_receipt_delete', { p_id: r.id }); load(); } catch (e) { setErr(e.message); }
  };

  const shown = useMemo(() => {
    if (!rows || !q.trim()) return rows;
    const k = q.trim().toLowerCase();
    return rows.filter((r) => JSON.stringify([r.username, r.email, r.receipt_no, r.counterparty, r.kind, r.review_id]).toLowerCase().includes(k));
  }, [rows, q]);
  const idx = TABS.findIndex((t) => t[0] === tab);

  return (
    <div className="wx">
      <div className="wx-top">
        <div>
          <h2>Wallet Security</h2>
          <p className="wx-sub">Receipts and review rewards are cleaned up automatically (see Data retention).</p>
        </div>
        <div className="wx-upd"><RefreshCw size={12} aria-hidden="true" />{upd ? upd.toLocaleTimeString() : '...'}</div>
      </div>
      <div className="wx-seg" style={{ '--n': 3, '--i': idx }} role="tablist">
        <span className="wx-pill" />
        {TABS.map(([id, l]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>
        ))}
      </div>
      <Link to="/market-qa" className="wx-card wx-link">Market purchases <ChevronRight size={18} aria-hidden="true" /></Link>
      <input className="wx-inp wx-fl" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search" />
      {err && <div className="wx-err"><span>{err}</span><button className="wx-btn" onClick={load}>Retry</button></div>}
      {rows === null && <div aria-busy="true"><span style={{ position: 'absolute', left: -9999 }}>Loading…</span><div className="wx-sk" /><div className="wx-sk" /><div className="wx-sk" /></div>}
      {shown && shown.length === 0 && <div className="wx-empty"><Inbox size={28} aria-hidden="true" /><div>Nothing here yet.</div></div>}
      {shown && tab === 'pins' && shown.map((r, i) => {
        const locked = r.locked_until && new Date(r.locked_until) > new Date();
        return (
          <div key={r.user_id} className="wx-card wx-row wx-in" style={d8(i)}>
            <div className="wx-av">{ini(r.username)}</div>
            <div className="wx-bd">
              <div className="wx-t">@{r.username || '—'}</div>
              <div className="wx-m">{r.email}</div>
              <div className="wx-m">{locked ? 'LOCKED until ' + dt(r.locked_until) : 'Failed tries: ' + r.failed} · set {dt(r.updated_at)}</div>
            </div>
            <button className="wx-btn dg" onClick={() => reset(r)}><RotateCcw size={14} aria-hidden="true" />Reset PIN</button>
          </div>
        );
      })}
      {shown && tab === 'receipts' && shown.map((r, i) => (
        <div key={r.id} className="wx-card wx-row wx-in" style={d8(i)}>
          <div className="wx-bd">
            <div className="wx-t">{r.receipt_no} · {r.kind} · ₱{Number(r.total).toFixed(2)}</div>
            <div className="wx-m">@{r.username || '—'} → {r.counterparty || '—'} · fee ₱{Number(r.fee).toFixed(2)} · {dt(r.created_at)}</div>
          </div>
          <button className="wx-btn dg" onClick={() => del(r)}><Trash2 size={14} aria-hidden="true" />Delete</button>
        </div>
      ))}
      {shown && tab === 'rewards' && shown.map((r, i) => (
        <div key={i} className="wx-card wx-row wx-in" style={d8(i)}>
          <div className="wx-av">{ini(r.username)}</div>
          <div className="wx-bd">
            <div className="wx-t">@{r.username || '—'} earned ₱{Number(r.amount).toFixed(2)}</div>
            <div className="wx-m">review {String(r.review_id).slice(0, 8)} · {dt(r.created_at)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
