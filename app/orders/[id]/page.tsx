'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Order } from '@/lib/types';

const STATUS_LABELS: Record<string, string> = {
  pending:            '⏳ Pending',
  preparing:          '👨‍🍳 Preparing',
  ready_for_pickup:   '📦 Ready for Pickup',
  out_for_delivery:   '🚗 Out for Delivery',
  completed:          '✅ Delivered',
  cancelled:          '❌ Cancelled',
};

const STATUS_ORDER = ['pending', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed'];

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        setError('Order not found or access denied.');
        return;
      }
      const data = await res.json();
      setOrder(data.order);
    } catch {
      setError('Failed to load order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // Poll every 15 seconds
    const timer = setInterval(fetchOrder, 15000);
    return () => clearInterval(timer);
  }, [id]);

  if (loading) return <div className="page"><div className="container"><div className="spinner" /></div></div>;
  if (error) return <div className="page"><div className="container"><div className="alert-error">{error}</div></div></div>;
  if (!order) return null;

  const statusIdx = STATUS_ORDER.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '640px' }}>
        <div className="page-header">
          <h1>Order Status</h1>
          <p style={{ fontFamily: 'monospace', fontSize: '.85rem' }}>ID: {order.id}</p>
        </div>

        {/* Status banner */}
        <div className={`status-banner ${isCancelled ? 'cancelled' : ''}`}>
          <span className={`badge badge-${order.status}`}>{STATUS_LABELS[order.status]}</span>
          <p className="status-time">
            Placed {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        {/* Progress bar (skip if cancelled) */}
        {!isCancelled && (
          <div className="progress-track">
            {STATUS_ORDER.slice(0, order.delivery_method === 'pickup' ? 4 : 5).map((s, i) => (
              <div key={s} className={`progress-step ${i <= statusIdx ? 'done' : ''}`}>
                <div className="progress-dot" />
                <span>{STATUS_LABELS[s]}</span>
                {i < STATUS_ORDER.length - 1 && <div className="progress-line" />}
              </div>
            ))}
          </div>
        )}

        {/* Order details */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Items</h3>
          {order.items.map((item) => (
            <div key={item.id} className="order-item-row">
              <span>{item.name} × {item.quantity}</span>
              <span>{(item.price_at_order * item.quantity).toLocaleString()} DA</span>
            </div>
          ))}
          <hr style={{ borderColor: 'var(--color-border)', margin: '1rem 0' }} />
          <div className="order-item-row">
            <strong>Total</strong>
            <strong>{order.total.toLocaleString()} DA</strong>
          </div>
        </div>

        {/* Delivery info */}
        {order.delivery_method === 'delivery' && (order.delivery_address || order.delivery_lat) && (
          <div className="card" style={{ marginTop: '1rem' }}>
            <h3 style={{ marginBottom: '.75rem' }}>Delivery details</h3>
            {order.delivery_address && <p style={{ marginBottom: '.5rem' }}>📍 {order.delivery_address}</p>}
            {order.delivery_lat && order.delivery_lng && (
              <p style={{ fontSize: '.85rem', color: 'var(--color-muted)' }}>
                GPS: {Number(order.delivery_lat).toFixed(5)}, {Number(order.delivery_lng).toFixed(5)}
              </p>
            )}
            {order.delivery_instructions && (
              <p style={{ fontSize: '.85rem', marginTop: '.5rem' }}>📝 {order.delivery_instructions}</p>
            )}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={fetchOrder}>↻ Refresh</button>
        </div>
      </div>

      <style>{`
        .status-banner { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .75rem; }
        .status-banner .badge { font-size: .9rem; padding: .4rem 1rem; }
        .status-time { font-size: .82rem; color: var(--color-muted); }
        .progress-track { display: flex; align-items: flex-start; gap: 0; position: relative; }
        .progress-step { display: flex; flex-direction: column; align-items: center; flex: 1; position: relative; font-size: .72rem; text-align: center; color: var(--color-muted); gap: .4rem; }
        .progress-dot { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--color-border); background: var(--color-bg); position: relative; z-index: 1; transition: all .3s; }
        .progress-step.done .progress-dot { background: var(--color-accent); border-color: var(--color-accent); }
        .progress-step.done { color: var(--color-text); }
        .progress-line { position: absolute; top: 7px; left: 50%; width: 100%; height: 2px; background: var(--color-border); z-index: 0; }
        .progress-step.done .progress-line { background: var(--color-accent); }
        .order-item-row { display: flex; justify-content: space-between; margin-bottom: .6rem; font-size: .9rem; }
      `}</style>
    </div>
  );
}
