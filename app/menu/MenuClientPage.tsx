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
  }) => {
    addItem(customizedItem);
    setCustomizingItem(null);
    setToastMsg(`${customizedItem.name} added to cart!`);
    setTimeout(() => setToastMsg(''), 2500);
  };

  return (
    <div className="page" style={{ paddingTop: storeOpen ? '2rem' : '0' }}>
      {!storeOpen && <StoreClosedBanner />}

      <div className="container" style={{ marginTop: storeOpen ? '0' : '2rem' }}>
        <div className="page-header">
          <h1 className="page-title">Our Menu</h1>
          <p>Fresh ingredients, handcrafted daily.</p>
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
          <p style={{ textAlign: 'center', padding: '3rem' }}>No items in this category.</p>
        )}

        {!loading && (
          <div className="grid-auto" style={{ marginTop: '1.5rem' }}>
            {filtered.map((item) => (
              <div key={item.id} className={`card menu-card ${!item.available ? 'unavailable' : ''}`}>
                <div className="menu-img">
                  {item.image_url
                    ? <img src={item.image_url} alt={item.name} />
                    : <span>🍕</span>
                  }
                  {!item.available && <span className="unavail-overlay">Unavailable</span>}
                </div>
                <div className="menu-body">
                  <span className="menu-cat">{item.category}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="menu-footer">
                    <div>
                      <span className="menu-price">{item.price.toLocaleString()} DA</span>
                      {item.points_price && item.points_price !== item.price && (
                        <span style={{ display: 'block', fontSize: '.75rem', color: 'var(--color-accent)' }}>
                          or {item.points_price.toLocaleString()} pts
                        </span>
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
            ))}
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
      {toastMsg && (
        <div className="toast">{toastMsg}</div>
      )}

      <style>{`
        .cat-tabs { display: flex; gap: .5rem; flex-wrap: wrap; margin-bottom: .5rem; }
        .cat-tab {
          padding: .45rem 1.1rem;
          border-radius: 999px;
          border: 1px solid var(--color-border);
          background: transparent;
          color: var(--color-muted);
          font-size: .88rem;
          font-weight: 500;
          transition: all var(--transition);
        }
        .cat-tab:hover { color: var(--color-text); border-color: var(--color-text); }
        .cat-tab.active { background: var(--color-accent); color: #fff; border-color: var(--color-accent); }
        .menu-card { padding: 0; overflow: hidden; transition: transform var(--transition); position: relative; }
        .menu-card.unavailable { opacity: .6; }
        .menu-card:hover:not(.unavailable) { transform: translateY(-3px); }
        .menu-img { height: 150px; background: var(--color-surface-2); display: flex; align-items: center; justify-content: center; font-size: 3.5rem; overflow: hidden; position: relative; }
        .menu-img img { width: 100%; height: 100%; object-fit: cover; }
        .unavail-overlay { position: absolute; background: rgba(0,0,0,.75); color: var(--color-danger); padding: .3rem .8rem; border-radius: var(--radius-sm); font-size: .8rem; font-weight: 700; }
        .menu-body { padding: 1.1rem; }
        .menu-cat { font-size: .72rem; font-weight: 600; color: var(--color-accent); text-transform: uppercase; letter-spacing: .06em; }
        .menu-body h3 { margin: .25rem 0 .35rem; }
        .menu-body p { font-size: .86rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .menu-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 1rem; }
        .menu-price { font-size: 1rem; font-weight: 700; }
        .toast {
          position: fixed;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          background: var(--color-success);
          color: #fff;
          padding: .65rem 1.4rem;
          border-radius: 999px;
          font-weight: 600;
          font-size: .9rem;
          animation: fadeIn .3s ease;
          z-index: 999;
        }
        @keyframes fadeIn { from { opacity:0; transform: translateX(-50%) translateY(8px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
