import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Power } from 'lucide-react';
import { getAdminPin } from '../lib/pin.js';
import { supabase } from '../supabase.js';

const card = { background: '#fff', borderRadius: 14, padding: 16, marginBottom: 14, boxShadow: '0 2px 10px rgba(0,0,0,.08)' };
const inp = { width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, marginBottom: 8, boxSizing: 'border-box' };
const btn = { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 10, border: 0, background: '#059669', color: '#fff', fontWeight: 700, cursor: 'pointer' };

async function call(fn, args) {
  const { data, error } = await supabase.rpc(fn, { p_code: getAdminPin(), ...args });
  if (error) throw new Error(error.message);
  if (data && data.ok === false) throw new Error(data.error || 'Request failed');
  return data;
}
const asList = (d) => (Array.isArray(d) ? d : (d && (d.data || d.partners || d.rows)) || []);

export default function XnfcAccounts() {
  const [list, setList] = useState([]);
  const [user, setUser] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    try { setList(asList(await call('admin_nfc_partners', {}))); } catch (e) { setMsg(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const save = async (u, n, active, clear) => {
    setBusy(true); setMsg('');
    try {
      await call('admin_nfc_partner_save', { p_user: u, p_name: n, p_active: active });
      if (clear) { setUser(''); setName(''); }
      await load();
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  return (
    <div style={{ padding: 16, maxWidth: 560 }}>
      <h2 style={{ margin: '0 0 4px' }}>Pay-to accounts</h2>
      <p style={{ margin: '0 0 14px', color: '#64748b', fontSize: 13 }}>Accounts that receive the money when a card is tapped on Tap to pay.</p>
      <div style={card}>
        <input style={inp} placeholder="Account email or user id" value={user} onChange={(e) => setUser(e.target.value)} />
        <input style={inp} placeholder="Display name" value={name} onChange={(e) => setName(e.target.value)} />
        <button style={btn} disabled={busy || !user.trim()} onClick={() => save(user.trim(), name.trim(), true, true)}><Plus size={16} /> Add account</button>
        {msg && <div style={{ color: '#DC2626', fontSize: 13, marginTop: 8 }}>{msg}</div>}
      </div>
      {list.map((p, i) => (
        <div key={p.user_id || p.id || i} style={{ ...card, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name || p.user_id || p.id}</div>
            <div style={{ fontSize: 12, color: p.active === false ? '#DC2626' : '#059669' }}>{p.active === false ? 'Off' : 'On'}</div>
          </div>
          <button style={{ ...btn, background: p.active === false ? '#059669' : '#64748b' }} disabled={busy}
            onClick={() => save(String(p.user_id || p.id), p.name || '', p.active === false, false)}><Power size={16} /> {p.active === false ? 'Turn on' : 'Turn off'}</button>
        </div>
      ))}
    </div>
  );
}
