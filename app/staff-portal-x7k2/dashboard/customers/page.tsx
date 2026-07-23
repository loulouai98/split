'use client';

import { useEffect, useState } from 'react';
import ConfirmModal from '@/app/components/ConfirmModal';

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
  const [updatingPoints, setUpdatingPoints] = useState(false);

  // Reset password modal state
  const [passwordCustomer, setPasswordCustomer] = useState<CustomerUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<CustomerUser | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 4000); };

  const openPointsModal = (c: CustomerUser) => {
    setSelectedCustomer(c);
    setPointsInput(String(c.points_balance));
    setError('');
  };

  const openPasswordModal = (c: CustomerUser) => {
    setPasswordCustomer(c);
    setNewPassword('');
    setError('');
  };

  const handleUpdatePoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setUpdatingPoints(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/customers/${selectedCustomer.id}/points`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ points_balance: parseInt(pointsInput) }),
        credentials: 'include',
      });
      if (res.ok) {
        flash(`Updated points balance for ${selectedCustomer.name} to ${pointsInput} pts!`);
        setSelectedCustomer(null);
        await fetchCustomers();
      } else {
        const d = await res.json();
        setError(d.message || 'Failed to update points.');
      }
    } finally {
      setUpdatingPoints(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordCustomer || !newPassword) return;
    setUpdatingPassword(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/customers/${passwordCustomer.id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ password: newPassword }),
        credentials: 'include',
      });
      if (res.ok) {
        flash(`Password for customer "${passwordCustomer.name}" updated successfully!`);
        setPasswordCustomer(null);
        setNewPassword('');
      } else {
        const d = await res.json();
        setError(d.message || 'Failed to update password.');
      }
    } finally {
      setUpdatingPassword(false);
    }
  };

  const executeDeleteCustomer = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/customers/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        flash(`Deleted customer account "${deleteTarget.name}" successfully!`);
        setDeleteTarget(null);
        await fetchCustomers();
      } else {
        const d = await res.json();
        setError(d.message || 'Failed to delete customer.');
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="customers-demo-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <h1 className="customers-page-title">Loyalty Members & Customer Accounts</h1>
          <p style={{ fontSize: '0.88rem', color: '#6E6E68', margin: '2px 0 0' }}>
            Manage customer points, modify account passwords, or remove accounts.
          </p>
        </div>
        <span style={{ background: '#1A1A18', color: '#FFFFFF', fontWeight: 700, padding: '6px 14px', borderRadius: '999px', fontSize: '0.82rem' }}>
          {customers.length} Members Total
        </span>
      </div>

      {successMsg && <div style={{ background: '#E8F5E9', color: '#2E7D32', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontWeight: 600 }}>✓ {successMsg}</div>}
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
                  <th style={{ textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: '#6E6E68' }}>
                      No registered customer accounts found.
                    </td>
                  </tr>
                )}
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div>
                        <strong className="cust-name-text">{c.name}</strong>
                      </div>
                    </td>
                    <td>{c.email || 'N/A'}</td>
                    <td>{c.phone || 'N/A'}</td>
                    <td>
                      <span className="gold-pts-text">
                        ★ {c.points_balance} pts
                      </span>
                    </td>
                    <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn-action-pill btn-points"
                          onClick={() => openPointsModal(c)}
                        >
                          Modify Points
                        </button>
                        <button
                          type="button"
                          className="btn-action-pill btn-password"
                          onClick={() => openPasswordModal(c)}
                        >
                          🔑 Password
                        </button>
                        <button
                          type="button"
                          className="btn-action-pill btn-delete"
                          onClick={() => setDeleteTarget(c)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modern Confirm Delete Customer Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title={`Delete Customer "${deleteTarget?.name}"?`}
        message={`Are you sure you want to permanently delete the customer account for ${deleteTarget?.name} (${deleteTarget?.email || deleteTarget?.phone})? All points and login access will be removed.`}
        confirmText={deleting ? 'Deleting...' : 'Confirm Delete Account'}
        cancelText="Cancel"
        variant="danger"
        onConfirm={executeDeleteCustomer}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Modify Points Modal */}
      {selectedCustomer && (
        <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="demo-white-card modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440, padding: '1.75rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#1A1A18', marginBottom: '.4rem' }}>
              Adjust Loyalty Points
            </h3>
            <p style={{ fontSize: '.85rem', color: '#6E6E68', marginBottom: '1.25rem' }}>
              Customer: <strong>{selectedCustomer.name}</strong> ({selectedCustomer.email || selectedCustomer.phone})
            </p>

            <form onSubmit={handleUpdatePoints} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1A1A18', display: 'block', marginBottom: '4px' }}>
                  New Points Balance
                </label>
                <input
                  type="number"
                  min="0"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  required
                  autoFocus
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #E5E2DA', fontSize: '0.95rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setSelectedCustomer(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={updatingPoints}>
                  {updatingPoints ? 'Updating…' : 'Save Balance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modify Password Modal */}
      {passwordCustomer && (
        <div className="modal-overlay" onClick={() => setPasswordCustomer(null)}>
          <div className="demo-white-card modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440, padding: '1.75rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#1A1A18', marginBottom: '.4rem' }}>
              🔑 Reset Customer Password
            </h3>
            <p style={{ fontSize: '.85rem', color: '#6E6E68', marginBottom: '1.25rem' }}>
              Set a new login password for <strong>{passwordCustomer.name}</strong> ({passwordCustomer.email || passwordCustomer.phone}).
            </p>

            <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1A1A18', display: 'block', marginBottom: '4px' }}>
                  New Password
                </label>
                <input
                  type="text"
                  placeholder="Enter new password (min 6 characters)"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoFocus
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #E5E2DA', fontSize: '0.95rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setPasswordCustomer(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={updatingPassword}>
                  {updatingPassword ? 'Saving Password…' : 'Update Password'}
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
          margin: 0;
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

        .btn-action-pill {
          font-weight: 700;
          font-size: 0.78rem;
          padding: 6px 12px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .btn-points {
          background: #1A1A18;
          color: #FFFFFF;
          border: none;
        }
        .btn-points:hover { opacity: 0.9; }

        .btn-password {
          background: #FFFFFF;
          color: #1E4B3D;
          border: 1px solid #1E4B3D;
        }
        .btn-password:hover { background: rgba(30,75,61,0.08); }

        .btn-delete {
          background: #FFFFFF;
          color: #A11D2E;
          border: 1px solid #A11D2E;
        }
        .btn-delete:hover { background: rgba(161,29,46,0.08); }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.6); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
      `}</style>
    </div>
  );
}
