'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    updateInstructions,
    toggleRedeemWithPoints,
    cashTotal,
    pointsTotal,
    itemCount
  } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  if (itemCount === 0) {
    return (
      <div className="page">
        <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
          <h2>Your cart is empty</h2>
          <p style={{ marginBottom: '1.5rem' }}>Add some pizzas to get started!</p>
          <Link href="/menu" className="btn btn-primary">Browse Menu</Link>
        </div>
      </div>
    );
  }

  const userPoints = user?.points_balance || 0;
  const remainingPoints = userPoints - pointsTotal;
  const estimatedPointsEarned = Math.round(cashTotal * 0.15);

  const handleCheckout = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    router.push('/checkout');
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Your Cart</h1>
          <p>{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
        </div>

        {/* User points balance banner */}
        {user && (
          <div className="card points-balance-banner" style={{ marginBottom: '1.5rem' }}>
            <div>
              <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                ⭐ {userPoints.toLocaleString()} Points
              </span>
              <p style={{ fontSize: '.85rem', color: 'var(--color-muted)', margin: 0 }}>
                Available balance · 1 Point = 1 DA
              </p>
            </div>
            {pointsTotal > 0 && (
              <div style={{ textAlign: 'right', fontSize: '.88rem' }}>
                <span style={{ color: 'var(--color-warning)' }}>Using {pointsTotal.toLocaleString()} pts</span>
                <p style={{ fontSize: '.8rem', color: 'var(--color-muted)', margin: 0 }}>
                  Remaining: {remainingPoints.toLocaleString()} pts
                </p>
              </div>
            )}
          </div>
        )}

        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const itemPointsCost = (item.points_price ?? item.price) * item.quantity;
              const canAffordPoints = item.redeem_with_points || (remainingPoints >= itemPointsCost);

              return (
                <div key={item.menuItemId} className="cart-item card">
                  <div className="cart-item-main">
                    <div className="cart-item-info">
                      <span className="cart-item-emoji">🍕</span>
                      <div>
                        <strong>{item.name}</strong>
                        
                        {/* Base sauce display */}
                        {item.base_sauce && (
                          <span style={{ display: 'block', fontSize: '.8rem', color: 'var(--color-muted)' }}>
                            Sauce: <strong>{item.base_sauce}</strong>
                          </span>
                        )}

                        {/* Toppings breakdown display */}
                        {item.toppings && item.toppings.length > 0 && (
                          <div style={{ fontSize: '.78rem', color: 'var(--color-muted)', marginTop: '.15rem' }}>
                            Toppings:{' '}
                            {item.toppings.map((t, idx) => (
                              <span key={t.id}>
                                {t.name} (+{t.grams}g, +{t.price}DA){idx < item.toppings!.length - 1 ? ', ' : ''}
                              </span>
                            ))}
                          </div>
                        )}

                        <p style={{ marginTop: '.2rem' }}>
                          {item.price.toLocaleString()} DA each
                          {item.points_price && item.points_price !== item.price && (
                            <span style={{ fontSize: '.78rem', color: 'var(--color-accent)', marginLeft: '.5rem' }}>
                              ({item.points_price} pts/ea)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="cart-item-controls">
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                        aria-label="Decrease"
                      >−</button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                        aria-label="Increase"
                      >+</button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => removeItem(item.menuItemId)}
                      >Remove</button>
                    </div>

                    <div className="cart-item-total">
                      {item.redeem_with_points ? (
                        <span style={{ color: 'var(--color-accent)' }}>
                          {itemPointsCost.toLocaleString()} pts
                        </span>
                      ) : (
                        <span>{(item.price * item.quantity).toLocaleString()} DA</span>
                      )}
                    </div>
                  </div>

                  {/* Points redemption toggle switch */}
                  <div className="cart-item-redemption">
                    <div className="toggle-wrapper">
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={!!item.redeem_with_points}
                          disabled={!canAffordPoints && !item.redeem_with_points}
                          onChange={() => toggleRedeemWithPoints(item.menuItemId)}
                          id={`toggle-redeem-${item.menuItemId}`}
                        />
                        <span className="slider round" />
                      </label>
                      <span className="toggle-label">
                        {item.redeem_with_points ? (
                          <strong style={{ color: 'var(--color-accent)' }}>
                            ⭐ Pay with {itemPointsCost.toLocaleString()} Points
                          </strong>
                        ) : (
                          <span>Pay with Points ({itemPointsCost.toLocaleString()} pts)</span>
                        )}
                      </span>
                    </div>

                    {!canAffordPoints && !item.redeem_with_points && (
                      <span className="insufficient-pts-note">
                        ⚠️ Not enough points (need {itemPointsCost.toLocaleString()} pts)
                      </span>
                    )}
                  </div>

                  {/* Per-item special instructions */}
                  <div className="cart-item-instructions">
                    <label htmlFor={`instructions-${item.menuItemId}`}>Special instructions for item:</label>
                    <input
                      id={`instructions-${item.menuItemId}`}
                      type="text"
                      placeholder="e.g. Extra crispy, well done..."
                      value={item.special_instructions || ''}
                      onChange={(e) => updateInstructions(item.menuItemId, e.target.value)}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary card">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Cash Total</span>
              <span>{cashTotal.toLocaleString()} DA</span>
            </div>
            {pointsTotal > 0 && (
              <div className="summary-row" style={{ color: 'var(--color-accent)' }}>
                <span>Points Redeemed</span>
                <span>-{pointsTotal.toLocaleString()} pts</span>
              </div>
            )}
            {cashTotal > 0 && (
              <div className="summary-row" style={{ color: 'var(--color-success)', fontSize: '.85rem' }}>
                <span>Points Earned (+15%)</span>
                <span>+{estimatedPointsEarned.toLocaleString()} pts</span>
              </div>
            )}
            <div className="summary-row" style={{ color: 'var(--color-muted)', fontSize: '.85rem' }}>
              <span>Delivery fee</span>
              <span>Calculated at checkout</span>
            </div>
            <hr style={{ borderColor: 'var(--color-border)', margin: '1rem 0' }} />
            <div className="summary-row summary-total">
              <strong>Total Due</strong>
              <div>
                <strong>{cashTotal.toLocaleString()} DA</strong>
                {pointsTotal > 0 && (
                  <span style={{ display: 'block', fontSize: '.82rem', color: 'var(--color-accent)', textAlign: 'right' }}>
                    + {pointsTotal.toLocaleString()} pts
                  </span>
                )}
              </div>
            </div>
            <button
              className="btn btn-primary btn-full"
              style={{ marginTop: '1.25rem' }}
              onClick={handleCheckout}
            >
              {user ? 'Proceed to Checkout →' : 'Sign In to Checkout →'}
            </button>
            <Link href="/menu" className="btn btn-ghost btn-full" style={{ marginTop: '.5rem' }}>
              + Add more items
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .points-balance-banner { display: flex; justify-content: space-between; align-items: center; background: rgba(232,67,30,.08); border-color: rgba(232,67,30,.25); }
        .cart-layout { display: grid; grid-template-columns: 1fr 340px; gap: 1.5rem; align-items: start; }
        .cart-items { display: flex; flex-direction: column; gap: 1rem; }
        .cart-item { display: flex; flex-direction: column; gap: .75rem; }
        .cart-item-main { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .cart-item-info { display: flex; align-items: center; gap: .75rem; flex: 1; min-width: 160px; }
        .cart-item-emoji { font-size: 2rem; }
        .cart-item-info strong { display: block; margin-bottom: .15rem; }
        .cart-item-controls { display: flex; align-items: center; gap: .5rem; }
        .qty-btn { width: 32px; height: 32px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-surface-2); color: var(--color-text); font-size: 1rem; display: flex; align-items: center; justify-content: center; transition: all var(--transition); }
        .qty-btn:hover { border-color: var(--color-accent); color: var(--color-accent); }
        .qty-val { min-width: 24px; text-align: center; font-weight: 600; }
        .cart-item-total { font-weight: 700; margin-left: auto; }
        .cart-item-redemption { display: flex; align-items: center; justify-content: space-between; background: var(--color-surface-2); padding: .5rem .75rem; border-radius: var(--radius-sm); flex-wrap: wrap; gap: .5rem; }
        .toggle-wrapper { display: flex; align-items: center; gap: .6rem; }
        .toggle-label { font-size: .85rem; }
        .insufficient-pts-note { font-size: .78rem; color: var(--color-warning); font-weight: 500; }
        
        .switch { position: relative; display: inline-block; width: 38px; height: 22px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--color-border); transition: .2s; }
        .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 3px; bottom: 3px; background-color: white; transition: .2s; }
        input:checked + .slider { background-color: var(--color-accent); }
        input:disabled + .slider { opacity: .4; cursor: not-allowed; }
        input:checked + .slider:before { transform: translateX(16px); }
        .slider.round { border-radius: 22px; }
        .slider.round:before { border-radius: 50%; }

        .cart-item-instructions { display: flex; flex-direction: column; gap: .3rem; border-top: 1px dashed var(--color-border); padding-top: .6rem; }
        .cart-item-instructions label { font-size: .78rem; color: var(--color-muted); }
        .cart-item-instructions input { background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); color: var(--color-text); padding: .4rem .7rem; font-size: .85rem; outline: none; }
        .cart-item-instructions input:focus { border-color: var(--color-accent); }
        .cart-summary h3 { margin-bottom: 1rem; }
        .summary-row { display: flex; justify-content: space-between; margin-bottom: .65rem; font-size: .92rem; }
        .summary-total { font-size: 1rem; }
        @media (max-width: 768px) {
          .cart-layout { grid-template-columns: 1fr; }
          .cart-item-total { width: 100%; text-align: right; }
        }
      `}</style>
    </div>
  );
}
