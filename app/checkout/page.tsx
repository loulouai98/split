'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

type DeliveryMethod = 'delivery' | 'pickup';

export default function CheckoutPage() {
  const { items, cashTotal, pointsTotal, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) router.replace('/menu');
  }, [items, router]);

  const captureGPS = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
      },
      () => {
        setGpsError('Could not get your location. Please enter your address manually.');
        setGpsLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (deliveryMethod === 'delivery' && !address && !gps) {
      setError('Please provide a delivery address or use GPS location.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        delivery_method: deliveryMethod,
        delivery_lat: gps?.lat ?? null,
        delivery_lng: gps?.lng ?? null,
        delivery_address: address || null,
        delivery_instructions: instructions || null,
        items: items.map((i) => ({
          menu_item_id: i.menuItemId,
          quantity: i.quantity,
          redeem_with_points: !!i.redeem_with_points,
          base_sauce: i.base_sauce || null,
          toppings: i.toppings || null,
          special_instructions: i.special_instructions || null,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Failed to place order.');
        return;
      }

      clearCart();
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user || items.length === 0) return null;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Checkout</h1>
          <p>Almost there — confirm your order details.</p>
        </div>

        <div className="checkout-layout">
          <form onSubmit={handleSubmit} className="checkout-form">
            {/* Delivery method */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Delivery method</h3>
              <div className="method-toggle">
                {(['delivery', 'pickup'] as DeliveryMethod[]).map((m) => (
                  <button
                    type="button"
                    key={m}
                    className={`method-btn${deliveryMethod === m ? ' active' : ''}`}
                    onClick={() => setDeliveryMethod(m)}
                  >
                    {m === 'delivery' ? '🚗 Delivery' : '🏪 Pickup'}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery details */}
            {deliveryMethod === 'delivery' && (
              <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>Delivery location</h3>

                {/* GPS capture */}
                <div className="gps-section">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={captureGPS}
                    disabled={gpsLoading}
                    id="gps-capture-btn"
                  >
                    {gpsLoading ? '📡 Locating…' : gps ? '✅ GPS captured' : '📍 Use my location'}
                  </button>
                  {gps && (
                    <span className="gps-coords">
                      {gps.lat.toFixed(5)}, {gps.lng.toFixed(5)}
                    </span>
                  )}
                  {gpsError && <p className="gps-err">{gpsError}</p>}
                </div>

                <div className="or-divider"><span>or enter manually</span></div>

                <div className="form-group">
                  <label htmlFor="address">Street address</label>
                  <textarea
                    id="address"
                    placeholder="123 Rue Didouche Mourad, Algiers"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="form-group" style={{ marginTop: '.75rem' }}>
                  <label htmlFor="instructions">Delivery instructions (optional)</label>
                  <input
                    id="instructions"
                    type="text"
                    placeholder="Leave at door, ring bell…"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                  />
                </div>
              </div>
            )}

            {error && <div className="alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading
                ? 'Placing order…'
                : `Place Order · ${cashTotal.toLocaleString()} DA${pointsTotal > 0 ? ` + ${pointsTotal.toLocaleString()} pts` : ''}`}
            </button>
          </form>

          {/* Order summary */}
          <div className="card checkout-summary">
            <h3 style={{ marginBottom: '1rem' }}>Your items</h3>
            {items.map((item) => {
              const ptsCost = (item.points_price ?? item.price) * item.quantity;
              return (
                <div key={item.menuItemId} className="summary-item-wrapper" style={{ marginBottom: '.6rem' }}>
                  <div className="summary-item">
                    <span>
                      {item.name} × {item.quantity}
                      {item.redeem_with_points && (
                        <span style={{ fontSize: '.72rem', color: 'var(--color-accent)', fontWeight: 600, marginLeft: '.4rem' }}>
                          [Points]
                        </span>
                      )}
                    </span>
                    <span>
                      {item.redeem_with_points
                        ? `${ptsCost.toLocaleString()} pts`
                        : `${(item.price * item.quantity).toLocaleString()} DA`}
                    </span>
                  </div>

                  {item.base_sauce && (
                    <p style={{ fontSize: '.78rem', color: 'var(--color-muted)', margin: 0 }}>
                      Sauce: {item.base_sauce}
                    </p>
                  )}
                  {item.toppings && item.toppings.length > 0 && (
                    <p style={{ fontSize: '.78rem', color: 'var(--color-muted)', margin: 0 }}>
                      Toppings: {item.toppings.map(t => `${t.name} (+${t.grams}g)`).join(', ')}
                    </p>
                  )}
                  {item.special_instructions && (
                    <p style={{ fontSize: '.78rem', color: 'var(--color-muted)', fontStyle: 'italic', margin: 0 }}>
                      Note: &quot;{item.special_instructions}&quot;
                    </p>
                  )}
                </div>
              );
            })}
            <hr style={{ borderColor: 'var(--color-border)', margin: '1rem 0' }} />
            <div className="summary-item">
              <span>Cash Total</span>
              <strong>{cashTotal.toLocaleString()} DA</strong>
            </div>
            {pointsTotal > 0 && (
              <div className="summary-item" style={{ color: 'var(--color-accent)' }}>
                <span>Points Spent</span>
                <strong>{pointsTotal.toLocaleString()} pts</strong>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .checkout-layout { display: grid; grid-template-columns: 1fr 300px; gap: 1.5rem; align-items: start; }
        .checkout-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .method-toggle { display: flex; gap: .75rem; }
        .method-btn { flex: 1; padding: .75rem; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface-2); color: var(--color-muted); font-weight: 600; font-size: .95rem; transition: all var(--transition); }
        .method-btn.active { background: var(--color-accent); color: #fff; border-color: var(--color-accent); }
        .gps-section { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: .75rem; }
        .gps-coords { font-size: .82rem; color: var(--color-success); font-weight: 500; }
        .gps-err { color: var(--color-warning); font-size: .85rem; width: 100%; margin-top: .25rem; }
        .or-divider { text-align: center; position: relative; margin: 1rem 0; color: var(--color-muted); font-size: .82rem; }
        .or-divider::before { content: ''; position: absolute; left: 0; top: 50%; width: 100%; height: 1px; background: var(--color-border); z-index: 0; }
        .or-divider span { position: relative; background: var(--color-surface); padding: 0 .75rem; z-index: 1; }
        .summary-item { display: flex; justify-content: space-between; font-size: .9rem; margin-bottom: .4rem; }
        @media (max-width: 768px) { .checkout-layout { grid-template-columns: 1fr; } .checkout-summary { order: -1; } }
      `}</style>
    </div>
  );
}
