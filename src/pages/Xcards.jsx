import React from 'react';
import CrudPage from '../components/CrudPage.jsx';
import { fetchXCards, xcardCrud } from '../lib/api.js';
import { dateOnly, peso } from '../lib/format.js';

export default function Xcards() {
  return (
    <CrudPage
      title="Xcards"
      subtitle="Xcards issued. Used cards are removed automatically after a few days (see Data retention)."
      fetcher={fetchXCards}
      searchKeys={['code', 'card_number']}
      columns={[
        { key: 'id', label: 'ID', render: (r) => <code style={{ fontSize: 11 }}>{(r.id || '').slice(0, 8)}</code> },
        { key: 'code', label: 'Code', render: (r) => r.code || r.card_number || '—' },
        { key: 'value', label: 'Value', render: (r) => peso(r.value) },
        { key: 'created_at', label: 'Created', render: (r) => dateOnly(r.created_at) },
      ]}
      formFields={[
        { key: 'code', label: 'Code', required: true },
        { key: 'value', label: 'Value (₱)', type: 'number', required: true, default: 0 },
      ]}
      onCreate={xcardCrud.create}
      onUpdate={xcardCrud.update}
      onDelete={xcardCrud.remove}
    />
  );
}
