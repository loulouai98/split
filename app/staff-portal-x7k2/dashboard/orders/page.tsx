'use client';

import { useEffect, useState } from 'react';
import { Order, SelectedTopping } from '@/lib/types';

const STATUS_FILTERS = ['all', 'pending', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed', 'declined'];

const STATUS_LABELS: Record<string, string> = {
  all: 'All',
  pending: 'Pending',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready For Pickup',
  out_for_delivery: 'Out For Delivery',
  completed: 'Completed',
  declined: 'Cancelled',
};

export default function AdminOrdersManagementPage() {
  const [orders, setOrders] = useState<(Order & { user?: { name: string; email: string | null; phone: string | null } })[]>([]);
  const [filter, setFilter] = useState('all');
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
      setOrders(data.orders || []);
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const t = setInterval(fetchOrders, 10000);
    return () => clearInterval(t);
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include',
      });
      if (res.ok) await fetchOrders();
    } finally {
      setUpdating(null);
    }
  };

  const STATUS_PRIORITY: Record<string, number> = {
    pending: 1,
    preparing: 2,
    ready_for_pickup: 3,
    out_for_delivery: 4,
    completed: 5,
    declined: 6,
    cancelled: 6,
  };

  const sortOrdersByPriority = (list: typeof orders) => {
    return [...list].sort((a, b) => {
      const pA = STATUS_PRIORITY[a.status] || 99;
      const pB = STATUS_PRIORITY[b.status] || 99;
      if (pA !== pB) return pA - pB;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  };

  const rawFiltered = filter === 'all'
    ? orders
    : orders.filter(o => o.status === filter);

  const filteredOrders = sortOrdersByPriority(rawFiltered);

  return (
    <div className="admin-orders-demo-page">
      {/* Page Header with Title & Status Filter Pills */}
      <div className="orders-header-row">
        <h1 className="orders-page-title">Order Management</h1>

        <div className="status-filter-pills">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              className={`filter-pill-btn${filter === st ? ' active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {STATUS_LABELS[st]}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {loading && <div className="spinner" />}

      {!loading && filteredOrders.length === 0 && (
        <div className="demo-white-card" style={{ textAlign: 'center', padding: '3rem', color: '#6E6E68' }}>
          No orders found matching status: &quot;{filter}&quot;
        </div>
      )}

      {/* Order Cards matching Screenshot */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {filteredOrders.map((order) => (
          <div key={order.id} className="demo-white-card order-demo-card">
            {/* Header: Order ID & Status Badge */}
            <div className="card-top-bar">
              <div>
                <div className="order-id-title">Order #{order.id.slice(0, 8)}</div>
                <div className="order-meta-sub">
                  Type: <span className="meta-bold">{order.delivery_method.toUpperCase()}</span> ·{' '}
                  Payment: <span className="meta-bold">ON-DELIVERY</span> ·{' '}
                  {new Date(order.created_at).toLocaleString()}
                </div>
              </div>
              <span className={`status-badge-pill ${order.status}`}>
                {order.status === 'completed' ? 'COMPLETED' : order.status.toUpperCase().replace(/_/g, ' ')}
              </span>
            </div>

            {/* ORDERED ITEMS section */}
            <div className="ordered-items-section">
              <div className="section-small-title">ORDERED ITEMS</div>
              <div className="items-table">
                {order.items.map((item) => {
                  const toppingsArray: SelectedTopping[] = typeof item.toppings === 'string'
                    ? JSON.parse(item.toppings || '[]')
                    : (item.toppings || []);

                  return (
                    <div key={item.id} className="item-line-row">
                      <div className="item-left-info">
                        <div className="item-name-qty">
                          {item.quantity}x {item.name} — {item.price_at_order * item.quantity} DA
                        </div>

                        {item.base_sauce && (
                          <div className="item-sub-detail">
                            🫙 Base: {item.base_sauce}
                          </div>
                        )}

                        {toppingsArray.length > 0 && (
                          <div className="item-sub-detail toppings-text">
                            {toppingsArray.map(t => `${t.name} (${t.grams}g)`).join(', ')}
                          </div>
                        )}

                        {item.special_instructions && (
                          <span className="spec-note-chip">
                            📝 {item.special_instructions}
                          </span>
                        )}
                      </div>

                      <div className="item-right-price">
                        {(item.price_at_order * item.quantity).toLocaleString()} DA
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DELIVERY LOCATION gray box */}
            {(order.delivery_address || order.delivery_instructions) && (
              <div className="location-grey-block">
                <div className="location-title">DELIVERY LOCATION:</div>
                {order.delivery_address && <div className="location-text">{order.delivery_address}</div>}
                {order.delivery_instructions && (
                  <div className="location-note">Note: {order.delivery_instructions}</div>
                )}
              </div>
            )}

            {/* Footer: Customer & Total + Admin Status Control */}
            <div className="card-footer-bar">
              <div className="customer-info-text">
                Customer: <strong>{order.user?.name || 'Guest'}</strong> ({order.user?.email || order.user?.phone || 'N/A'})
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <select
                  value={order.status}
                  disabled={updating === order.id}
                  onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                  className="status-select-pill"
                >
                  <option value="pending">Pending</option>
                  <option value="preparing">Preparing</option>
                  <option value="ready_for_pickup">Ready For Pickup</option>
                  <option value="out_for_delivery">Out For Delivery</option>
                  <option value="completed">Completed</option>
                  <option value="declined">Cancelled</option>
                </select>

                <div className="total-cash-price">
                  <span className="total-label">Cash/Card Total</span>
                  <span className="total-num">{order.total.toLocaleString()} DA</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .orders-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .orders-page-title {
          font-family: var(--font-serif);
          font-size: 1.85rem;
          font-weight: 800;
          color: #1A1A18;
          margin: 0;
        }

        .status-filter-pills {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
        }

        .filter-pill-btn {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          color: #1A1A18;
          font-size: 0.8rem;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-pill-btn.active {
          background: #1A1A18;
          color: #FFFFFF;
          border-color: #1A1A18;
        }

        .demo-white-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 2px 10px rgba(0,0,0,0.03);
        }

        .card-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #F3F1EC;
          padding-bottom: 0.75rem;
          margin-bottom: 1rem;
        }

        .order-id-title {
          font-family: var(--font-serif);
          font-size: 1.2rem;
          font-weight: 800;
          color: #1A1A18;
        }

        .order-meta-sub {
          font-size: 0.82rem;
          color: #6E6E68;
          margin-top: 2px;
        }

        .meta-bold { font-weight: 700; color: #1A1A18; }

        .status-badge-pill {
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          padding: 4px 12px;
          border-radius: 999px;
          text-transform: uppercase;
        }

        .status-badge-pill.completed {
          background: rgba(30, 75, 61, 0.1);
          color: #1E4B3D;
        }

        .status-badge-pill.pending { background: rgba(217, 119, 6, 0.12); color: #B45309; }
        .status-badge-pill.preparing { background: rgba(147, 51, 234, 0.12); color: #6B21A8; }
        .status-badge-pill.out_for_delivery { background: rgba(2, 132, 199, 0.12); color: #0369A1; }
        .status-badge-pill.declined { background: rgba(161, 29, 46, 0.12); color: #A11D2E; }

        .section-small-title {
          font-size: 0.75rem;
          font-weight: 800;
          color: #9CA3AF;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }

        .items-table {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          margin-bottom: 1rem;
        }

        .item-line-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #F3F1EC;
        }

        .item-name-qty {
          font-size: 0.92rem;
          font-weight: 600;
          color: #1A1A18;
        }

        .item-sub-detail {
          font-size: 0.8rem;
          color: #6E6E68;
          margin-top: 2px;
        }

        .spec-note-chip {
          display: inline-block;
          background: #F3F1EC;
          border: 1px solid #E5E2DA;
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 0.78rem;
          color: #A11D2E;
          margin-top: 4px;
        }

        .item-right-price {
          font-family: var(--font-mono);
          font-size: 0.92rem;
          font-weight: 700;
          color: #1A1A18;
        }

        .location-grey-block {
          background: #F8F6F0;
          border: 1px solid #E5E2DA;
          border-radius: 10px;
          padding: 0.75rem 1rem;
          margin-bottom: 1rem;
        }

        .location-title {
          font-size: 0.72rem;
          font-weight: 800;
          color: #6E6E68;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }

        .location-text { font-size: 0.88rem; font-weight: 500; color: #1A1A18; }
        .location-note { font-size: 0.8rem; color: #6E6E68; margin-top: 2px; }

        .card-footer-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 0.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .customer-info-text {
          font-size: 0.86rem;
          color: #4B5563;
        }

        .total-cash-price {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .total-label { font-size: 0.75rem; color: #6E6E68; }
        .total-num { font-family: var(--font-mono); font-size: 1.2rem; font-weight: 800; color: #1A1A18; }

        .status-select-pill {
          background: #FAF9F6;
          border: 1px solid #E5E2DA;
          border-radius: 8px;
          padding: 4px 10px;
          font-size: 0.82rem;
          font-weight: 600;
          color: #1A1A18;
          outline: none;
        }
      `}</style>
    </div>
  );
}
