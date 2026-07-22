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
  }) => void;
}

export default function ItemCustomizationModal({
  item,
  sauces,
  toppings,
  onClose,
  onAddToCart,
}: ItemCustomizationModalProps) {
  // First available sauce as default
  const defaultSauce = sauces.find((s) => s.available)?.name || 'Tomato Sauce';
  const [selectedSauce, setSelectedSauce] = useState(defaultSauce);

  // Selected topping portion grams: { toppingId: grams (0, 50, 100, 150, 200, 250, 300) }
  const [toppingGrams, setToppingGrams] = useState<Record<string, number>>({});
  const [quantity, setQuantity] = useState(1);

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

  const unitCashPrice = item.price + toppingsExtraCost;
  const unitPointsPrice = (item.points_price ?? item.price) + toppingsExtraCost;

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
    });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box card customizer-modal">
        <div className="customizer-header">
          <div>
            <h2>Customize {item.name}</h2>
            <p>{item.description}</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {/* Base Sauce Picker (Pizza items only) */}
        {isPizza && (
          <div className="customizer-section">
            <h3>Choose Base Sauce <small>(Always Free)</small></h3>
            <div className="sauces-grid">
              {sauces.map((sauce) => (
                <label
                  key={sauce.id}
                  className={`sauce-radio ${selectedSauce === sauce.name ? 'selected' : ''} ${!sauce.available ? 'disabled' : ''}`}
                >
                  <input
                    type="radio"
                    name="base_sauce"
                    value={sauce.name}
                    disabled={!sauce.available}
                    checked={selectedSauce === sauce.name}
                    onChange={() => setSelectedSauce(sauce.name)}
                  />
                  <span>{sauce.name}</span>
                  {!sauce.available && <small className="unavail-badge">Unavailable</small>}
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Toppings Portion Stepper */}
        {isPizza && (
          <div className="customizer-section">
            <h3>Extra Toppings <small>(+50g portions, max 300g)</small></h3>
            <div className="toppings-list">
              {toppings.map((topping) => {
                const grams = toppingGrams[topping.id] || 0;
                const isMax = grams >= 300;
                const isMin = grams <= 0;

                return (
                  <div key={topping.id} className={`topping-row ${!topping.available ? 'disabled' : ''}`}>
                    <div className="topping-info">
                      <strong>{topping.name}</strong>
                      <span className="topping-price">+{topping.price_per_50g} DA / 50g</span>
                    </div>

                    {!topping.available ? (
                      <span className="unavail-badge">Unavailable</span>
                    ) : (
                      <div className="topping-stepper">
                        <button
                          className="qty-btn"
                          disabled={isMin}
                          onClick={() => updateGrams(topping.id, -50)}
                          type="button"
                        >−</button>
                        <span className="grams-val">{grams > 0 ? `${grams}g` : '0g'}</span>
                        <button
                          className="qty-btn"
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

        {/* Quantity and Confirm button */}
        <div className="customizer-footer">
          <div className="qty-picker">
            <label>Quantity:</label>
            <button className="qty-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
            <span className="qty-val">{quantity}</span>
            <button className="qty-btn" onClick={() => setQuantity(quantity + 1)}>+</button>
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleConfirm}>
            Add to Order · {(unitCashPrice * quantity).toLocaleString()} DA
          </button>
        </div>
      </div>

      <style>{`
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.75); display: flex; align-items: center; justify-content: center; z-index: 300; padding: 1rem; }
        .customizer-modal { max-width: 540px; width: 100%; max-height: 90vh; overflow-y: auto; display: flex; flex-direction: column; gap: 1.25rem; }
        .customizer-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .customizer-header h2 { font-size: 1.3rem; }
        .customizer-section h3 { font-size: .95rem; margin-bottom: .6rem; }
        .customizer-section h3 small { color: var(--color-muted); font-weight: 400; font-size: .8rem; }
        .sauces-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: .5rem; }
        .sauce-radio { display: flex; align-items: center; gap: .5rem; background: var(--color-surface-2); border: 1px solid var(--color-border); padding: .5rem .75rem; border-radius: var(--radius-md); font-size: .88rem; cursor: pointer; transition: all var(--transition); }
        .sauce-radio.selected { border-color: var(--color-accent); background: rgba(232,67,30,.12); color: var(--color-accent); font-weight: 600; }
        .sauce-radio.disabled { opacity: .4; cursor: not-allowed; }
        .toppings-list { display: flex; flex-direction: column; gap: .5rem; }
        .topping-row { display: flex; align-items: center; justify-content: space-between; background: var(--color-surface-2); padding: .6rem .85rem; border-radius: var(--radius-md); border: 1px solid var(--color-border); }
        .topping-row.disabled { opacity: .4; }
        .topping-info strong { display: block; font-size: .9rem; }
        .topping-price { font-size: .78rem; color: var(--color-muted); }
        .topping-stepper { display: flex; align-items: center; gap: .5rem; }
        .grams-val { min-width: 44px; text-align: center; font-weight: 600; font-size: .88rem; }
        .unavail-badge { font-size: .75rem; color: var(--color-danger); font-weight: 600; }
        .customizer-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--color-border); padding-top: 1rem; flex-wrap: wrap; gap: 1rem; }
        .qty-picker { display: flex; align-items: center; gap: .5rem; font-size: .9rem; }
      `}</style>
    </div>
  );
}
