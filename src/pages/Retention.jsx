import React, { useCallback, useEffect, useState } from 'react';
import { adm } from '../xa/db.js';
import { useToast } from '../components/Toast.jsx';
import { SkRows } from '../xa/Kit.jsx';
import { dateTime } from '../lib/format.js';
import { card, muted, inp } from '../tw/pages.jsx';

const NAMES = { xwallet_txns: 'Wallet transactions', xwallet_receipts: 'Wallet receipts', review_rewards: 'Review rewards', xwallet_withdrawals: 'Finished withdrawals', xwallet_interest_log: 'Interest log', xwallet_daily_stats: 'Daily balance stats', xcards: 'Used Xcards', notifications: 'Notifications', adm_sessions: 'Admin sessions' };
const nameOf = (k) => NAMES[k.replace(/^retention_(days|hours)_/, '')] || k;
const btn = { padding: '8px 14px', borderRadius: 10, border: 0, fontSize: 13, cursor: 'pointer', fontWeight: 600 };

export default function Retention() {
  const { show } = useToast();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState({});
  const [ask, setAsk] = useState(null);
  const [typed, setTyped] = useState('');
  const [out, setOut] = useState(null);
  const load = useCallback(async () => { try { setD(await adm('admin_retention_get')); setErr(''); } catch (e) { setErr(e.message); } }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (k, v) => {
    setBusy(true);
    try {
      await adm('admin_retention_set', { p_key: k, p_value: String(v) });
      show?.('Saved', 'success');
      setEdit((e) => { const x = { ...e }; delete x[k]; return x; });
      await load();
    } catch (e) { show?.(e.message, 'error'); }
    setBusy(false);
  };
  const run = async (dry) => {
    setBusy(true);
    try {
      const r = await adm('admin_retention_run', { p_dry: dry });
      setOut(r);
      if (r && r.error) show?.(r.error, 'error');
      await load();
    } catch (e) { show?.(e.message, 'error'); }
    setBusy(false);
  };
  const confirm = async () => {
    const a = ask; setAsk(null); setTyped('');
    if (a === 'run') await run(false); else await save('retention_dry_run', 'false');
  };

  if (err) return <div style={{ ...card, color: '#DC2626' }}>{err}</div>;
  if (!d) return <SkRows rows={6} cols={3} />;
  const s = d.settings || {};
  const on = s.retention_enabled === 'true';
  const dry = s.retention_dry_run !== 'false';
  const keys = Object.keys(s).filter((k) => /^retention_(days|hours)_/.test(k)).sort();
  const mode = !on ? 'OFF: the hourly job does nothing' : dry ? 'COUNTING ONLY: nothing is deleted' : 'DELETING: old rows are removed every hour';

  return (
    <div>
      <h2 style={{ margin: '0 0 4px' }}>Data retention</h2>
      <div style={{ ...muted, marginBottom: 12 }}>Hourly cleanup of old wallet, notification and session data. Daily totals are kept so charts survive.</div>
      <div style={{ ...card, fontSize: 14 }}>
        <b style={{ color: !on ? '#8a93a3' : dry ? '#F59E0B' : '#DC2626' }}>{mode}</b>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <button style={btn} disabled={busy} onClick={() => save('retention_enabled', on ? 'false' : 'true')}>{on ? 'Switch OFF (kill switch)' : 'Switch ON'}</button>
          {on && dry && <button style={btn} disabled={busy} onClick={() => { setAsk('live'); setTyped(''); }}>Allow real deletes</button>}
          {on && !dry && <button style={btn} disabled={busy} onClick={() => save('retention_dry_run', 'true')}>Back to counting only</button>}
          <button style={btn} disabled={busy} onClick={() => run(true)}>Dry run now</button>
          <button style={{ ...btn, color: '#DC2626' }} disabled={busy || !on || dry} onClick={() => { setAsk('run'); setTyped(''); }}>Run now (deletes)</button>
        </div>
        <div style={{ ...muted, marginTop: 8 }}>The first real run also copies every deleted row into a backup kept 30 days. It includes withdrawal account numbers.</div>
      </div>
      {ask && (
        <div style={{ ...card, border: '1px solid #DC2626' }}>
          <div style={{ fontSize: 13, marginBottom: 8 }}>{ask === 'run' ? 'This deletes old rows now.' : 'Hourly runs will delete old rows for real.'} Type DELETE to confirm.</div>
          <input style={inp} value={typed} onChange={(e) => setTyped(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button style={btn} onClick={() => { setAsk(null); setTyped(''); }}>Cancel</button>
            <button style={{ ...btn, color: '#DC2626' }} disabled={typed !== 'DELETE' || busy} onClick={confirm}>Confirm</button>
          </div>
        </div>
      )}
      {out && <div style={{ ...card, fontSize: 13 }}>Last result: <code>{JSON.stringify(out.counts || out)}</code></div>}
      <div style={card}>
        <b style={{ fontSize: 13 }}>How long to keep</b>
        {keys.map((k) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 13 }}>
            <span style={{ flex: 1 }}>{nameOf(k)}</span>
            <input type="number" style={{ ...inp, width: 80, minWidth: 0 }} value={edit[k] ?? s[k]} onChange={(e) => setEdit((x) => ({ ...x, [k]: e.target.value }))} />
            <span style={muted}>{k.startsWith('retention_hours_') ? 'hours' : 'days'}</span>
            <button style={btn} disabled={busy || edit[k] === undefined} onClick={() => save(k, edit[k])}>Save</button>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 13 }}>
          <span style={{ flex: 1 }}>Rows per batch</span>
          <input type="number" style={{ ...inp, width: 80, minWidth: 0 }} value={edit.retention_batch ?? s.retention_batch} onChange={(e) => setEdit((x) => ({ ...x, retention_batch: e.target.value }))} />
          <button style={btn} disabled={busy || edit.retention_batch === undefined} onClick={() => save('retention_batch', edit.retention_batch)}>Save</button>
        </div>
      </div>
      <div style={card}>
        <b style={{ fontSize: 13 }}>Recent runs</b> <span style={muted}>(backup rows: {d.backup_rows}, rollup rows: {d.rollup_rows})</span>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', fontSize: 12, marginTop: 6 }}><tbody>
            {(d.runs || []).map((r) => (
              <tr key={r.at}><td>{dateTime(r.at)}</td><td>{r.dry ? 'count' : 'delete'}</td><td>{r.source}</td>
                <td>{Object.entries(r.counts || {}).filter(([, v]) => v > 0).map(([k, v]) => nameOf(k) + ' ' + v).join(', ') || 'none'}</td></tr>
            ))}
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
