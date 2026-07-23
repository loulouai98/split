'use client';

import { useEffect, useState } from 'react';

type PricingItem = {
  id: string;
  name: string;
  type: 'menu_item' | 'topping' | 'sauce';
  category: string;
  cost_price: number | null;
  selling_price: number;
};

export default function PricingManagerPage() {
  const [items, setItems] = useState<PricingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Insert Item Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState<'menu_item' | 'topping' | 'sauce'>('menu_item');
  const [addName, setAddName] = useState('');
  const [addCategory, setAddCategory] = useState('Pizza');
  const [addSellingPrice, setAddSellingPrice] = useState('');
  const [addCostPrice, setAddCostPrice] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/admin/pricing');
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleCostChange = (id: string, newCost: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const val = newCost === '' ? null : parseInt(newCost, 10);
          return { ...item, cost_price: val };
        }
        return item;
      })
    );
  };

  const handleSellingChange = (id: string, newSelling: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const val = newSelling === '' ? 0 : parseInt(newSelling, 10);
          return { ...item, selling_price: val };
        }
        return item;
      })
    );
  };

  const handleMarginChange = (id: string, newMarginStr: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (!item.cost_price) return item;
          const newMargin = parseFloat(newMarginStr) / 100;
          if (newMargin >= 1 || newMargin < -10) return item;
          
          let newSelling = Math.round(item.cost_price / (1 - newMargin));
          if (newSelling < 0) newSelling = 0;

          return { ...item, selling_price: newSelling };
        }
        return item;
      })
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/pricing/bulk', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: items }),
      });

      if (res.ok) {
        setMessage('Pricing updated successfully!');
      } else {
        setMessage('Error saving pricing.');
      }
    } catch (error) {
      setMessage('Network error.');
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) return;
    setAdding(true);
    setAddError('');

    try {
      let url = '/api/admin/menu';
      let payload: any = {};

      if (addType === 'menu_item') {
        url = '/api/admin/menu';
        payload = {
          name: addName,
          category: addCategory,
          price: parseInt(addSellingPrice || '0', 10),
          cost_price: addCostPrice ? parseInt(addCostPrice, 10) : null,
          available: true,
        };
      } else if (addType === 'topping') {
        url = '/api/admin/toppings';
        payload = {
          name: addName,
          price_per_50g: parseInt(addSellingPrice || '0', 10),
          cost_price: addCostPrice ? parseInt(addCostPrice, 10) : null,
          available: true,
        };
      } else if (addType === 'sauce') {
        url = '/api/admin/sauces';
        payload = {
          name: addName,
          cost_price: addCostPrice ? parseInt(addCostPrice, 10) : null,
          available: true,
        };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowAddModal(false);
        setAddName('');
        setAddSellingPrice('');
        setAddCostPrice('');
        setMessage(`New ${addType.replace('_', ' ')} inserted successfully!`);
        await fetchItems();
      } else {
        const d = await res.json();
        setAddError(d.message || 'Failed to insert item.');
      }
    } catch {
      setAddError('Network error inserting item.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading pricing data...</div>;

  return (
    <div className="pricing-manager-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bulk Pricing & Margins</h1>
          <p style={{ fontSize: '0.88rem', color: '#6E6E68', margin: '0.2rem 0 0 0' }}>
            Adjust purchase cost prices & customize selling price margins for all items
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="add-btn" onClick={() => setShowAddModal(true)}>
            + Insert New Item
          </button>
          <button className="save-btn" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </div>

      {message && <div className="status-msg">{message}</div>}

      <div className="table-card">
        <table className="pricing-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Type</th>
              <th>Cost (DA)</th>
              <th>Selling Price (DA)</th>
              <th>Net Profit (DA)</th>
              <th>Margin %</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#6E6E68' }}>
                  No items found. Click <strong>+ Insert New Item</strong> to add one.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const cost = item.cost_price || 0;
                const sell = item.selling_price || 0;
                const profit = sell - cost;
                let margin = 0;
                if (sell > 0) margin = (profit / sell) * 100;
                
                const isNegative = profit < 0;

                return (
                  <tr key={`${item.type}-${item.id}`}>
                    <td className="item-name">{item.name}</td>
                    <td className="item-type">
                      <span className={`type-badge type-${item.type}`}>
                        {item.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <input
                        type="number"
                        className="price-input"
                        value={item.cost_price === null ? '' : item.cost_price}
                        onChange={(e) => handleCostChange(item.id, e.target.value)}
                        placeholder="e.g. 50"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        className="price-input"
                        value={item.selling_price === 0 ? '' : item.selling_price}
                        onChange={(e) => handleSellingChange(item.id, e.target.value)}
                        placeholder="e.g. 150"
                        disabled={item.type === 'sauce'}
                      />
                    </td>
                    <td className={`profit-col ${isNegative ? 'negative' : ''}`}>
                      {profit} DA
                    </td>
                    <td>
                      <div className="margin-input-wrap">
                        <input
                          type="number"
                          className={`margin-input ${isNegative ? 'negative' : ''}`}
                          value={Math.round(margin)}
                          onChange={(e) => handleMarginChange(item.id, e.target.value)}
                          disabled={!item.cost_price || item.type === 'sauce'}
                        />
                        <span className="percent-sign">%</span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Insert New Item Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1.5rem' }} onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', width: '100%', maxWidth: '520px', padding: '2rem', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', border: '1px solid #E5E2DA' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #F3F1EC', paddingBottom: '0.85rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 700, color: '#1A1A18', margin: 0 }}>
                Insert New Item to Pricing
              </h2>
              <button style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#6E6E68' }} onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="modal-label">Item Type</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className={`type-tab-btn ${addType === 'menu_item' ? 'active' : ''}`}
                    onClick={() => setAddType('menu_item')}
                  >
                    🍕 Menu Item
                  </button>
                  <button
                    type="button"
                    className={`type-tab-btn ${addType === 'topping' ? 'active' : ''}`}
                    onClick={() => setAddType('topping')}
                  >
                    🧀 Topping
                  </button>
                  <button
                    type="button"
                    className={`type-tab-btn ${addType === 'sauce' ? 'active' : ''}`}
                    onClick={() => setAddType('sauce')}
                  >
                    🧪 Sauce
                  </button>
                </div>
              </div>

              <div>
                <label className="modal-label">Item Name</label>
                <input
                  type="text"
                  className="modal-input"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder={addType === 'menu_item' ? 'e.g. Pizza BBQ Chicken' : addType === 'topping' ? 'e.g. Extra Mozzarella' : 'e.g. Garlic Sauce'}
                  required
                />
              </div>

              {addType === 'menu_item' && (
                <div>
                  <label className="modal-label">Category</label>
                  <select
                    className="modal-input"
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
                  >
                    <option value="Pizza">Pizza</option>
                    <option value="Sides">Sides</option>
                    <option value="Drinks">Drinks</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: addType === 'sauce' ? '1fr' : '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label className="modal-label">Cost Price (COGS in DA)</label>
                  <input
                    type="number"
                    min="0"
                    className="modal-input"
                    value={addCostPrice}
                    onChange={(e) => setAddCostPrice(e.target.value)}
                    placeholder="e.g. 450"
                  />
                </div>

                {addType !== 'sauce' && (
                  <div>
                    <label className="modal-label">{addType === 'topping' ? 'Selling Price / 50g (DA)' : 'Selling Price (DA)'}</label>
                    <input
                      type="number"
                      min="0"
                      className="modal-input"
                      value={addSellingPrice}
                      onChange={(e) => setAddSellingPrice(e.target.value)}
                      placeholder="e.g. 1200"
                      required
                    />
                  </div>
                )}
              </div>

              {addError && <div style={{ color: '#A11D2E', fontSize: '0.85rem', fontWeight: 600 }}>{addError}</div>}

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" style={{ padding: '0.65rem 1.25rem', background: '#FFFFFF', border: '1px solid #E5E2DA', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#1A1A18' }} onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="save-btn" disabled={adding}>
                  {adding ? 'Inserting...' : 'Insert Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .pricing-manager-page {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #FFFFFF;
          padding: 1.5rem 2rem;
          border-radius: 16px;
          border: 1px solid #E5E2DA;
        }

        .page-title {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -0.01em;
          color: #1A1A18;
          margin: 0;
        }

        .add-btn {
          background: #FFFFFF;
          color: #1A1A18;
          border: 1px solid #E5E2DA;
          padding: 0.65rem 1.25rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: background 0.2s;
        }
        .add-btn:hover { background: #F8F6F0; }

        .save-btn {
          background: #A11D2E;
          color: white;
          border: none;
          padding: 0.65rem 1.25rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        .save-btn:hover { opacity: 0.9; }

        .status-msg {
          background: #E8F5E9;
          color: #2E7D32;
          padding: 0.75rem;
          border-radius: 8px;
          font-weight: 500;
          text-align: center;
        }

        .table-card {
          background: #FFFFFF;
          border-radius: 12px;
          border: 1px solid #E5E2DA;
          box-shadow: 0 2px 10px rgba(0,0,0,0.02);
          overflow: hidden;
        }

        .pricing-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .pricing-table th {
          background: #F8F6F0;
          padding: 1rem;
          font-size: 0.8rem;
          font-weight: 700;
          color: #6E6E68;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #E5E2DA;
        }

        .pricing-table td {
          padding: 1rem;
          border-bottom: 1px solid #F3F1EC;
          vertical-align: middle;
        }

        .item-name {
          font-weight: 600;
          color: #1A1A18;
        }

        .type-badge {
          display: inline-block;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: capitalize;
        }
        .type-menu_item { background: rgba(30,75,61,0.08); color: #1E4B3D; }
        .type-topping { background: rgba(212,175,55,0.12); color: #8A6D0B; }
        .type-sauce { background: rgba(161,29,46,0.08); color: #A11D2E; }

        .price-input {
          width: 90px;
          padding: 0.45rem 0.6rem;
          border: 1px solid #E5E2DA;
          border-radius: 6px;
          font-family: var(--font-mono);
          font-size: 0.95rem;
          outline: none;
        }
        .price-input:focus { border-color: #A11D2E; }

        .profit-col {
          font-family: var(--font-mono);
          font-weight: 700;
          color: #1E4B3D;
        }
        .profit-col.negative { color: #A11D2E; }

        .margin-input-wrap {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .margin-input {
          width: 65px;
          padding: 0.45rem 0.6rem;
          border: 1px solid #E5E2DA;
          border-radius: 6px;
          font-family: var(--font-mono);
          font-size: 0.95rem;
          font-weight: 700;
          color: #1E4B3D;
          outline: none;
        }
        .margin-input:focus { border-color: #A11D2E; }
        .margin-input.negative { color: #A11D2E; }

        .percent-sign { font-weight: 700; color: #6E6E68; }

        .modal-label {
          display: block;
          font-size: 0.75rem;
          font-weight: 700;
          color: #6E6E68;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.4rem;
        }

        .modal-input {
          width: 100%;
          padding: 0.65rem 0.85rem;
          border: 1px solid #E5E2DA;
          border-radius: 8px;
          font-size: 0.92rem;
          outline: none;
          box-sizing: border-box;
        }
        .modal-input:focus { border-color: #A11D2E; }

        .type-tab-btn {
          padding: 0.5rem;
          border: 1px solid #E5E2DA;
          background: #FFFFFF;
          border-radius: 8px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          color: #6E6E68;
          transition: all 0.2s;
        }
        .type-tab-btn.active {
          background: #1A1A18;
          color: #FFFFFF;
          border-color: #1A1A18;
        }
      `}</style>
    </div>
  );
}
