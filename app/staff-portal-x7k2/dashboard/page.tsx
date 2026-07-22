'use client';

import { useEffect, useState } from 'react';
import { Order, SelectedTopping } from '@/lib/types';

const STATUS_OPTIONS = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed', 'declined'];
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery',
  completed: 'Completed',
  declined: 'Declined',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<(Order & { user?: { name: string; email: string | null; phone: string | null; points_balance?: number } })[]>([]);
  const [storeOpen, setStoreOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [togglingStore, setTogglingStore] = useState(false);

  // Decline modal state
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
  const [declineReasonInput, setDeclineReasonInput] = useState('');

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, customRes] = await Promise.all([
        fetch('/api/admin/orders', { credentials: 'include', headers: { Accept: 'application/json' } }),
        fetch('/api/admin/customization', { credentials: 'include', headers: { Accept: 'application/json' } }),
      ]);
      
      if (!ordersRes.ok) { setError('Failed to load orders.'); return; }
      const ordersData = await ordersRes.json();
      setOrders(ordersData.orders || []);

      if (customRes.ok) {
        const customData = await customRes.json();
        setStoreOpen(customData.store_open);
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const t = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(t);
  }, []);

  const toggleStoreStatus = async () => {
    setTogglingStore(true);
    try {
      const res = await fetch('/api/admin/settings/store-status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ store_open: !storeOpen }),
        credentials: 'include',
      });
      if (res.ok) {
        setStoreOpen(!storeOpen);
      }
    } finally {
      setTogglingStore(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    if (newStatus === 'declined') {
      setDeclineTargetId(orderId);
      setDeclineReasonInput('');
      return;
    }
    await updateStatus(orderId, newStatus, null);
  };

  const updateStatus = async (orderId: string, status: string, declineReason: string | null) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ status, decline_reason: declineReason }),
        credentials: 'include',
      });
      if (res.ok) {
        setDeclineTargetId(null);
        await fetchDashboardData();
      } else {
        setError('Failed to update status.');
      }
    } finally {
      setUpdating(null);
    }
  };

  const confirmDecline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!declineTargetId) return;
    updateStatus(declineTargetId, 'declined', declineReasonInput);
  };

  return (
    <div className="admin-light-page">
      {/* Top Admin Header & Store Status Control */}
      <div className="admin-light-card" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: 0, color: '#1A1A18' }}>Incoming Orders Feed</h1>
          <p style={{ fontSize: '.85rem', color: '#6E6E68', margin: 0 }}>
            {orders.length} total orders · Live feed (auto-updates every 10s)
          </p>
        </div>

        {/* Level 1 Availability: Store Open / Closed Toggle Switch */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <span style={{ fontSize: '.88rem', fontWeight: 600, color: storeOpen ? '#1E4B3D' : '#A11D2E' }}>
              {storeOpen ? '🟢 Store OPEN' : '🔴 Store CLOSED'}
            </span>
            <button
              className={`btn btn-sm ${storeOpen ? 'btn-danger' : 'btn-primary'}`}
              onClick={toggleStoreStatus}
              disabled={togglingStore}
            >
              {togglingStore ? 'Updating…' : storeOpen ? 'Close Store' : 'Open Store'}
            </button>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchDashboardData}>↻ Refresh Feed</button>
        </div>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {!loading && orders.length === 0 && (
        <div className="admin-light-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: '#6E6E68' }}>No incoming orders yet.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {orders.map((order) => (
          <div key={order.id} className="admin-light-card admin-order-card">
            <div className="aoc-header">
              <div>
                <span className={`badge badge-${order.status}`}>{STATUS_LABELS[order.status]}</span>
                <p style={{ marginTop: '.35rem', fontSize: '.82rem', color: '#6E6E68' }}>
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: '#1A1A18' }}>
                  {order.total.toLocaleString()} DA
                </strong>
                {order.points_spent > 0 && (
                  <span style={{ display: 'block', fontSize: '.78rem', color: '#A11D2E', fontWeight: 600 }}>
                    + {order.points_spent.toLocaleString()} pts redeemed
                  </span>
                )}
                {order.points_earned > 0 && (
                  <span style={{ display: 'block', fontSize: '.75rem', color: '#1E4B3D', fontWeight: 600 }}>
                    +{order.points_earned.toLocaleString()} pts earn {order.points_awarded ? '(Awarded)' : ''}
                  </span>
                )}
                <p style={{ fontSize: '.82rem', color: '#6E6E68', marginTop: '.2rem' }}>
                  {order.delivery_method === 'delivery' ? '🚗 Delivery' : '🏪 Pickup'}
                </p>
              </div>
            </div>

            {order.user && (
              <p style={{ fontSize: '.85rem', color: '#6E6E68', marginBottom: '.75rem' }}>
                👤 <strong>{order.user.name}</strong> — {order.user.email || order.user.phone}
                {order.user.points_balance !== undefined && (
                  <span style={{ marginLeft: '.5rem', color: '#D4AF37', fontWeight: 700 }}>
                    (Bal: {order.user.points_balance} pts)
                  </span>
                )}
              </p>
            )}

            {/* Items with sauce & toppings breakdown */}
            <div className="aoc-items-list" style={{ marginBottom: '.75rem' }}>
              {order.items.map((item) => {
                const toppingsArray: SelectedTopping[] = typeof item.toppings === 'string'
                  ? JSON.parse(item.toppings || '[]')
                  : (item.toppings || []);

                return (
                  <div key={item.id} className="aoc-item-block" style={{ borderBottom: '1px dashed #E5E2DA', paddingBottom: '.4rem', marginBottom: '.4rem' }}>
                    <div className="aoc-item-row">
                      <span className="aoc-item-chip">
                        {item.name} ×{item.quantity}
                        {item.redeem_with_points && (
                          <span style={{ marginLeft: '.3rem', color: '#A11D2E' }}>[⭐ {item.points_spent} pts]</span>
                        )}
                      </span>
                      <span style={{ fontSize: '.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                        {(item.price_at_order * item.quantity).toLocaleString()} DA
                      </span>
                    </div>

                    {item.base_sauce && (
                      <p style={{ fontSize: '.78rem', color: '#6E6E68', margin: '0 0 .15rem' }}>
                        Sauce: <strong>{item.base_sauce}</strong>
                      </p>
                    )}
                    {toppingsArray.length > 0 && (
                      <p style={{ fontSize: '.78rem', color: '#6E6E68', margin: '0 0 .15rem' }}>
                        Toppings: {toppingsArray.map(t => `${t.name} (+${t.grams}g, +${t.price}DA)`).join(', ')}
                      </p>
                    )}
                    {item.special_instructions && (
                      <span className="aoc-item-instruction">
                        📝 Note: &quot;{item.special_instructions}&quot;
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Delivery address / instructions */}
            {order.delivery_address && (
              <p style={{ fontSize: '.82rem', color: '#6E6E68', marginBottom: '.3rem' }}>
                📍 Address: {order.delivery_address}
              </p>
            )}
            {order.delivery_instructions && (
              <p style={{ fontSize: '.82rem', color: '#6E6E68', marginBottom: '.3rem' }}>
                📝 Delivery Note: {order.delivery_instructions}
              </p>
            )}
            {order.decline_reason && (
              <p style={{ fontSize: '.82rem', color: '#A11D2E', marginBottom: '.3rem' }}>
                ❌ Decline Reason: {order.decline_reason}
              </p>
            )}

            {/* Status update control */}
            <div className="aoc-footer">
              <label style={{ fontSize: '.82rem', color: '#6E6E68' }}>Change status:</label>
              <select
                value={order.status}
                disabled={updating === order.id}
                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                className="status-select-light"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
              {updating === order.id && <span style={{ fontSize: '.8rem', color: '#6E6E68' }}>Updating…</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Decline Reason Modal */}
      {declineTargetId && (
        <div className="modal-overlay" onClick={() => setDeclineTargetId(null)}>
          <div className="admin-light-card modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '.75rem' }}>Decline Order</h3>
            <p style={{ fontSize: '.88rem', color: '#6E6E68', marginBottom: '1rem' }}>
              Please provide an optional reason for declining this order. Any points spent on this order will be automatically refunded to the customer.
            </p>
            <form onSubmit={confirmDecline} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="decline-reason">Reason for decline</label>
                <input
                  id="decline-reason"
                  type="text"
                  placeholder="e.g. Store out of stock, Outside delivery area..."
                  value={declineReasonInput}
                  onChange={(e) => setDeclineReasonInput(e.target.value)}
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeclineTargetId(null)}>Cancel</button>
                <button type="submit" className="btn btn-danger btn-sm">Confirm Decline</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .admin-light-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.03);
          color: #1A1A18;
        }
        .aoc-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: .75rem; }
        .aoc-items-list { display: flex; flex-direction: column; gap: .35rem; }
        .aoc-item-row { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-bottom: .2rem; }
        .aoc-item-chip { background: #F3F1EC; border: 1px solid #E5E2DA; padding: .2rem .6rem; border-radius: 999px; font-size: .78rem; font-weight: 600; color: #1A1A18; }
        .aoc-item-instruction { font-size: .78rem; color: #A11D2E; font-style: italic; display: block; }
        .aoc-footer { display: flex; align-items: center; gap: .75rem; margin-top: .5rem; }
        .status-select-light {
          background: #FAF9F6;
          border: 1px solid #E5E2DA;
          color: #1A1A18;
          border-radius: var(--radius-sm);
          padding: .35rem .6rem;
          font-size: .85rem;
          outline: none;
          font-weight: 600;
        }
        .status-select-light:focus { border-color: #1E4B3D; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
        .modal-box { max-width: 440px; width: 100%; }
      `}</style>
    </div>
  );
}
