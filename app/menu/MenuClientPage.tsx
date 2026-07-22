'use client';

import { useEffect, useState } from 'react';
import { MenuItem, Sauce, Topping } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import ItemCustomizationModal from '@/components/ItemCustomizationModal';
import StoreClosedBanner from '@/components/StoreClosedBanner';

export default function MenuClientPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [sauces, setSauces] = useState<Sauce[]>([]);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [storeOpen, setStoreOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const { addItem } = useCart();
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/menu').then((r) => r.json()),
      fetch('/api/customization').then((r) => r.json()),
    ])
      .then(([menuData, customData]) => {
        setItems(menuData.items || []);
        setSauces(customData.sauces || []);
        setToppings(customData.toppings || []);
        if (customData.store_open !== undefined) {
          setStoreOpen(customData.store_open);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = activeCategory === 'All' ? items : items.filter((i) => i.category === activeCategory);

  const handleCustomizedAdd = (customizedItem: {
    menuItemId: string;
    name: string;
    price: number;
    points_price?: number;
    quantity: number;
    base_sauce?: string;
    toppings?: any[];
    special_instructions?: string;
  }) => {
    addItem(customizedItem);
    setCustomizingItem(null);
    setToastMsg(`${customizedItem.name} added to cart!`);
    setTimeout(() => setToastMsg(''), 2500);
  };

  return (
    <div className="menu-light-page">
      {!storeOpen && <StoreClosedBanner />}

      <div className="container" style={{ marginTop: storeOpen ? '0' : '2rem' }}>
        <div className="page-header">
          <h1 className="page-title">Our Menu</h1>
          <p style={{ color: '#666560' }}>Handcrafted artisanal pizzas, sides & drinks.</p>
        </div>

        {/* Category tabs */}
        <div className="cat-tabs">
          {categories.map((c) => (
            <button
              key={c}
              className={`cat-tab${activeCategory === c ? ' active' : ''}`}
              onClick={() => setActiveCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {loading && <div className="spinner" />}

        {!loading && filtered.length === 0 && (
          <p style={{ textAlign: 'center', padding: '3rem', color: '#666560' }}>No items in this category.</p>
        )}

        {!loading && (
          <div className="grid-auto" style={{ marginTop: '1.5rem' }}>
            {filtered.map((item) => {
              const effPrice = item.effective_price || item.price;
              const hasPromo = item.is_promo_active;

              return (
                <div key={item.id} className={`card menu-item-card ${!item.available ? 'unavailable' : ''}`}>
                  <div className="menu-card-img">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} />
                    ) : (
                      <span className="card-emoji">🍕</span>
                    )}
                    {hasPromo && <span className="card-promo-tag">-{item.promo_percentage}%</span>}
                    {!item.available && <span className="unavail-overlay">Sold Out</span>}
                  </div>
                  <div className="menu-card-body">
                    <span className="menu-cat-badge">{item.category}</span>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <div className="menu-card-footer">
                      <div>
                        {hasPromo ? (
                          <div>
                            <span style={{ textDecoration: 'line-through', color: '#666560', fontSize: '.8rem', display: 'block' }}>
                              {item.price.toLocaleString()} DA
                            </span>
                            <strong className="price-mono" style={{ color: '#A11D2E' }}>
                              {effPrice.toLocaleString()} DA
                            </strong>
                          </div>
                        ) : (
                          <strong className="price-mono">{item.price.toLocaleString()} DA</strong>
                        )}
                      </div>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={!item.available || !storeOpen}
                        onClick={() => setCustomizingItem(item)}
                      >
                        {!storeOpen ? 'Closed' : !item.available ? 'Sold Out' : '+ Add'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Item Customization Modal */}
      {customizingItem && (
        <ItemCustomizationModal
          item={customizingItem}
          sauces={sauces}
          toppings={toppings}
          onClose={() => setCustomizingItem(null)}
          onAddToCart={handleCustomizedAdd}
        />
      )}

      {/* Toast */}
      {toastMsg && <div className="toast">{toastMsg}</div>}

      <style>{`
        .menu-light-page { background-color: #FBF9F5; min-height: 100vh; padding-bottom: 4rem; }
        .cat-tabs { display: flex; gap: .5rem; flex-wrap: wrap; margin-bottom: .5rem; }
        .cat-tab {
          padding: .45rem 1.1rem;
          border-radius: 999px;
          border: 1px solid #E6E4DF;
          background: #FFFFFF;
          color: #666560;
          font-size: .88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition);
        }
        .cat-tab:hover { color: #1E1E1C; border-color: #1E1E1C; }
        .cat-tab.active { background: #1E4B3D; color: #FFFFFF; border-color: #1E4B3D; }
        
        .menu-item-card {
          padding: 0;
          overflow: hidden;
          background: #FFFFFF;
          border: 1px solid #E6E4DF;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.03);
          transition: transform var(--transition), box-shadow var(--transition);
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .menu-item-card.unavailable { opacity: .6; }
        .menu-item-card:hover:not(.unavailable) { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
        .menu-card-img { height: 160px; background: #F5F3ED; display: flex; align-items: center; justify-content: center; font-size: 3.8rem; overflow: hidden; position: relative; }
        .menu-card-img img { width: 100%; height: 100%; object-fit: cover; }
        .card-promo-tag { position: absolute; top: .5rem; right: .5rem; background: #A11D2E; color: #fff; font-size: .75rem; font-weight: 700; padding: .2rem .6rem; border-radius: 999px; }
        .unavail-overlay { position: absolute; background: rgba(0,0,0,.75); color: #fff; padding: .3rem .8rem; border-radius: var(--radius-sm); font-size: .8rem; font-weight: 700; }
        .menu-card-body { padding: 1.25rem; display: flex; flex-direction: column; flex: 1; }
        .menu-cat-badge { font-size: .72rem; font-weight: 700; color: #1E4B3D; text-transform: uppercase; letter-spacing: .06em; }
        .menu-card-body h3 { font-family: var(--font-serif); font-size: 1.15rem; color: #1E1E1C; margin: .25rem 0 .35rem; }
        .menu-card-body p { font-size: .86rem; color: #666560; margin-bottom: 1.25rem; flex: 1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .menu-card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
        
        .toast { position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%); background: #1E4B3D; color: #fff; padding: .65rem 1.4rem; border-radius: 999px; font-weight: 600; font-size: .9rem; z-index: 999; box-shadow: 0 4px 14px rgba(0,0,0,0.15); }
      `}</style>
    </div>
  );
}
