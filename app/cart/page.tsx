'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { items, removeItem, updateQuantity, updateInstructions, total, itemCount } = useCart();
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

        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.menuItemId} className="cart-item card">
                <div className="cart-item-main">
                  <div className="cart-item-info">
                    <span className="cart-item-emoji">🍕</span>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.price.toLocaleString()} DA each</p>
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
                    {(item.price * item.quantity).toLocaleString()} DA
                  </div>
                </div>

                {/* Per-item special instructions */}
                <div className="cart-item-instructions">
                  <label htmlFor={`instructions-${item.menuItemId}`}>Special instructions for item:</label>
                  <input
                    id={`instructions-${item.menuItemId}`}
                    type="text"
                    placeholder="e.g. No onions, extra crispy, well done..."
                    value={item.special_instructions || ''}
                    onChange={(e) => updateInstructions(item.menuItemId, e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary card">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{total.toLocaleString()} DA</span>
            </div>
            <div className="summary-row" style={{ color: 'var(--color-muted)', fontSize: '.85rem' }}>
              <span>Delivery fee</span>
              <span>Calculated at checkout</span>
            </div>
            <hr style={{ borderColor: 'var(--color-border)', margin: '1rem 0' }} />
            <div className="summary-row summary-total">
              <strong>Total</strong>
              <strong>{total.toLocaleString()} DA</strong>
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
        .cart-layout { display: grid; grid-template-columns: 1fr 340px; gap: 1.5rem; align-items: start; }
        .cart-items { display: flex; flex-direction: column; gap: 1rem; }
        .cart-item { display: flex; flex-direction: column; gap: .75rem; }
        .cart-item-main { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .cart-item-info { display: flex; align-items: center; gap: .75rem; flex: 1; min-width: 160px; }
        .cart-item-emoji { font-size: 2rem; }
        .cart-item-info strong { display: block; margin-bottom: .15rem; }
        .cart-item-info p { font-size: .85rem; margin: 0; }
        .cart-item-controls { display: flex; align-items: center; gap: .5rem; }
        .qty-btn { width: 32px; height: 32px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-surface-2); color: var(--color-text); font-size: 1rem; display: flex; align-items: center; justify-content: center; transition: all var(--transition); }
        .qty-btn:hover { border-color: var(--color-accent); color: var(--color-accent); }
        .qty-val { min-width: 24px; text-align: center; font-weight: 600; }
        .cart-item-total { font-weight: 700; margin-left: auto; }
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
