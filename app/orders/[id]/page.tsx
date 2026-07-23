'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Order, SelectedTopping } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

const STATUS_LABELS: Record<string, string> = {
  pending:            '⏳ Pending',
  accepted:           '👍 Accepted',
  preparing:          '👨‍🍳 Preparing',
  ready_for_pickup:   '📦 Ready for Pickup',
  out_for_delivery:   '🚗 Out for Delivery',
  completed:          '✅ Delivered',
  declined:           '❌ Declined',
};

const STATUS_ORDER = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'completed'];
const STATUS_ORDER_PICKUP = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'completed'];

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { refreshUser } = useAuth();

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
      refreshUser();
    } catch {
      setError('Failed to load order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const timer = setInterval(fetchOrder, 10000);
    return () => clearInterval(timer);
  }, [id]);

  if (loading) return <div className="page"><div className="container"><div className="spinner" /></div></div>;
  if (error) return <div className="page"><div className="container"><div className="alert-error">{error}</div></div></div>;
  if (!order) return null;

  const stepsList = order.delivery_method === 'pickup' ? STATUS_ORDER_PICKUP : STATUS_ORDER;
  let currentStatusKey = order.status;
  if (order.delivery_method === 'pickup' && order.status === 'out_for_delivery') currentStatusKey = 'ready_for_pickup';
  if (order.delivery_method === 'delivery' && order.status === 'ready_for_pickup') currentStatusKey = 'out_for_delivery';
  
  const statusIdx = stepsList.indexOf(currentStatusKey);
  const isDeclined = order.status === 'declined';
  const isCompleted = order.status === 'completed';

  const waText = encodeURIComponent(`Hello Lou's Pizza, I need help with my order #${order.id}`);
  const mailSubject = encodeURIComponent(`Help with order #${order.id}`);
  const mailBody = encodeURIComponent(`Hi Lou's Pizza team,\n\nI need assistance regarding my order #${order.id}.\n\nDetails:\n`);

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '640px' }}>
        <div className="page-header">
          <h1>Order Status</h1>
          <p style={{ fontFamily: 'monospace', fontSize: '.85rem' }}>ID: {order.id}</p>
        </div>

        {/* Status banner */}
        <div className={`status-banner ${isDeclined ? 'declined' : ''}`}>
          <span className={`badge badge-${order.status}`}>{STATUS_LABELS[order.status]}</span>
          <p className="status-time">
            Placed {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        {/* Decline reason notification if declined */}
        {isDeclined && (
          <div className="alert-error" style={{ marginBottom: '1.5rem' }}>
            <strong>Reason for decline:</strong> {order.decline_reason || 'Restaurant was unable to fulfill this order.'}
          </div>
        )}

        {/* Progress bar (skip if declined) */}
        {!isDeclined && (
          <div className="progress-track">
            {stepsList.map((s, i) => (
              <div key={s} className={`progress-step ${i <= statusIdx ? 'done' : ''}`}>
                <div className="progress-dot" />
                <span>{STATUS_LABELS[s]}</span>
                {i < stepsList.length - 1 && <div className="progress-line" />}
              </div>
            ))}
          </div>
        )}

        {/* Order items with sauce, toppings & points tags */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Items</h3>
          {order.items.map((item) => {
            const toppingsArray: SelectedTopping[] = typeof item.toppings === 'string'
              ? JSON.parse(item.toppings || '[]')
              : (item.toppings || []);

            return (
              <div key={item.id} className="order-item-block">
                <div className="order-item-row">
                  <span>
                    {item.name} × {item.quantity}
                    {item.redeem_with_points && (
                      <span className="pts-tag">⭐ Points</span>
                    )}
                  </span>
                  <span>
                    {item.redeem_with_points
                      ? `${(item.points_spent || 0).toLocaleString()} pts`
                      : `${(item.price_at_order * item.quantity).toLocaleString()} DA`}
                  </span>
                </div>

                {item.base_sauce && (
                  <p className="item-detail-note">Sauce: {item.base_sauce}</p>
                )}
                {toppingsArray.length > 0 && (
                  <p className="item-detail-note">
                    Toppings: {toppingsArray.map(t => `${t.name} (+${t.grams}g)`).join(', ')}
                  </p>
                )}
                {item.special_instructions && (
                  <p className="item-spec-note">
                    📝 Note: &quot;{item.special_instructions}&quot;
                  </p>
                )}
              </div>
            );
          })}
          <hr style={{ borderColor: 'var(--color-border)', margin: '1rem 0' }} />
          
          {/* Summary breakdown */}
          <div className="order-item-row">
            <span>Cash Total</span>
            <strong>{order.total.toLocaleString()} DA</strong>
          </div>
          {order.points_spent > 0 && (
            <div className="order-item-row" style={{ color: 'var(--color-accent)' }}>
              <span>Points Spent</span>
              <strong>{order.points_spent.toLocaleString()} pts</strong>
            </div>
          )}

          {/* Dynamic Points Earned / Gained Banner */}
          {order.points_earned > 0 && (
            <div style={{
              marginTop: '0.85rem',
              padding: '0.65rem 0.85rem',
              borderRadius: '12px',
              background: isCompleted ? 'linear-gradient(135deg, rgba(30,75,61,0.1) 0%, rgba(45,106,79,0.18) 100%)' : 'linear-gradient(135deg, rgba(201,151,42,0.08) 0%, rgba(232,201,106,0.15) 100%)',
              border: isCompleted ? '1px solid rgba(30,75,61,0.3)' : '1px solid rgba(201,151,42,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: isCompleted ? '#1E4B3D' : '#7A5812',
              fontWeight: 700,
              fontSize: '0.9rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>{isCompleted ? '🎉' : '⏳'}</span>
                <span>
                  {isCompleted ? (
                    <>You gained <strong style={{ color: '#1E4B3D', fontSize: '0.98rem' }}>+{order.points_earned.toLocaleString()} points</strong> from this order!</>
                  ) : (
                    <>You will earn <strong style={{ color: '#C9972A', fontSize: '0.98rem' }}>+{order.points_earned.toLocaleString()} points</strong> once this order is completed!</>
                  )}
                </span>
              </div>
              <span>⭐</span>
            </div>
          )}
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
              <p style={{ fontSize: '.85rem', marginTop: '.5rem' }}>📝 Instructions: {order.delivery_instructions}</p>
            )}
          </div>
        )}

        {/* Need Help? Support Section */}
        <div className="card support-card" style={{ marginTop: '1.5rem' }}>
          <h3>Need help with your order?</h3>
          <p style={{ fontSize: '.88rem', margin: '.4rem 0 1rem' }}>
            Our team is available to assist with order adjustments, delivery queries, or issues.
          </p>
          <div className="support-actions">
            <a
              href={`https://wa.me/213550000000?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm support-btn wa-btn"
              id="whatsapp-support-link"
            >
              💬 WhatsApp Support
            </a>
            <a
              href={`mailto:support@loupizza.dz?subject=${mailSubject}&body=${mailBody}`}
              className="btn btn-ghost btn-sm support-btn mail-btn"
              id="email-support-link"
            >
              ✉️ Email Support
            </a>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={fetchOrder}>↻ Refresh Status</button>
        </div>
      </div>

      <style>{`
        .status-banner { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .75rem; }
        .status-banner.declined { border-color: rgba(239,68,68,.4); }
        .status-banner .badge { font-size: .9rem; padding: .4rem 1rem; }
        .status-time { font-size: .82rem; color: var(--color-muted); }
        .progress-track { display: flex; align-items: flex-start; gap: 0; position: relative; }
        .progress-step { display: flex; flex-direction: column; align-items: center; flex: 1; position: relative; font-size: .72rem; text-align: center; color: var(--color-muted); gap: .4rem; }
        .progress-dot { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--color-border); background: var(--color-bg); position: relative; z-index: 1; transition: all .3s; }
        .progress-step.done .progress-dot { background: var(--color-accent); border-color: var(--color-accent); }
        .progress-step.done { color: var(--color-text); }
        .progress-line { position: absolute; top: 7px; left: 50%; width: 100%; height: 2px; background: var(--color-border); z-index: 0; }
        .progress-step.done .progress-line { background: var(--color-accent); }
        .order-item-block { margin-bottom: .75rem; }
        .order-item-row { display: flex; justify-content: space-between; font-size: .9rem; margin-bottom: .25rem; }
        .pts-tag { font-size: .72rem; background: rgba(232,67,30,.15); color: var(--color-accent); padding: .15rem .5rem; border-radius: 999px; font-weight: 600; margin-left: .4rem; }
        .item-detail-note { font-size: .8rem; color: var(--color-muted); margin: 0; }
        .item-spec-note { font-size: .8rem; color: var(--color-accent); font-style: italic; margin-top: .15rem; }
        .support-card { background: var(--color-surface-2); border-color: var(--color-border); }
        .support-actions { display: flex; gap: .75rem; flex-wrap: wrap; }
        .support-btn { display: inline-flex; align-items: center; gap: .4rem; text-decoration: none; }
        .wa-btn:hover { border-color: #25d366; color: #25d366; }
      `}</style>
    </div>
  );
}
