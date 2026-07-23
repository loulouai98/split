'use client';

import { useEffect, useState } from 'react';
import { MenuItem } from '@/lib/types';
import ConfirmModal from '@/app/components/ConfirmModal';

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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{ id: string; name: string } | null>(null);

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

  const openCreate = () => {
    setEditItem(null);
    setForm({
      name: '', description: '', price: '', points_price: '', cost_price: '',
      promo_percentage: '', promo_start: '', promo_end: '', is_featured: false, category: 'Pizza', image_url: '', available: true
    });
    setError('');
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      points_price: item.points_price ? String(item.points_price) : '',
      cost_price: item.cost_price ? String(item.cost_price) : '',
      promo_percentage: item.promo_percentage ? String(item.promo_percentage) : '',
      promo_start: item.promo_start ? item.promo_start.slice(0, 16) : '',
      promo_end: item.promo_end ? item.promo_end.slice(0, 16) : '',
      is_featured: !!item.is_featured,
      category: item.category || 'Pizza',
      image_url: item.image_url || '',
      available: item.available !== false
    });
    setError('');
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/admin/menu/upload-image', {
        method: 'POST',
        body: fd,
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setForm(f => ({ ...f, image_url: data.image_url }));
      } else {
        const d = await res.json();
        setError(d.message || 'Image upload failed.');
      }
    } catch {
      setError('Network error during image upload.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name: form.name,
      description: form.description,
      price: parseInt(form.price),
      points_price: form.points_price ? parseInt(form.points_price) : null,
      cost_price: form.cost_price ? parseInt(form.cost_price) : 0,
      category: form.category,
      image_url: form.image_url,
      available: form.available,
      is_featured: form.is_featured,
      promo_percentage: form.promo_percentage ? parseInt(form.promo_percentage) : 0,
      promo_start: form.promo_start || null,
      promo_end: form.promo_end || null,
    };

    const url = editItem ? `/api/admin/menu/${editItem.id}` : '/api/admin/menu';
    const method = editItem ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include',
      });
      if (res.ok) { setShowForm(false); await fetchItems(); }
      else { const d = await res.json(); setError(d.message || 'Save failed.'); }
    } finally { setSaving(false); }
  };

  const executeDelete = async () => {
    if (!deleteConfirmTarget) return;
    const { id } = deleteConfirmTarget;
    setDeleteConfirmTarget(null);
    const res = await fetch(`/api/admin/menu/${id}`, {
      method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json' },
    });
    if (res.ok) await fetchItems();
  };

  const toggleAvailable = async (item: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setTogglingId(item.id);
    const newAvail = !item.available;

    setItems(prev => prev.map(i => i.id === item.id ? { ...i, available: newAvail } : i));

    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ available: newAvail }),
        credentials: 'include',
      });
      if (!res.ok) {
        setItems(prev => prev.map(i => i.id === item.id ? { ...i, available: item.available } : i));
      }
    } catch {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, available: item.available } : i));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.5rem 2rem', border: '1px solid #E5E2DA', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 700, color: '#1A1A18', margin: 0 }}>
            Menu Items Management
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#666560', margin: '0.2rem 0 0 0' }}>Manage product catalog, image uploads, prices, and availability.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
          <span>+</span> Create New Item
        </button>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {/* Menu Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {items.map((item) => (
          <div key={item.id} style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E5E2DA', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '1.25rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <div>
              {item.image_url && (
                <div style={{ width: '100%', height: 160, borderRadius: 12, overflow: 'hidden', marginBottom: '1rem', background: '#F8F6F0' }}>
                  <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#A11D2E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {item.category}
                </span>

                <button
                  type="button"
                  onClick={(e) => toggleAvailable(item, e)}
                  disabled={togglingId === item.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: item.available ? 'rgba(30,75,61,0.1)' : 'rgba(161,29,46,0.1)',
                    color: item.available ? '#1E4B3D' : '#A11D2E',
                    border: item.available ? '1px solid rgba(30,75,61,0.3)' : '1px solid rgba(161,29,46,0.3)',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  title="Click to toggle item availability"
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.available ? '#1E4B3D' : '#A11D2E', display: 'inline-block' }} />
                  {togglingId === item.id ? 'Updating...' : item.available ? 'Available' : 'Sold Out'}
                </button>
              </div>

              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, margin: '0.6rem 0 0.25rem 0', color: '#1A1A18' }}>{item.name}</h3>
              <p style={{ fontSize: '0.85rem', color: '#666560', lineHeight: 1.4, margin: 0 }}>{item.description || 'No description provided.'}</p>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1.25rem', paddingTop: '0.85rem', borderTop: '1px solid #F3F1EC' }}>
              <div>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', color: '#1A1A18' }}>{item.price.toLocaleString()} DA</strong>
                {item.cost_price && (
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#666560', marginTop: '2px' }}>
                    Cost: {item.cost_price.toLocaleString()} DA
                  </span>
                )}
                {item.is_promo_active && (
                  <span style={{ display: 'block', fontSize: '0.78rem', color: '#1E4B3D', fontWeight: 700, marginTop: '2px' }}>
                    🔥 Promo: {item.effective_price?.toLocaleString()} DA (-{item.promo_percentage}%)
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="modern-btn-outline" onClick={() => openEdit(item)}>Edit</button>
                <button className="modern-btn-danger" onClick={() => setDeleteConfirmTarget({ id: item.id, name: item.name })}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modern Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteConfirmTarget}
        title={`Delete "${deleteConfirmTarget?.name}"?`}
        message="Are you sure you want to permanently delete this menu item from your store? This action cannot be undone."
        confirmText="Confirm Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={executeDelete}
        onCancel={() => setDeleteConfirmTarget(null)}
      />

      {/* Redesigned Edit/Create Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1.5rem', overflowY: 'auto' }} onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', width: '100%', maxWidth: '720px', padding: '2rem', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', border: '1px solid #E5E2DA', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #F3F1EC', paddingBottom: '1rem' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 700, color: '#1A1A18', margin: 0 }}>
                  {editItem ? 'Edit Menu Item' : 'Create New Menu Item'}
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#666560', margin: '0.2rem 0 0 0' }}>Update details, upload photos, and schedule promo windows.</p>
              </div>
              <button style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#666560' }} onClick={() => setShowForm(false)}>✕</button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label className="form-label">Item Name</label>
                  <input className="modern-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. Pizza Margherita" required />
                </div>
                <div>
                  <label className="form-label">Description</label>
                  <textarea className="modern-input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Describe ingredients, size, etc." rows={2} style={{ resize: 'vertical' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', background: '#F8F6F0', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E5E2DA' }}>
                <div>
                  <label className="form-label">Price (DA)</label>
                  <input type="number" min="1" className="modern-input" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} placeholder="e.g. 1200" required />
                </div>
                <div>
                  <label className="form-label">Points Price</label>
                  <input type="number" min="0" className="modern-input" value={form.points_price} onChange={e => setForm(f => ({...f, points_price: e.target.value}))} placeholder={form.price || 'Defaults to cash price'} />
                </div>
                <div>
                  <label className="form-label">Cost Price (COGS)</label>
                  <input type="number" min="0" className="modern-input" value={form.cost_price} onChange={e => setForm(f => ({...f, cost_price: e.target.value}))} placeholder="e.g. 450 DA" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Category</label>
                  <select className="modern-input" value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Product Photo</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ fontSize: '0.85rem' }}
                      disabled={uploadingImage}
                    />
                    {uploadingImage && <span style={{ fontSize: '0.8rem', color: '#1E4B3D' }}>Uploading...</span>}
                  </div>
                </div>
              </div>

              {form.image_url && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#F8F6F0', padding: '0.75rem 1rem', borderRadius: '10px' }}>
                  <img src={form.image_url} alt="Preview" style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover' }} />
                  <span style={{ fontSize: '0.8rem', color: '#666560', wordBreak: 'break-all' }}>{form.image_url}</span>
                </div>
              )}

              <div style={{ background: 'rgba(161,29,46,0.03)', border: '1px solid rgba(161,29,46,0.15)', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1rem' }}>🔥</span>
                  <strong style={{ fontSize: '0.9rem', color: '#A11D2E', fontWeight: 700 }}>Promotion Settings (Scheduled Window)</strong>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label className="form-label" style={{ color: '#A11D2E' }}>Promo Discount (%)</label>
                    <input type="number" min="0" max="100" className="modern-input" value={form.promo_percentage} onChange={e => setForm(f => ({...f, promo_percentage: e.target.value}))} placeholder="e.g. 20" />
                  </div>
                  <div>
                    <label className="form-label">Start Window</label>
                    <input type="datetime-local" className="modern-input" value={form.promo_start} onChange={e => setForm(f => ({...f, promo_start: e.target.value}))} />
                  </div>
                  <div>
                    <label className="form-label">End Window</label>
                    <input type="datetime-local" className="modern-input" value={form.promo_end} onChange={e => setForm(f => ({...f, promo_end: e.target.value}))} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.9rem', color: '#1A1A18', fontWeight: 600 }}>
                  <input type="checkbox" style={{ width: '18px', height: '18px', accentColor: '#1E4B3D', cursor: 'pointer' }} checked={form.available} onChange={e => setForm(f => ({...f, available: e.target.checked}))} />
                  Available for ordering
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.9rem', color: '#1A1A18', fontWeight: 600 }}>
                  <input type="checkbox" style={{ width: '18px', height: '18px', accentColor: '#A11D2E', cursor: 'pointer' }} checked={form.is_featured} onChange={e => setForm(f => ({...f, is_featured: e.target.checked}))} />
                  ⭐ Featured on Home Page
                </label>
              </div>

              {error && <div style={{ color: '#A11D2E', fontSize: '0.85rem', fontWeight: 600 }}>{error}</div>}

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid #F3F1EC', paddingTop: '1.25rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editItem ? 'Update Menu Item' : 'Create Menu Item'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      <style>{`
        .form-label {
          display: block;
          font-size: 0.8rem;
          font-weight: 700;
          color: #1A1A18;
          margin-bottom: 0.35rem;
        }

        .modern-input {
          width: 100%;
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 8px;
          padding: 0.6rem 0.85rem;
          font-size: 0.9rem;
          color: #1A1A18;
          outline: none;
          transition: border-color 0.2s;
        }

        .modern-input:focus {
          border-color: #1E4B3D;
        }

        .modern-btn-outline {
          background: #FFFFFF;
          border: 1px solid #1A1A18;
          color: #1A1A18;
          font-weight: 700;
          font-size: 0.78rem;
          padding: 4px 12px;
          border-radius: 999px;
          cursor: pointer;
        }

        .modern-btn-danger {
          background: #FFFFFF;
          border: 1px solid #A11D2E;
          color: #A11D2E;
          font-weight: 700;
          font-size: 0.78rem;
          padding: 4px 12px;
          border-radius: 999px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
