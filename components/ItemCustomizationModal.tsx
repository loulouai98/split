'use client';

import { useState } from 'react';
import { MenuItem, Sauce, Topping, SelectedTopping } from '@/lib/types';

interface ItemCustomizationModalProps {
  item: MenuItem;
  sauces: Sauce[];
  toppings: Topping[];
  onClose: () => void;
  onAddToCart: (customizedItem: {
    menuItemId: string;
    name: string;
    price: number;
    points_price?: number;
    quantity: number;
    base_sauce?: string;
    toppings?: SelectedTopping[];
    special_instructions?: string;
  }) => void;
  viewOnlyMode?: boolean;
}

export default function ItemCustomizationModal({
  item,
  sauces,
  toppings,
  onClose,
  onAddToCart,
  viewOnlyMode = false,
}: ItemCustomizationModalProps) {
  // First available sauce as default
  const defaultSauce = sauces.find((s) => s.available)?.name || 'Tomato Sauce';
  const [selectedSauce, setSelectedSauce] = useState(defaultSauce);

  // Selected topping portion grams: { toppingId: grams (0, 50, 100, 150, 200, 250, 300) }
  const [toppingGrams, setToppingGrams] = useState<Record<string, number>>({});
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const isPizza = item.category.toLowerCase() === 'pizza';

  const updateGrams = (toppingId: string, delta: number) => {
    setToppingGrams((prev) => {
      const current = prev[toppingId] || 0;
      const next = Math.max(0, Math.min(300, current + delta)); // Hard-capped at 300g
      if (next === 0) {
        const copy = { ...prev };
        delete copy[toppingId];
        return copy;
      }
      return { ...prev, [toppingId]: next };
    });
  };

  // Calculate extra toppings cost per item
  const toppingsExtraCost = toppings.reduce((sum, t) => {
    const grams = toppingGrams[t.id] || 0;
    if (grams === 0) return sum;
    const cost = (grams / 50) * t.price_per_50g;
    return sum + cost;
  }, 0);

  const basePrice = item.effective_price || item.price;
  const unitCashPrice = basePrice + toppingsExtraCost;
  const unitPointsPrice = (item.points_price ?? basePrice) + toppingsExtraCost;
  const totalPrice = unitCashPrice * quantity;
  const estimatedPointsEarned = Math.round(totalPrice * 0.15);

  const handleConfirm = () => {
    const selectedToppingsList: SelectedTopping[] = [];
    toppings.forEach((t) => {
      const grams = toppingGrams[t.id] || 0;
      if (grams > 0) {
        selectedToppingsList.push({
          id: t.id,
          name: t.name,
          grams,
          price: (grams / 50) * t.price_per_50g,
        });
      }
    });

    onAddToCart({
      menuItemId: item.id,
      name: item.name,
      price: unitCashPrice,
      points_price: unitPointsPrice,
      quantity,
      base_sauce: isPizza ? selectedSauce : undefined,
      toppings: selectedToppingsList.length > 0 ? selectedToppingsList : undefined,
      special_instructions: specialInstructions ? specialInstructions : undefined,
    });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="light-customizer-modal">
        {/* Header */}
        <div className="customizer-header">
          <div>
            <h2>Customize {item.name}</h2>
            <p>{item.description || 'Artisanal pizza made fresh with choice ingredients.'}</p>
            
            {/* Loyalty Badges: Gold Earn Pts & Green Redeem Pts */}
            <div className="modal-pts-badges" style={{ marginTop: '.4rem', display: 'flex', gap: '.5rem' }}>
              <span className="pts-badge-gold">
                ⭐ Earn +{estimatedPointsEarned.toLocaleString()} pts
              </span>
              <span className="pts-badge-green">
                ⭐ Redeem for {unitPointsPrice.toLocaleString()} pts/ea
              </span>
            </div>
          </div>
          <button className="btn-close-light" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Base Sauce Picker (Pizza items only) */}
        {isPizza && (
          <div className="customizer-section">
            <h3>Base Sauce <small>(Single selection · Always Free)</small></h3>
            <div className="sauces-grid">
              {sauces.map((sauce) => (
                <label
                  key={sauce.id}
                  className={`sauce-card-light ${selectedSauce === sauce.name ? 'selected' : ''} ${!sauce.available ? 'disabled' : ''}`}
                >
                  <input
                    type="radio"
                    name="base_sauce"
                    value={sauce.name}
                    disabled={!sauce.available}
                    checked={selectedSauce === sauce.name}
                    onChange={() => setSelectedSauce(sauce.name)}
                  />
                  <div className="sauce-label">
                    <span>{sauce.name}</span>
                    <small style={{ color: '#6E6E68', display: 'block', fontSize: '.75rem' }}>Free</small>
                  </div>
                  {!sauce.available && <span className="unavail-tag">Sold Out</span>}
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Toppings Portion Stepper */}
        {isPizza && (
          <div className="customizer-section">
            <h3>Extra Toppings <small>(+50g portions up to 300g)</small></h3>
            <div className="toppings-list-light">
              {toppings.map((topping) => {
                const grams = toppingGrams[topping.id] || 0;
                const isMax = grams >= 300;
                const isMin = grams <= 0;

                return (
                  <div key={topping.id} className={`topping-card-light ${!topping.available ? 'disabled' : ''}`}>
                    <div className="topping-info">
                      <strong>{topping.name}</strong>
                      <span className="topping-price">+{topping.price_per_50g} DA / 50g</span>
                    </div>

                    {!topping.available ? (
                      <span className="unavail-tag">Sold Out</span>
                    ) : (
                      <div className="topping-stepper">
                        <button
                          className="qty-btn-light"
                          disabled={isMin}
                          onClick={() => updateGrams(topping.id, -50)}
                          type="button"
                        >−</button>
                        <span className="grams-val">{grams > 0 ? `${grams}g` : '0g'}</span>
                        <button
                          className="qty-btn-light"
                          disabled={isMax}
                          onClick={() => updateGrams(topping.id, 50)}
                          type="button"
                        >+</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Special Instructions Field */}
        <div className="customizer-section">
          <h3>Special Instructions</h3>
          <textarea
            className="instructions-input-light"
            rows={2}
            placeholder="e.g. Extra crispy crust, well done, sauce on the side..."
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
          />
        </div>

        {/* Quantity & Red Confirm Button with Plain Price */}
        {!viewOnlyMode && (
          <div className="customizer-footer-light">
            <div className="qty-picker">
              <span style={{ fontSize: '.9rem', fontWeight: 600 }}>Quantity:</span>
              <button className="qty-btn-light" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
              <span className="qty-val">{quantity}</span>
              <button className="qty-btn-light" onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>

            <div className="confirm-row">
              <div className="price-plain">
                <span style={{ fontSize: '.8rem', color: '#6E6E68', display: 'block' }}>Total</span>
                <strong>{totalPrice.toLocaleString()} DA</strong>
              </div>
              <button className="btn-add-cart-red" onClick={handleConfirm}>
                Add to Order
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 300;
          padding: 1rem;
        }

        .light-customizer-modal {
          background: #FFFFFF;
          color: #1A1A18;
          max-width: 540px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          border: 1px solid #E5E2DA;
        }

        .customizer-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #E5E2DA;
          padding-bottom: 1rem;
        }

        .customizer-header h2 {
          font-family: var(--font-serif);
          font-size: 1.4rem;
          color: #1A1A18;
          margin-bottom: .2rem;
        }

        .customizer-header p {
          font-size: .86rem;
          color: #6E6E68;
        }

        .btn-close-light {
          background: #F3F1EC;
          border: 1px solid #E5E2DA;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          color: #6E6E68;
          cursor: pointer;
        }
        .btn-close-light:hover { background: #E5E2DA; color: #1A1A18; }

        .pts-badge-gold {
          background: rgba(212, 175, 55, 0.12);
          border: 1px solid rgba(212, 175, 55, 0.3);
          color: #B89218;
          font-size: .75rem;
          font-weight: 700;
          padding: .2rem .6rem;
          border-radius: 999px;
        }

        .pts-badge-green {
          background: rgba(30, 75, 61, 0.1);
          border: 1px solid rgba(30, 75, 61, 0.25);
          color: #1E4B3D;
          font-size: .75rem;
          font-weight: 700;
          padding: .2rem .6rem;
          border-radius: 999px;
        }

        .customizer-section h3 {
          font-family: var(--font-serif);
          font-size: 1rem;
          color: #1A1A18;
          margin-bottom: .6rem;
        }

        .customizer-section h3 small {
          font-family: var(--font-sans);
          color: #6E6E68;
          font-weight: 400;
          font-size: .8rem;
        }

        .sauces-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: .6rem;
        }

        .sauce-card-light {
          display: flex;
          align-items: center;
          gap: .5rem;
          background: #FAF9F6;
          border: 1px solid #E5E2DA;
          padding: .6rem .75rem;
          border-radius: 10px;
          font-size: .88rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .sauce-card-light:hover:not(.disabled) { border-color: #1E4B3D; }

        .sauce-card-light.selected {
          border-color: #1E4B3D;
          background: rgba(30, 75, 61, 0.08);
          font-weight: 700;
          color: #1E4B3D;
        }

        .sauce-card-light.disabled { opacity: .4; cursor: not-allowed; }

        .toppings-list-light {
          display: flex;
          flex-direction: column;
          gap: .5rem;
        }

        .topping-card-light {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #FAF9F6;
          padding: .65rem .85rem;
          border-radius: 10px;
          border: 1px solid #E5E2DA;
        }

        .topping-card-light.disabled { opacity: .4; }

        .topping-info strong { display: block; font-size: .9rem; color: #1A1A18; }
        .topping-price { font-size: .78rem; color: #6E6E68; }

        .topping-stepper { display: flex; align-items: center; gap: .5rem; }

        .qty-btn-light {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          border: 1px solid #E5E2DA;
          background: #FFFFFF;
          color: #1A1A18;
          font-size: 1.05rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        .qty-btn-light:hover:not(:disabled) { border-color: #1E4B3D; color: #1E4B3D; }
        .qty-btn-light:disabled { opacity: .4; cursor: not-allowed; }

        .grams-val { min-width: 44px; text-align: center; font-weight: 700; font-size: .88rem; font-family: var(--font-mono); }

        .unavail-tag { font-size: .75rem; color: #A11D2E; font-weight: 700; }

        .instructions-input-light {
          width: 100%;
          background: #FAF9F6;
          border: 1px solid #E5E2DA;
          border-radius: 8px;
          padding: .6rem .8rem;
          font-size: .88rem;
          color: #1A1A18;
          outline: none;
        }
        .instructions-input-light:focus { border-color: #1E4B3D; }

        .customizer-footer-light {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #E5E2DA;
          padding-top: 1rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .qty-picker { display: flex; align-items: center; gap: .5rem; }
        .qty-val { font-family: var(--font-mono); font-weight: 700; min-width: 24px; text-align: center; }

        .confirm-row { display: flex; align-items: center; gap: 1rem; }

        .price-plain { text-align: right; }
        .price-plain strong { font-family: var(--font-mono); font-size: 1.25rem; color: #1A1A18; display: block; }

        .btn-add-cart-red {
          background-color: #A11D2E;
          color: #FFFFFF;
          border: none;
          padding: .75rem 1.4rem;
          border-radius: 10px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .btn-add-cart-red:hover { background-color: #B82337; }
      `}</style>
    </div>
  );
}
