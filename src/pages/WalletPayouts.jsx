import { getAdminPin } from '../lib/pin.js';
import React, { useCallback, useEffect, useState } from 'react';
import useAutoClear from '../xa/useAutoClear.js';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Play } from 'lucide-react';
import { supabase } from '../supabase.js';
import { peso, dateTime } from '../lib/format.js';
import { useToast } from '../components/Toast.jsx';
import '../styles/wallet-ui.css';

const call = async (fn, args = {}) => {
  const { data, error } = await supabase.rpc(fn, { p_code: getAdminPin(), ...args });
  if (error) throw error;
  return data;
};
const STATUSES = ['pending', 'processing', 'approved', 'rejected', 'completed'];
const METHOD = { gcash: 'GCash', maya: 'Maya', bank: 'Bank' };
const TABS = [['withdrawals', 'Withdrawals'], ['interest', 'Interest log'], ['growth', 'Balance growth'], ['txns', 'Transactions']];
const d8 = (i) => ({ '--d': Math.min(i, 8) });

function Num({ v }) {
  const t = Number(v) || 0;
  const [x, setX] = useState(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setX(t); return undefined; }
    let f; let s;
    const step = (n) => { s = s || n; const p = Math.min(1, (n - s) / 600); setX(t * (1 - Math.pow(1 - p, 3))); if (p < 1) f = requestAnimationFrame(step); };
    f = requestAnimationFrame(step);
    return () => cancelAnimationFrame(f);
  }, [t]);
  return <>{peso(x)}</>;
}
function Stat({ label, value, sub, i }) {
  return (
    <div className="wx-card wx-kpi wx-in" style={d8(i)}>
      <div className="wx-kl">{label}</div>
      <div className="wx-kv"><Num v={value} /></div>
      {sub && <div className="wx-ks">{sub}</div>}
    </div>
  );
}

export default function WalletPayouts() {
  const { show } = useToast();
  const [tab, setTab] = useState('withdrawals');
  const [sum, setSum] = useState(null);
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('');
  const [q, setQ] = useState('');
  useAutoClear(q, setQ);
  const [busy, setBusy] = useState(false);

  const loadSummary = useCallback(async () => {
    try { setSum(await call('admin_xwallet_summary')); } catch (e) { show?.(e.message, 'error'); }
  }, [show]);

  const loadRows = useCallback(async () => {
    try {
      const d = tab === 'withdrawals' ? await call('admin_withdrawals_list', { p_status: filter || null })
        : tab === 'interest' ? await call('admin_interest_log', { p_user: q || null })
        : tab === 'growth' ? await call('admin_wallet_growth', { p_user: q || null })
        : await call('admin_xwallet_txns', { p_kind: 'all' });
      setRows(Array.isArray(d) ? d : []);
    } catch (e) { setRows([]); show?.(e.message, 'error'); }
  }, [tab, filter, q, show]);

  useEffect(() => { loadSummary(); }, [loadSummary]);
  useEffect(() => { loadRows(); }, [loadRows]);
  useEffect(() => {
    const t = setInterval(() => { loadSummary(); loadRows(); }, 20000);
    return () => clearInterval(t);
  }, [loadSummary, loadRows]);

  const setStatus = async (w, status) => {
    let note = null;
    if (status === 'rejected') {
      note = window.prompt('Reason for rejection (shown to the user). The amount and fee will be refunded.', '');
      if (note === null) return;
    } else if (!window.confirm(`Mark ₱${w.amount} withdrawal as ${status}?`)) return;
    setBusy(true);
    try {
      await call('admin_withdrawal_set', { p_id: w.id, p_status: status, p_note: note });
      show?.(status === 'rejected' ? 'Rejected · refunded' : `Marked ${status}`, 'success');
      await Promise.all([loadRows(), loadSummary()]);
    } catch (e) { show?.(e.message, 'error'); }
    setBusy(false);
  };

  const runInterest = async () => {
    if (!window.confirm('Credit interest for all finished days not yet processed? Days already credited are skipped.')) return;
    setBusy(true);
    try { const r = await call('admin_run_interest'); show?.('Interest run done: ' + JSON.stringify(r).slice(0, 120), 'success'); await Promise.all([loadRows(), loadSummary()]); }
    catch (e) { show?.(e.message, 'error'); }
    setBusy(false);
  };

  const next = { pending: ['processing', 'approved', 'rejected'], processing: ['approved', 'completed', 'rejected'], approved: ['completed', 'rejected'] };
  const chart = (sum?.by_day || []).map(d => ({ day: String(d.day).slice(5), total: Number(d.total) }));
  const who = (r) => r.email || String(r.user_id).slice(0, 8);
  const heads = { interest: ['Day', 'User', 'Lowest balance', 'Rate', 'Interest', 'Credited'], growth: ['Day', 'User', 'Lowest', 'Closing', 'Interest'], txns: ['Date', 'User', 'Type', 'Amount', 'Note'] };

  return (
    <div className="wx">
      <div className="wx-top"><div>
        <h2>Withdrawals & Interest</h2>
        <p className="wx-sub">Finished withdrawals and the interest log are cleaned up automatically (see Data retention). Daily totals are kept.</p>
        <p className="wx-sub">Xwallet payouts, 1% fee and 1.5% p.a. daily interest</p>
      </div></div>
      <div className="wx-kpis">
        <Stat i={0} label="Total withdrawals" value={sum?.withdrawn_total} sub={`${sum?.requests ?? 0} requests · ${sum?.open_requests ?? 0} open`} />
        <Stat i={1} label="Paid out (completed)" value={sum?.withdrawn_paid} sub={`Awaiting: ${peso(sum?.withdrawn_pending)}`} />
        <Stat i={2} label="Fees collected (1%)" value={sum?.fees_collected} />
        <Stat i={3} label="Interest credited" value={sum?.interest_total} sub={`${sum?.interest_users ?? 0} users · last day ${peso(sum?.interest_today)}`} />
      </div>
      <div className="wx-card wx-ch">
        <div className="wx-chh">
          <b>Interest distributed per day (30d)</b>
          <button className="wx-btn" disabled={busy} onClick={runInterest}><Play size={14} aria-hidden="true" />Run pending interest</button>
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer>
            <LineChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EAEE" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B7280' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} width={50} />
              <Tooltip formatter={(v) => peso(v)} />
              <Line type="monotone" dataKey="total" stroke="#10B981" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="wx-chips" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={'wx-chip' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'withdrawals' && (
        <select className="wx-inp wx-fl" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Status filter">
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      )}
      {(tab === 'interest' || tab === 'growth') && (
        <input className="wx-inp wx-fl" value={q} onChange={e => setQ(e.target.value)} placeholder="Filter by email or user id" />
      )}
      {rows.length === 0 && <div className="wx-card wx-empty">No records.</div>}
      {tab === 'withdrawals' && rows.map((w, i) => (
        <div key={w.id} className="wx-card wx-w wx-in" style={d8(i)}>
          <div className="wx-wh">
            <div style={{ minWidth: 0 }}>
              <div className="wx-t">{w.email || w.user_id.slice(0, 8)}</div>
              <div className="wx-m">{dateTime(w.created_at)}</div>
            </div>
            <span className={'wx-b wx-' + w.status}>{w.status}</span>
          </div>
          <div className="wx-m" style={{ marginTop: 8 }}>{METHOD[w.method]}{w.bank_name ? ` · ${w.bank_name}` : ''}</div>
          <div><b>{w.account_name}</b> <code style={{ fontSize: 12 }}>{w.account_number}</code></div>
          <div className="wx-g3">
            <div><span>Debited</span><b>{peso(w.amount)}</b></div>
            <div><span>Fee</span><b>{peso(w.fee)}</b></div>
            <div><span>Send (99%)</span><b>{peso(w.net_amount)}</b></div>
          </div>
          {w.admin_note && <div className="wx-m">{w.admin_note}</div>}
          {(next[w.status] || []).length > 0 && (
            <div className="wx-act">
              {(next[w.status] || []).map(s => (
                <button key={s} disabled={busy} className={'wx-btn' + (s === 'rejected' ? ' dg' : '')} onClick={() => setStatus(w, s)}>{s}</button>
              ))}
            </div>
          )}
        </div>
      ))}
      {tab !== 'withdrawals' && rows.length > 0 && (
        <div className="wx-card wx-tw"><table className="wx-tb">
          <thead><tr>{heads[tab].map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {tab === 'interest' && rows.map(r => (
              <tr key={r.id}><td>{r.day}</td><td>{who(r)}</td><td>{peso(r.eligible_balance)}</td>
                <td>{(Number(r.rate_pa) * 100).toFixed(2)}%</td><td style={{ fontWeight: 700, color: '#059669' }}>+{peso(r.interest)}</td><td>{dateTime(r.created_at)}</td></tr>
            ))}
            {tab === 'growth' && rows.map(r => (
              <tr key={r.user_id + r.day}><td>{r.day}</td><td>{who(r)}</td><td>{peso(r.min_balance)}</td>
                <td>{peso(r.close_balance)}</td><td>{Number(r.interest) ? '+' + peso(r.interest) : '—'}</td></tr>
            ))}
            {tab === 'txns' && rows.map(r => (
              <tr key={r.id}><td>{dateTime(r.created_at)}</td><td>{who(r)}</td><td>{String(r.type).replace(/_/g, ' ')}</td>
                <td style={{ fontWeight: 700, color: Number(r.amount) >= 0 ? '#059669' : '#DC2626' }}>{peso(r.amount)}</td><td>{r.note || '—'}</td></tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
