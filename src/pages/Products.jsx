import { uploadToCloudinary } from '../lib/cloud.js';
import React, { useState } from 'react';
import CrudPage from '../components/CrudPage.jsx';
import DigitalFiles from '../xa/DigitalFiles.jsx';
import { Upload, Package } from 'lucide-react';
import './pf.css';
import { fetchProductsSorted as fetchProducts, productCrud } from '../lib/api.js';
import { peso, dateOnly } from '../lib/format.js';
import { priceRange, totalStock } from '../lib/variants-admin.js';

function ProductsCatalog() {
  return (
    <CrudPage
      title="Products"
      subtitle="Catalog"
      fetcher={fetchProducts}
      searchKeys={['name', 'category', 'store']}
      columns={[
        { key: 'name', label: 'Name', render: (r) => { const n = String(r.name || ''); return <b title={n}>{n.length > 75 ? n.slice(0, 75) + '...' : n}</b>; } },
        { key: 'category', label: 'Category', render: (r) => r.category || '—' },
        { key: 'store', label: 'Store', render: (r) => r.store || '—' },
        { key: 'price', label: 'Price', render: (r) => priceRange(r).display },
        { key: 'stock', label: 'Stock', render: (r) => {
          const n = totalStock(r);
          if (n === Infinity) return <span className="neu-badge badge-approved">∞</span>;
          if (n <= 0) return <span className="neu-badge badge-rejected">SOLD OUT</span>;
          if (n <= 5) return <span className="neu-badge badge-pending">{n} left</span>;
          return <span className="neu-badge badge-approved">{n}</span>;
        } },
        { key: 'sold', label: 'Sold', render: (r) => r.sold ?? 0 },
        { key: 'variants', label: 'Variants', render: (r) =>
          Array.isArray(r.variants) && r.variants.length
            ? <span style={{ fontSize: 12 }}>{(() => { const t = r.variants.join(', '); return t.length > 10 ? t.slice(0, 10) + '...' : t; })()}</span>
            : '—' },
        { key: 'images', label: 'Images', render: (r) =>
          Array.isArray(r.images) && r.images.length
            ? <span style={{ fontSize: 12 }}>{r.images.length} image{r.images.length > 1 ? 's' : ''}</span>
            : '—' },
        { key: 'verified', label: 'Verified', render: (r) => r.verified ? '✅' : '—' },
        { key: 'instant', label: 'Instant', render: (r) => r.instant ? '✅' : '—' },
        { key: 'created_at', label: 'Created', render: (r) => dateOnly(r.created_at) },
      ]}
      formFields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'category', label: 'Category' },
        { key: 'store', label: 'Store' },
        { key: 'sold', label: 'Sold', type: 'number', default: 0 },
        { key: 'variant_editor', label: 'Variants', type: 'variant-editor' },
        { key: 'images', label: 'Image URLs', type: 'array',
          placeholder: 'or paste image URLs, one per line', upload: true },
        { key: 'verified', label: 'Verified', type: 'boolean' },
        { key: 'instant', label: 'Instant', type: 'boolean' },
      ]}
      onCreate={productCrud.create}
      onUpdate={productCrud.update}
      onDelete={productCrud.remove}
    />
  );
}

export default function Products() {
  const [tab, setTab] = useState('files');
  return (
    <div className="pf">
      <div className="pf-bar">
        <div className="pf-tabs" role="tablist" data-on={tab}>
          <span className="pf-ind" aria-hidden="true" />
          <button type="button" role="tab" aria-selected={tab === 'files'} className={tab === 'files' ? 'on' : ''} onClick={() => setTab('files')}><Upload size={15} /> Upload files</button>
          <button type="button" role="tab" aria-selected={tab === 'catalog'} className={tab === 'catalog' ? 'on' : ''} onClick={() => setTab('catalog')}><Package size={15} /> Catalog</button>
        </div>
      </div>
      <div className="pf-body" key={tab}>
        {tab === 'files' ? <DigitalFiles /> : <ProductsCatalog />}
      </div>
    </div>
  );
}
