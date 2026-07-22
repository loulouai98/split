'use client';

import { useEffect, useState } from 'react';
import { Order } from '@/lib/types';

const STATUS_OPTIONS = ['pending', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed', 'cancelled'];
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending', preparing: 'Preparing', ready_for_pickup: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery', completed: 'Completed', cancelled: 'Cancelled',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<(Order & { user?: { name: string; email: string | null; phone: string | null } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) { setError('Failed to load orders.'); return; }
      const data = await res.json();
      setOrders(data.orders);
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const t = setInterval(fetchOrders, 20000);
    return () => clearInterval(t);
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ status }),
        credentials: 'include',
      });
      if (res.ok) await fetchOrders();
      else setError('Failed to update status.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1>Orders</h1>
          <p>{orders.length} total</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchOrders}>↻ Refresh</button>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {!loading && orders.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>No orders yet.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {orders.map((order) => (
          <div key={order.id} className="card admin-order-card">
            <div className="aoc-header">
              <div>
                <span className={`badge badge-${order.status}`}>{STATUS_LABELS[order.status]}</span>
                <p style={{ marginTop: '.35rem', fontSize: '.82rem', color: 'var(--color-muted)' }}>
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>{order.total.toLocaleString()} DA</strong>
                <p style={{ fontSize: '.82rem', color: 'var(--color-muted)' }}>
                  {order.delivery_method === 'delivery' ? '🚗 Delivery' : '🏪 Pickup'}
                </p>
              </div>
            </div>

            {order.user && (
              <p style={{ fontSize: '.85rem', color: 'var(--color-muted)', marginBottom: '.75rem' }}>
                👤 {order.user.name} — {order.user.email || order.user.phone}
              </p>
            )}

            {/* Items */}
            <div className="aoc-items">
              {order.items.map((item) => (
                <span key={item.id} className="aoc-item-chip">
                  {item.name} ×{item.quantity}
                </span>
              ))}
            </div>

            {/* Status update */}
            <div className="aoc-footer">
              <label style={{ fontSize: '.82rem', color: 'var(--color-muted)' }}>Update status:</label>
              <select
                value={order.status}
                disabled={updating === order.id}
                onChange={(e) => updateStatus(order.id, e.target.value)}
                className="status-select"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
              {updating === order.id && <span style={{ fontSize: '.8rem', color: 'var(--color-muted)' }}>Updating…</span>}
            </div>

            {order.delivery_address && (
              <p style={{ fontSize: '.82rem', color: 'var(--color-muted)', marginTop: '.5rem' }}>
                📍 {order.delivery_address}
              </p>
            )}
          </div>
        ))}
      </div>

      <style>{`
        .admin-order-card { }
        .aoc-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: .75rem; }
        .aoc-items { display: flex; flex-wrap: wrap; gap: .4rem; margin-bottom: .75rem; }
        .aoc-item-chip { background: var(--color-surface-2); border: 1px solid var(--color-border); padding: .2rem .6rem; border-radius: 999px; font-size: .78rem; }
        .aoc-footer { display: flex; align-items: center; gap: .75rem; }
        .status-select {
          background: var(--color-surface-2);
          border: 1px solid var(--color-border);
          color: var(--color-text);
          border-radius: var(--radius-sm);
          padding: .35rem .6rem;
          font-size: .85rem;
          outline: none;
        }
        .status-select:focus { border-color: var(--color-accent); }
      `}</style>
    </div>
  );
}
