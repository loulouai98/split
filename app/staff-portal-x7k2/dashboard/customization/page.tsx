'use client';

import { useEffect, useState } from 'react';
import { Sauce, Topping } from '@/lib/types';
import ConfirmModal from '@/app/components/ConfirmModal';

export default function AdminCustomizationPage() {
  const [sauces, setSauces] = useState<Sauce[]>([]);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [sauceName, setSauceName] = useState('');
  const [toppingName, setToppingName] = useState('');
  const [toppingPrice, setToppingPrice] = useState('');
  const [saving, setSaving] = useState(false);

  // Instant toggling state tracking
  const [togglingSauces, setTogglingSauces] = useState<Record<string, boolean>>({});
  const [togglingToppings, setTogglingToppings] = useState<Record<string, boolean>>({});

  // Edit inline state
  const [editingSauceId, setEditingSauceId] = useState<string | null>(null);
  const [editSauceName, setEditSauceName] = useState('');

  const [editingToppingId, setEditingToppingId] = useState<string | null>(null);
  const [editToppingName, setEditToppingName] = useState('');
  const [editToppingPrice, setEditToppingPrice] = useState('');

  // Confirm delete modal state
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'sauce' | 'topping'; id: string; name: string } | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/customization', {
        credentials: 'include', headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      setSauces(data.sauces || []);
      setToppings(data.toppings || []);
    } catch {
      setError('Failed to load customization settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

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
    if (togglingSauces[sauce.id]) return;

    const newAvailable = !sauce.available;
    setSauces(prev => prev.map(s => s.id === sauce.id ? { ...s, available: newAvailable } : s));
    setTogglingSauces(prev => ({ ...prev, [sauce.id]: true }));

    try {
      const res = await fetch(`/api/admin/sauces/${sauce.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ available: newAvailable }),
        credentials: 'include',
      });

      if (!res.ok) {
        setSauces(prev => prev.map(s => s.id === sauce.id ? { ...s, available: sauce.available } : s));
      }
    } catch {
      setSauces(prev => prev.map(s => s.id === sauce.id ? { ...s, available: sauce.available } : s));
    } finally {
      setTogglingSauces(prev => ({ ...prev, [sauce.id]: false }));
    }
  };

  const handleUpdateSauce = async (sauceId: string) => {
    if (!editSauceName) return;
    await fetch(`/api/admin/sauces/${sauceId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: editSauceName }),
      credentials: 'include',
    });
    setEditingSauceId(null);
    await fetchData();
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    setDeleteTarget(null);

    const url = type === 'sauce' ? `/api/admin/sauces/${id}` : `/api/admin/toppings/${id}`;
    await fetch(url, {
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
    if (togglingToppings[topping.id]) return;

    const newAvailable = !topping.available;
    setToppings(prev => prev.map(t => t.id === topping.id ? { ...t, available: newAvailable } : t));
    setTogglingToppings(prev => ({ ...prev, [topping.id]: true }));

    try {
      const res = await fetch(`/api/admin/toppings/${topping.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ available: newAvailable }),
        credentials: 'include',
      });

      if (!res.ok) {
        setToppings(prev => prev.map(t => t.id === topping.id ? { ...t, available: topping.available } : t));
      }
    } catch {
      setToppings(prev => prev.map(t => t.id === topping.id ? { ...t, available: topping.available } : t));
    } finally {
      setTogglingToppings(prev => ({ ...prev, [topping.id]: false }));
    }
  };

  const handleUpdateTopping = async (toppingId: string) => {
    if (!editToppingName || !editToppingPrice) return;
    await fetch(`/api/admin/toppings/${toppingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: editToppingName, price_per_50g: parseInt(editToppingPrice) }),
      credentials: 'include',
    });
    setEditingToppingId(null);
    await fetchData();
  };

  return (
    <div className="customization-demo-page">
      <h1 className="customization-title">Customization</h1>
      <p className="customization-sub">Manage the base sauces and toppings available to customers</p>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {!loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '1.5rem' }}>
          {/* Card 1: Base Sauces */}
          <div className="demo-white-card customization-section-card">
            <div className="section-card-header">
              <span className="section-icon">🧪</span>
              <div>
                <h2>Base Sauces</h2>
                <p>Customers choose one base sauce per pizza — always free</p>
              </div>
            </div>

            <form onSubmit={handleAddSauce} className="add-item-form-row">
              <input
                type="text"
                placeholder="New sauce name (e.g. BBQ Sauce)"
                value={sauceName}
                onChange={(e) => setSauceName(e.target.value)}
                required
                className="input-light-box"
              />
              <button type="submit" className="btn-add-red-pill" disabled={saving}>
                + Add Sauce
              </button>
            </form>

            <div className="custom-items-list">
              {sauces.map((sauce) => (
                <div key={sauce.id} className="custom-item-card">
                  {editingSauceId === sauce.id ? (
                    <div style={{ display: 'flex', gap: '.5rem', flex: 1, alignItems: 'center' }}>
                      <input
                        type="text"
                        value={editSauceName}
                        onChange={(e) => setEditSauceName(e.target.value)}
                        className="input-light-box"
                      />
                      <button className="btn-edit-pill" onClick={() => handleUpdateSauce(sauce.id)}>Save</button>
                      <button className="btn-delete-pill" onClick={() => setEditingSauceId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <div className="item-name-wrap">
                        <span style={{ fontSize: '1.1rem' }}>🧪</span>
                        <strong className="item-title">{sauce.name}</strong>
                      </div>

                      <div className="item-right-actions">
                        <button
                          type="button"
                          className="toggle-switch-button"
                          onClick={() => toggleSauceAvailable(sauce)}
                          disabled={togglingSauces[sauce.id]}
                        >
                          <span className={`toggle-track ${sauce.available ? 'active' : ''}`}>
                            <span className="toggle-thumb" />
                          </span>
                          <span className={`toggle-status-label ${sauce.available ? 'active' : ''}`}>
                            {sauce.available ? 'Available' : 'Sold Out'}
                          </span>
                        </button>

                        <button
                          className="btn-edit-pill"
                          onClick={() => { setEditingSauceId(sauce.id); setEditSauceName(sauce.name); }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete-pill"
                          onClick={() => setDeleteTarget({ type: 'sauce', id: sauce.id, name: sauce.name })}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Toppings */}
          <div className="demo-white-card customization-section-card">
            <div className="section-card-header">
              <span className="section-icon">🧀</span>
              <div>
                <h2>Toppings</h2>
                <p>Customers add toppings in 50g increments, up to 300g per topping</p>
              </div>
            </div>

            <form onSubmit={handleAddTopping} className="add-item-form-row">
              <input
                type="text"
                placeholder="Topping name (e.g. Extra Cheese)"
                value={toppingName}
                onChange={(e) => setToppingName(e.target.value)}
                required
                className="input-light-box"
                style={{ flex: 2 }}
              />
              <input
                type="number"
                placeholder="Price / 50g (DA)"
                value={toppingPrice}
                onChange={(e) => setToppingPrice(e.target.value)}
                required
                min="0"
                className="input-light-box"
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn-add-red-pill" disabled={saving}>
                + Add Topping
              </button>
            </form>

            <div className="custom-items-list">
              {toppings.map((topping) => (
                <div key={topping.id} className="custom-item-card">
                  {editingToppingId === topping.id ? (
                    <div style={{ display: 'flex', gap: '.5rem', flex: 1, alignItems: 'center' }}>
                      <input
                        type="text"
                        value={editToppingName}
                        onChange={(e) => setEditToppingName(e.target.value)}
                        className="input-light-box"
                        style={{ flex: 2 }}
                      />
                      <input
                        type="number"
                        value={editToppingPrice}
                        onChange={(e) => setEditToppingPrice(e.target.value)}
                        className="input-light-box"
                        style={{ flex: 1 }}
                      />
                      <button className="btn-edit-pill" onClick={() => handleUpdateTopping(topping.id)}>Save</button>
                      <button className="btn-delete-pill" onClick={() => setEditingToppingId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <div className="item-name-wrap">
                        <span style={{ fontSize: '1.1rem' }}>🧀</span>
                        <strong className="item-title">{topping.name}</strong>
                      </div>

                      <div className="item-right-actions">
                        <span className="price-tag-red">
                          {topping.price_per_50g} DA / 50g
                        </span>

                        <button
                          type="button"
                          className="toggle-switch-button"
                          onClick={() => toggleToppingAvailable(topping)}
                          disabled={togglingToppings[topping.id]}
                        >
                          <span className={`toggle-track ${topping.available ? 'active' : ''}`}>
                            <span className="toggle-thumb" />
                          </span>
                          <span className={`toggle-status-label ${topping.available ? 'active' : ''}`}>
                            {topping.available ? 'Available' : 'Sold Out'}
                          </span>
                        </button>

                        <button
                          className="btn-edit-pill"
                          onClick={() => { setEditingToppingId(topping.id); setEditToppingName(topping.name); setEditToppingPrice(String(topping.price_per_50g)); }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete-pill"
                          onClick={() => setDeleteTarget({ type: 'topping', id: topping.id, name: topping.name })}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modern Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title={`Delete ${deleteTarget?.type === 'sauce' ? 'Sauce' : 'Topping'} "${deleteTarget?.name}"?`}
        message={`Are you sure you want to delete this ${deleteTarget?.type}? Customers will no longer be able to select it.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={executeDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <style>{`
        .customization-title {
          font-family: var(--font-serif);
          font-size: 1.85rem;
          font-weight: 800;
          color: #1A1A18;
          margin-bottom: 2px;
        }

        .customization-sub {
          font-size: 0.9rem;
          color: #6E6E68;
        }

        .demo-white-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 16px;
          padding: 1.75rem;
          box-shadow: 0 2px 10px rgba(0,0,0,0.03);
        }

        .section-card-header {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 1.5rem;
        }

        .section-icon { font-size: 1.6rem; }
        .section-card-header h2 { font-family: var(--font-serif); font-size: 1.25rem; font-weight: 800; color: #1A1A18; margin: 0; }
        .section-card-header p { font-size: 0.82rem; color: #6E6E68; margin: 2px 0 0; }

        .add-item-form-row {
          display: flex;
          gap: 0.85rem;
          margin-bottom: 1.5rem;
        }

        .input-light-box {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 10px;
          padding: 0.65rem 1rem;
          font-size: 0.9rem;
          color: #1A1A18;
          outline: none;
          flex: 1;
        }

        .input-light-box:focus { border-color: #1E4B3D; }

        .btn-add-red-pill {
          background: #A11D2E;
          color: #FFFFFF;
          border: none;
          font-weight: 700;
          font-size: 0.9rem;
          padding: 0.65rem 1.4rem;
          border-radius: 999px;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 0.2s;
        }
        .btn-add-red-pill:hover { background: #B82337; }

        .custom-items-list {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }

        .custom-item-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 12px;
          padding: 0.75rem 1.1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }

        .item-name-wrap { display: flex; align-items: center; gap: 0.6rem; }
        .item-title { font-size: 0.95rem; color: #1A1A18; font-weight: 700; }

        .item-right-actions {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .price-tag-red {
          color: #A11D2E;
          font-weight: 700;
          font-family: var(--font-mono);
          font-size: 0.85rem;
        }

        .toggle-switch-button {
          background: none;
          border: none;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          padding: 0;
          outline: none;
        }

        .toggle-track {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          background-color: #E5E2DA;
          border-radius: 24px;
          transition: background-color 0.2s ease;
        }

        .toggle-track.active {
          background-color: #1E4B3D;
        }

        .toggle-thumb {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 18px;
          height: 18px;
          background-color: #FFFFFF;
          border-radius: 50%;
          transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .toggle-track.active .toggle-thumb {
          transform: translateX(20px);
        }

        .toggle-status-label {
          font-size: 0.82rem;
          font-weight: 700;
          color: #6E6E68;
          min-width: 65px;
          text-align: left;
        }

        .toggle-status-label.active {
          color: #1E4B3D;
        }

        .btn-edit-pill {
          background: #FFFFFF;
          border: 1px solid #1A1A18;
          color: #1A1A18;
          font-weight: 700;
          font-size: 0.8rem;
          padding: 5px 14px;
          border-radius: 999px;
          cursor: pointer;
        }
        .btn-edit-pill:hover { background: #F3F1EC; }

        .btn-delete-pill {
          background: #FFFFFF;
          border: 1px solid #A11D2E;
          color: #A11D2E;
          font-weight: 700;
          font-size: 0.8rem;
          padding: 5px 14px;
          border-radius: 999px;
          cursor: pointer;
        }
        .btn-delete-pill:hover { background: rgba(161,29,46,0.06); }
      `}</style>
    </div>
  );
}
