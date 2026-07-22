'use client';

import { useEffect, useState } from 'react';

interface CustomerUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  points_balance: number;
  created_at: string | null;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modify points modal state
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerUser | null>(null);
  const [pointsInput, setPointsInput] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/admin/customers', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) { setError('Failed to load customer directory.'); return; }
      const data = await res.json();
      setCustomers(data.customers || []);
    } catch {
      setError('Network error loading customers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    const t = setInterval(fetchCustomers, 10000);
    return () => clearInterval(t);
  }, []);

  const openModifyModal = (c: CustomerUser) => {
    setSelectedCustomer(c);
    setPointsInput(String(c.points_balance));
    setError('');
  };

  const handleUpdatePoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setUpdating(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/customers/${selectedCustomer.id}/points`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ points_balance: parseInt(pointsInput) }),
        credentials: 'include',
      });
      if (res.ok) {
        setSuccessMsg(`Updated points balance for ${selectedCustomer.name} to ${pointsInput} pts!`);
        setTimeout(() => setSuccessMsg(''), 4000);
        setSelectedCustomer(null);
        await fetchCustomers();
      } else {
        const d = await res.json();
        setError(d.message || 'Failed to update points.');
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="customers-demo-page">
      <h1 className="customers-page-title">Loyalty Members</h1>

      {successMsg && <div className="badge badge-completed" style={{ display: 'block', padding: '10px 14px', marginBottom: '1rem', fontSize: '.88rem' }}>✓ {successMsg}</div>}
      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {!loading && (
        <div className="demo-white-card customers-table-card">
          <div className="table-responsive">
            <table className="customers-data-table">
              <thead>
                <tr>
                  <th>CUSTOMER PROFILE</th>
                  <th>EMAIL ADDRESS</th>
                  <th>PHONE</th>
                  <th>LOYALTY BALANCE</th>
                  <th>JOIN DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#6E6E68' }}>
                      No registered loyalty members found.
                    </td>
                  </tr>
                )}
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><strong className="cust-name-text">{c.name}</strong></td>
                    <td>{c.email || 'N/A'}</td>
                    <td>{c.phone || 'N/A'}</td>
                    <td>
                      <span className="gold-pts-text">
                        ★ {c.points_balance} pts
                      </span>
                    </td>
                    <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <button className="btn-modify-pts-black" onClick={() => openModifyModal(c)}>
                        Modify Points
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modify Points Modal */}
      {selectedCustomer && (
        <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="demo-white-card modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#1A1A18', marginBottom: '.4rem' }}>
              Adjust Points Balance
            </h3>
            <p style={{ fontSize: '.85rem', color: '#6E6E68', marginBottom: '1.25rem' }}>
              Customer: <strong>{selectedCustomer.name}</strong> ({selectedCustomer.email || selectedCustomer.phone})
            </p>

            <form onSubmit={handleUpdatePoints} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>New Points Balance</label>
                <input
                  type="number"
                  min="0"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setSelectedCustomer(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={updating}>
                  {updating ? 'Updating…' : 'Save Balance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .customers-page-title {
          font-family: var(--font-serif);
          font-size: 1.85rem;
          font-weight: 800;
          color: #1A1A18;
          margin-bottom: 1.25rem;
        }

        .demo-white-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 16px;
          padding: 0;
          box-shadow: 0 2px 10px rgba(0,0,0,0.03);
          overflow: hidden;
        }

        .customers-data-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.9rem;
          color: #1A1A18;
        }

        .customers-data-table th {
          background: #F8F6F0;
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          color: #6E6E68;
          letter-spacing: 0.05em;
          padding: 14px 18px;
          border-bottom: 1px solid #E5E2DA;
        }

        .customers-data-table td {
          padding: 14px 18px;
          border-bottom: 1px solid #F3F1EC;
          font-size: 0.9rem;
        }

        .customers-data-table tbody tr:hover { background: #FAF9F6; }

        .cust-name-text { color: #1A1A18; font-weight: 700; }

        .gold-pts-text {
          color: #C5A059;
          font-weight: 800;
          font-family: var(--font-mono);
          font-size: 0.92rem;
        }

        .btn-modify-pts-black {
          background: #1A1A18;
          color: #FFFFFF;
          border: none;
          font-weight: 700;
          font-size: 0.8rem;
          padding: 6px 14px;
          border-radius: 999px;
          cursor: pointer;
          transition: opacity 0.2s;
        }

        .btn-modify-pts-black:hover { opacity: 0.9; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
      `}</style>
    </div>
  );
}
