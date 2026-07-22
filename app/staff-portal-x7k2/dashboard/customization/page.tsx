'use client';

import { useEffect, useState } from 'react';
import { Sauce, Topping } from '@/lib/types';

export default function AdminCustomizationPage() {
  const [sauces, setSauces] = useState<Sauce[]>([]);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [storeOpen, setStoreOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [sauceName, setSauceName] = useState('');
  const [toppingName, setToppingName] = useState('');
  const [toppingPrice, setToppingPrice] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/customization', {
        credentials: 'include', headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      setSauces(data.sauces || []);
      setToppings(data.toppings || []);
      if (data.store_open !== undefined) setStoreOpen(data.store_open);
    } catch {
      setError('Failed to load customization settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleStoreStatus = async () => {
    try {
      const res = await fetch('/api/admin/settings/store-status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ store_open: !storeOpen }),
        credentials: 'include',
      });
      if (res.ok) setStoreOpen(!storeOpen);
    } catch { setError('Failed to toggle store status.'); }
  };

  // Sauce Actions
  const handleAddSauce = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sauceName) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/sauces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: sauceName, available: true }),
        credentials: 'include',
      });
      if (res.ok) { setSauceName(''); await fetchData(); }
      else { const d = await res.json(); setError(d.message || 'Failed to add sauce.'); }
    } finally { setSaving(false); }
  };

  const toggleSauceAvailable = async (sauce: Sauce) => {
    await fetch(`/api/admin/sauces/${sauce.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ available: !sauce.available }),
      credentials: 'include',
    });
    await fetchData();
  };

  const handleDeleteSauce = async (sauce: Sauce) => {
    if (!confirm(`Delete sauce "${sauce.name}"?`)) return;
    await fetch(`/api/admin/sauces/${sauce.id}`, {
      method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json' },
    });
    await fetchData();
  };

  // Topping Actions
  const handleAddTopping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toppingName || !toppingPrice) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/toppings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: toppingName, price_per_50g: parseInt(toppingPrice), available: true }),
        credentials: 'include',
      });
      if (res.ok) { setToppingName(''); setToppingPrice(''); await fetchData(); }
      else { const d = await res.json(); setError(d.message || 'Failed to add topping.'); }
    } finally { setSaving(false); }
  };

  const toggleToppingAvailable = async (topping: Topping) => {
    await fetch(`/api/admin/toppings/${topping.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ available: !topping.available }),
      credentials: 'include',
    });
    await fetchData();
  };

  const handleDeleteTopping = async (topping: Topping) => {
    if (!confirm(`Delete topping "${topping.name}"?`)) return;
    await fetch(`/api/admin/toppings/${topping.id}`, {
      method: 'DELETE', credentials: 'include', headers: { Accept: 'application/json' },
    });
    await fetchData();
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Sauces, Toppings & Store Status</h1>
          <p>Level 1 (Store), Level 3 (Toppings), Level 4 (Sauces) availability controls</p>
        </div>
        <button
          className={`btn ${storeOpen ? 'btn-danger' : 'btn-primary'}`}
          onClick={toggleStoreStatus}
        >
          {storeOpen ? '🔴 Close Store-Wide Orders' : '🟢 Open Store-Wide Orders'}
        </button>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Base Sauces Section */}
          <div className="card">
            <h2>Base Sauces (Always Free)</h2>
            <p style={{ fontSize: '.85rem', marginBottom: '1rem' }}>Level 4 Availability Toggle</p>

            <form onSubmit={handleAddSauce} style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                placeholder="Sauce name (e.g. Pesto)"
                value={sauceName}
                onChange={(e) => setSauceName(e.target.value)}
                required
                style={{ flex: 1, background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: '#fff', padding: '.4rem .7rem', borderRadius: 'var(--radius-sm)' }}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>+ Add</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
              {sauces.map((sauce) => (
                <div key={sauce.id} className="custom-item-row card" style={{ padding: '.6rem .9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, textDecoration: !sauce.available ? 'line-through' : 'none', opacity: !sauce.available ? 0.5 : 1 }}>
                    {sauce.name}
                  </span>
                  <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                    <button
                      className={`btn btn-sm ${sauce.available ? 'btn-ghost' : 'btn-secondary'}`}
                      onClick={() => toggleSauceAvailable(sauce)}
                    >
                      {sauce.available ? 'Disable' : 'Enable'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSauce(sauce)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Toppings Section */}
          <div className="card">
            <h2>Toppings (+50g Portions)</h2>
            <p style={{ fontSize: '.85rem', marginBottom: '1rem' }}>Level 3 Availability & Price/50g</p>

            <form onSubmit={handleAddTopping} style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                placeholder="Topping name"
                value={toppingName}
                onChange={(e) => setToppingName(e.target.value)}
                required
                style={{ flex: 2, background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: '#fff', padding: '.4rem .7rem', borderRadius: 'var(--radius-sm)' }}
              />
              <input
                type="number"
                placeholder="DA/50g"
                value={toppingPrice}
                onChange={(e) => setToppingPrice(e.target.value)}
                required
                min="0"
                style={{ flex: 1, background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: '#fff', padding: '.4rem .7rem', borderRadius: 'var(--radius-sm)' }}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>+ Add</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
              {toppings.map((topping) => (
                <div key={topping.id} className="custom-item-row card" style={{ padding: '.6rem .9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 600, textDecoration: !topping.available ? 'line-through' : 'none', opacity: !topping.available ? 0.5 : 1 }}>
                      {topping.name}
                    </span>
                    <span style={{ display: 'block', fontSize: '.78rem', color: 'var(--color-accent)' }}>
                      +{topping.price_per_50g} DA / 50g
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                    <button
                      className={`btn btn-sm ${topping.available ? 'btn-ghost' : 'btn-secondary'}`}
                      onClick={() => toggleToppingAvailable(topping)}
                    >
                      {topping.available ? 'Disable' : 'Enable'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTopping(topping)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
