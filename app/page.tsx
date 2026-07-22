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
    <div className="home-light-wrapper">
      {/* ACTIVE PROMOTIONS BANNER (Hidden entirely if no active promos) */}
      {!loading && activePromoItems.length > 0 && (
        <section className="promo-banner-section">
          <div className="container">
            <div className="promo-banner-card">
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
                          <span style={{ textDecoration: 'line-through', color: '#6E6E68', fontSize: '.85rem' }}>
                            {item.price.toLocaleString()} DA
                          </span>
                          <span style={{ fontWeight: 700, color: '#A11D2E', fontSize: '1rem', fontFamily: 'var(--font-mono)' }}>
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
              <Link href="/menu" className="btn btn-secondary btn-lg">View Specials</Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-emoji-card">
              <span className="hero-emoji">🍕</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Items Section ("Popular Choices") */}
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
              {(featuredItems.length > 0 ? featuredItems : items.slice(0, 6)).map((item) => {
                const effPrice = item.effective_price || item.price;
                const hasPromo = item.is_promo_active;

                return (
                  <div key={item.id} className="light-item-card">
                    <div className="item-card-img">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} />
                      ) : (
                        <span className="placeholder-emoji">🍕</span>
                      )}
                      {hasPromo && <span className="card-promo-tag">-{item.promo_percentage}%</span>}
                    </div>
                    <div className="item-card-body">
                      <h3>{item.name}</h3>
                      <p>{item.description || 'Delicious freshly prepared artisanal pizza with premium ingredients.'}</p>
                      <div className="item-card-footer">
                        <div>
                          {hasPromo ? (
                            <div>
                              <span style={{ textDecoration: 'line-through', color: '#6E6E68', fontSize: '.8rem', display: 'block' }}>
                                {item.price.toLocaleString()} DA
                              </span>
                              <strong className="item-price-mono" style={{ color: '#A11D2E' }}>
                                {effPrice.toLocaleString()} DA
                              </strong>
                            </div>
                          ) : (
                            <strong className="item-price-mono">
                              {item.price.toLocaleString()} DA
                            </strong>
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
        .home-light-wrapper {
          background-color: #FAF9F6;
          color: #1A1A18;
          min-height: 100vh;
        }

        .promo-banner-section { padding-top: 2rem; }
        .promo-banner-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-left: 4px solid #A11D2E;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        .promo-badge { font-size: .75rem; font-weight: 800; color: #A11D2E; letter-spacing: .08em; }
        .promo-banner-header h2 { font-family: var(--font-serif); margin: .2rem 0 .3rem; font-size: 1.4rem; color: #1A1A18; }
        .promo-banner-header p { font-size: .88rem; color: #6E6E68; margin-bottom: 1rem; }
        .promo-items-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: .75rem; }
        .promo-item-chip {
          background: #FAF9F6;
          border: 1px solid #E5E2DA;
          padding: .75rem 1rem;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: .75rem;
        }
        .promo-item-chip strong { color: #1A1A18; }
        .discount-tag { background: #A11D2E; color: #fff; font-size: .75rem; font-weight: 700; padding: .15rem .45rem; border-radius: 999px; }

        .hero { padding: 3.5rem 0 2.5rem; position: relative; }
        .hero-content { display: grid; grid-template-columns: 1fr 320px; gap: 2.5rem; align-items: center; }
        .hero-badge { font-size: .8rem; font-weight: 700; color: #1E4B3D; text-transform: uppercase; letter-spacing: .08em; display: inline-block; margin-bottom: .75rem; }
        .hero-title { font-family: var(--font-serif); font-size: 2.8rem; line-height: 1.15; font-weight: 800; color: #1A1A18; margin-bottom: 1rem; }
        .hero-accent { color: #A11D2E; }
        .hero-sub { color: #6E6E68; font-size: 1.05rem; line-height: 1.6; margin-bottom: 1.75rem; max-width: 520px; }
        .hero-actions { display: flex; gap: 1rem; flex-wrap: wrap; }
        .hero-visual { display: flex; justify-content: center; }
        .hero-emoji-card {
          width: 220px;
          height: 220px;
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 7rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.06);
        }

        .section { padding: 2.5rem 0 4rem; }
        .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 1.5rem; }
        .section-title { font-family: var(--font-serif); font-size: 1.75rem; font-weight: 700; color: #1A1A18; }
        .section-sub { color: #6E6E68; font-size: .9rem; margin: 0; }
        
        /* Light Item Card for Popular Choices */
        .light-item-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          transition: transform var(--transition), box-shadow var(--transition);
          display: flex;
          flex-direction: column;
        }
        .light-item-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }
        .item-card-img {
          height: 170px;
          background: #F3F1EC;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }
        .item-card-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .placeholder-emoji { font-size: 4rem; }
        .card-promo-tag {
          position: absolute;
          top: .5rem;
          right: .5rem;
          background: #A11D2E;
          color: #fff;
          font-size: .75rem;
          font-weight: 700;
          padding: .2rem .65rem;
          border-radius: 999px;
        }
        .item-card-body {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .item-card-body h3 {
          font-family: var(--font-serif);
          font-size: 1.15rem;
          color: #1A1A18;
          margin-bottom: .4rem;
        }
        .item-card-body p {
          font-size: .88rem;
          color: #6E6E68;
          line-height: 1.45;
          margin-bottom: 1.25rem;
          flex: 1;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .item-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
        }
        .item-price-mono {
          font-family: var(--font-mono);
          font-size: 1.1rem;
          font-weight: 700;
          color: #1A1A18;
        }

        .toast {
          position: fixed;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          background: #1E4B3D;
          color: #fff;
          padding: .65rem 1.4rem;
          border-radius: 999px;
          font-weight: 600;
          font-size: .9rem;
          z-index: 999;
          box-shadow: 0 4px 14px rgba(0,0,0,0.15);
        }

        @media (max-width: 768px) {
          .hero-content { grid-template-columns: 1fr; }
          .hero-visual { display: none; }
          .hero-title { font-size: 2.1rem; }
        }
      `}</style>
    </div>
  );
}
