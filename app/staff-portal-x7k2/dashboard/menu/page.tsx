'use client';

import { useEffect, useState } from 'react';
import { MenuItem } from '@/lib/types';

const CATEGORIES = ['Pizza', 'Sides', 'Drinks', 'Other'];

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    points_price: '',
    cost_price: '',
    promo_percentage: '',
    promo_start: '',
    promo_end: '',
    is_featured: false,
    category: 'Pizza',
    image_url: '',
    available: true
  });
  const [saving, setSaving] = useState(false);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/admin/menu', {
        credentials: 'include', headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      setItems(data.items || []);
    } catch { setError('Failed to load menu.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const openNew = () => {
    setEditItem(null);
    setForm({
      name: '', description: '', price: '', points_price: '', cost_price: '',
      promo_percentage: '', promo_start: '', promo_end: '', is_featured: false,
      category: 'Pizza', image_url: '', available: true
    });
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      points_price: item.points_price ? String(item.points_price) : String(item.price),
      cost_price: item.cost_price ? String(item.cost_price) : '',
      promo_percentage: item.promo_percentage ? String(item.promo_percentage) : '',
      promo_start: item.promo_start ? item.promo_start.substring(0, 16) : '',
      promo_end: item.promo_end ? item.promo_end.substring(0, 16) : '',
      is_featured: !!item.is_featured,
      category: item.category,
      image_url: item.image_url || '',
      available: item.available
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editItem
      ? `/api/admin/menu/${editItem.id}`
      : '/api/admin/menu';
    try {
      const res = await fetch(url, {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...form,
          price: parseInt(form.price),
          points_price: form.points_price ? parseInt(form.points_price) : parseInt(form.price),
          cost_price: form.cost_price ? parseInt(form.cost_price) : null,
          promo_percentage: form.promo_percentage ? parseInt(form.promo_percentage) : null,
          promo_start: form.promo_start || null,
          promo_end: form.promo_end || null,
        }),
        credentials: 'include',
      });
      if (res.ok) { setShowForm(false); await fetchItems(); }
      else { const d = await res.json(); setError(d.message || 'Save failed.'); }
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/admin/menu/${id}`, {
      method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json' },
    });
    if (res.ok) await fetchItems();
  };

  return (
    <div>
      <div className="admin-card-white" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: '#1E1E1C', margin: 0 }}>Menu Items Management</h1>
          <p style={{ fontSize: '.88rem', color: '#666560', margin: 0 }}>{items.length} total items · Manage prices, cost prices, promos & featured picks</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Item</button>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      <div className="grid-auto">
        {items.map((item) => (
          <div key={item.id} className={`admin-card-white menu-admin-card${!item.available ? ' unavailable' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: '.72rem', fontWeight: 700, color: '#1E4B3D', textTransform: 'uppercase', letterSpacing: '.05em' }}>
                  {item.category} {item.is_featured ? '⭐ Featured' : ''}
                </span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', margin: '.2rem 0', color: '#1E1E1C' }}>{item.name}</h3>
                <p style={{ fontSize: '.86rem', color: '#666560' }}>{item.description}</p>
              </div>
              <span className={`badge ${item.available ? 'badge-completed' : 'badge-declined'}`}>{item.available ? 'Active' : 'Off'}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', paddingTop: '.75rem', borderTop: '1px solid #E6E4DF' }}>
              <div>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: '#1E1E1C' }}>{item.price.toLocaleString()} DA</strong>
                {item.cost_price && (
                  <span style={{ display: 'block', fontSize: '.75rem', color: '#666560' }}>
                    Cost: {item.cost_price.toLocaleString()} DA
                  </span>
                )}
                {item.is_promo_active && (
                  <span style={{ display: 'block', fontSize: '.78rem', color: '#1E4B3D', fontWeight: 700 }}>
                    🔥 Promo: {item.effective_price?.toLocaleString()} DA (-{item.promo_percentage}%)
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '.5rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id, item.name)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <div className="admin-card-white modal-box">
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: '#1E1E1C', marginBottom: '1.25rem' }}>
              {editItem ? 'Edit Menu Item' : 'New Menu Item'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group"><label>Item Name</label><input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} /></div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '.75rem' }}>
                <div className="form-group"><label>Price (DA)</label><input type="number" min="1" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} required /></div>
                <div className="form-group"><label>Points Price</label><input type="number" min="0" placeholder={form.price || 'Same'} value={form.points_price} onChange={e => setForm(f => ({...f, points_price: e.target.value}))} /></div>
                <div className="form-group"><label>Cost Price (COGS)</label><input type="number" min="0" placeholder="e.g. 450 DA" value={form.cost_price} onChange={e => setForm(f => ({...f, cost_price: e.target.value}))} /></div>
              </div>

              {/* Promo Fields */}
              <div style={{ borderTop: '1px solid #E6E4DF', paddingTop: '.75rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                <strong style={{ fontSize: '.9rem', color: '#A11D2E' }}>🔥 Promotion Settings (Scheduled Window)</strong>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '.75rem' }}>
                  <div className="form-group"><label>Promo Off (%)</label><input type="number" min="0" max="100" placeholder="e.g. 20" value={form.promo_percentage} onChange={e => setForm(f => ({...f, promo_percentage: e.target.value}))} /></div>
                  <div className="form-group"><label>Start Window</label><input type="datetime-local" value={form.promo_start} onChange={e => setForm(f => ({...f, promo_start: e.target.value}))} /></div>
                  <div className="form-group"><label>End Window</label><input type="datetime-local" value={form.promo_end} onChange={e => setForm(f => ({...f, promo_end: e.target.value}))} /></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                <div className="form-group"><label>Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Image URL (optional)</label><input type="url" value={form.image_url} onChange={e => setForm(f => ({...f, image_url: e.target.value}))} placeholder="https://…" /></div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '.5rem', cursor: 'pointer', fontSize: '.9rem', color: '#1E1E1C' }}>
                  <input type="checkbox" checked={form.available} onChange={e => setForm(f => ({...f, available: e.target.checked}))} />
                  Available for ordering
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '.5rem', cursor: 'pointer', fontSize: '.9rem', color: '#1E1E1C' }}>
                  <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({...f, is_featured: e.target.checked}))} />
                  ⭐ Featured on Home Page
                </label>
              </div>

              {error && <div className="alert-error">{error}</div>}
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Item'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .admin-card-white {
          background: #FFFFFF;
          border: 1px solid #E6E4DF;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.03);
          color: #1E1E1C;
        }
        .menu-admin-card.unavailable { opacity: .6; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
        .modal-box { max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; }
      `}</style>
    </div>
  );
}
