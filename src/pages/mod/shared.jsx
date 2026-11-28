import React from 'react';
import { supabase } from '../../supabase.js';
import { getAdminPin } from '../../lib/pin.js';

export const call = async (fn, args = {}) => {
  const { data, error } = await supabase.rpc(fn, { p_code: getAdminPin(), ...args });
  if (error) throw error;
  return data;
};
export const card = { background: 'var(--surface)', borderRadius: 16, padding: 12, boxShadow: 'none', border: '1px solid var(--border)' };
export const inp = { padding: 8, borderRadius: 10, minWidth: 150 };
export const Btn = ({ style, ...p }) => <button className="neu-btn" style={{ padding: '8px 14px', fontWeight: 700, ...style }} {...p} />;
