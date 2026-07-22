'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MenuItem } from '@/lib/types';
import { useCart } from '@/context/CartContext';

export default function HomePage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    fetch('/api/menu')
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  // Currently active promo items
  const activePromoItems = items.filter((i) => i.is_promo_active && i.available);
  // Featured items
  const featuredItems = items.filter((i) => i.is_featured && i.available);

  const handleQuickAdd = (item: MenuItem) => {
    const finalPrice = item.effective_price || item.price;
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: finalPrice,
      points_price: item.points_price ?? finalPrice,
      quantity: 1,
    });
    setToastMsg(`${item.name} added to cart!`);
    setTimeout(() => setToastMsg(''), 2500);
  };

  return (
    <div>
      {/* ACTIVE PROMOTIONS BANNER (Hidden entirely if no active promos) */}
      {!loading && activePromoItems.length > 0 && (
        <section className="promo-banner-section">
          <div className="container">
            <div className="promo-banner-card card">
              <div className="promo-banner-header">
                <div>
                  <span className="promo-badge">🔥 SPECIAL PROMOTION</span>
                  <h2>Limited Time Deals!</h2>
                  <p>Order now and get exclusive discounts on customer favorites.</p>
                </div>
              </div>

              <div className="promo-items-grid">
                {activePromoItems.map((item) => {
                  const effPrice = item.effective_price || item.price;
                  return (
                    <div key={item.id} className="promo-item-chip">
                      <div>
                        <strong>{item.name}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginTop: '.2rem' }}>
                          <span style={{ textDecoration: 'line-through', color: 'var(--color-muted)', fontSize: '.85rem' }}>
                            {item.price.toLocaleString()} DA
                          </span>
                          <span style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
                            {effPrice.toLocaleString()} DA
                          </span>
                          <span className="discount-tag">-{item.promo_percentage}%</span>
                        </div>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => handleQuickAdd(item)}>
                        + Add
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-badge">🍕 Handcrafted in Algiers</span>
            <h1 className="hero-title">
              Hot, Fresh Pizza <br />
              <span className="hero-accent">Delivered to Your Door</span>
            </h1>
            <p className="hero-sub">
              Made with premium mozzarella, house-simmered sauces, and dough fermented for 24 hours. Order for delivery or pickup!
            </p>
            <div className="hero-actions">
              <Link href="/menu" className="btn btn-primary btn-lg">Browse Menu & Order →</Link>
              <Link href="/menu" className="btn btn-ghost btn-lg">View Specials</Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-emoji-card">
              <span className="hero-emoji">🍕</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Items Section (Filtered by is_featured === true) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Popular Choices</h2>
              <p className="section-sub">Customer favorites, made fresh on order</p>
            </div>
            <Link href="/menu" className="btn btn-ghost btn-sm">Full Menu →</Link>
          </div>

          {loading && <div className="spinner" />}

          {!loading && (
            <div className="grid-auto">
              {(featuredItems.length > 0 ? featuredItems : items.slice(0, 4)).map((item) => {
                const effPrice = item.effective_price || item.price;
                const hasPromo = item.is_promo_active;

                return (
                  <div key={item.id} className="card home-card">
                    <div className="home-card-img">
                      {item.image_url ? <img src={item.image_url} alt={item.name} /> : <span>🍕</span>}
                      {hasPromo && <span className="card-promo-tag">-{item.promo_percentage}%</span>}
                    </div>
                    <div className="home-card-body">
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      <div className="home-card-footer">
                        <div>
                          {hasPromo ? (
                            <div>
                              <span style={{ textDecoration: 'line-through', color: 'var(--color-muted)', fontSize: '.8rem', display: 'block' }}>
                                {item.price.toLocaleString()} DA
                              </span>
                              <strong style={{ fontSize: '1rem', color: 'var(--color-accent)' }}>
                                {effPrice.toLocaleString()} DA
                              </strong>
                            </div>
                          ) : (
                            <strong>{item.price.toLocaleString()} DA</strong>
                          )}
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={() => handleQuickAdd(item)}>+ Add</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Toast */}
      {toastMsg && <div className="toast">{toastMsg}</div>}

      <style>{`
        .promo-banner-section { padding-top: 2rem; }
        .promo-banner-card { background: linear-gradient(135deg, rgba(232,67,30,.25), rgba(245,158,11,.15)); border: 1px solid rgba(232,67,30,.4); }
        .promo-badge { font-size: .75rem; font-weight: 800; color: var(--color-accent); letter-spacing: .08em; }
        .promo-banner-header h2 { margin: .2rem 0 .3rem; font-size: 1.4rem; }
        .promo-banner-header p { font-size: .88rem; color: var(--color-muted); margin-bottom: 1rem; }
        .promo-items-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: .75rem; }
        .promo-item-chip { background: var(--color-surface); border: 1px solid var(--color-border); padding: .75rem 1rem; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; gap: .75rem; }
        .discount-tag { background: var(--color-accent); color: #fff; font-size: .75rem; font-weight: 700; padding: .15rem .45rem; border-radius: 999px; }

        .hero { padding: 4rem 0 3rem; position: relative; }
        .hero-content { display: grid; grid-template-columns: 1fr 340px; gap: 3rem; align-items: center; }
        .hero-badge { font-size: .8rem; font-weight: 700; color: var(--color-accent); text-transform: uppercase; letter-spacing: .08em; display: inline-block; margin-bottom: .75rem; }
        .hero-title { font-size: 2.8rem; line-height: 1.15; font-weight: 800; letter-spacing: -.02em; margin-bottom: 1rem; }
        .hero-accent { color: var(--color-accent); }
        .hero-sub { color: var(--color-muted); font-size: 1.05rem; line-height: 1.6; margin-bottom: 1.75rem; max-width: 520px; }
        .hero-actions { display: flex; gap: 1rem; flex-wrap: wrap; }
        .hero-visual { display: flex; justify-content: center; }
        .hero-emoji-card { width: 220px; height: 220px; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius-xl); display: flex; align-items: center; justify-content: center; font-size: 7rem; box-shadow: var(--shadow-lg); animation: float 4s ease-in-out infinite; }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

        .section { padding: 3rem 0; }
        .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 1.5rem; }
        .section-title { font-size: 1.6rem; font-weight: 700; }
        .section-sub { color: var(--color-muted); font-size: .9rem; margin: 0; }
        .home-card { padding: 0; overflow: hidden; position: relative; }
        .home-card-img { height: 160px; background: var(--color-surface-2); display: flex; align-items: center; justify-content: center; font-size: 4rem; overflow: hidden; position: relative; }
        .home-card-img img { width: 100%; height: 100%; object-fit: cover; }
        .card-promo-tag { position: absolute; top: .5rem; right: .5rem; background: var(--color-accent); color: #fff; font-size: .75rem; font-weight: 700; padding: .2rem .6rem; border-radius: 999px; }
        .home-card-body { padding: 1.1rem; }
        .home-card-body h3 { margin-bottom: .35rem; font-size: 1.05rem; }
        .home-card-body p { font-size: .85rem; color: var(--color-muted); margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .home-card-footer { display: flex; justify-content: space-between; align-items: center; }

        .toast { position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%); background: var(--color-success); color: #fff; padding: .65rem 1.4rem; border-radius: 999px; font-weight: 600; font-size: .9rem; z-index: 999; }

        @media (max-width: 768px) {
          .hero-content { grid-template-columns: 1fr; }
          .hero-visual { display: none; }
          .hero-title { font-size: 2.1rem; }
        }
      `}</style>
    </div>
  );
}
