import Link from 'next/link';
import { MenuItem } from '@/lib/types';

async function getFeaturedItems(): Promise<MenuItem[]> {
  try {
    const res = await fetch(`${process.env.LARAVEL_API_URL}/api/menu`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    // Return first 6 available items as featured
    return (data.items as MenuItem[]).slice(0, 6);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedItems();

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <p className="hero-eyebrow">🍕 Fresh · Handcrafted · Algiers</p>
            <h1>Pizza the way<br /><span>it should taste</span></h1>
            <p className="hero-subtitle">
              Order online and get hot, fresh pizza delivered to your door — or pick it up in store.
            </p>
            <div className="hero-actions">
              <Link href="/menu" className="btn btn-primary btn-lg">Browse Menu</Link>
              <Link href="/cart" className="btn btn-secondary btn-lg">View Cart</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured items */}
      {featured.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <h2>Popular picks</h2>
            <div className="grid-auto" style={{ marginTop: '1.5rem' }}>
              {featured.map((item) => (
                <FeaturedCard key={item.id} item={item} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link href="/menu" className="btn btn-secondary">See full menu →</Link>
            </div>
          </div>
        </section>
      )}

      <style>{`
        .hero {
          padding: 5rem 0 4rem;
          background: radial-gradient(ellipse at 50% 0%, rgba(232,67,30,.12) 0%, transparent 70%);
        }
        .hero-eyebrow {
          font-size: .85rem;
          font-weight: 600;
          color: var(--color-accent);
          letter-spacing: .08em;
          text-transform: uppercase;
          margin-bottom: 1rem;
        }
        .hero h1 { max-width: 600px; }
        .hero h1 span { color: var(--color-accent); }
        .hero-subtitle {
          max-width: 480px;
          margin-top: 1rem;
          font-size: 1.05rem;
          color: var(--color-muted);
        }
        .hero-actions { display: flex; gap: 1rem; margin-top: 2rem; flex-wrap: wrap; }
        .featured-section { padding: 3rem 0 5rem; }
        .featured-section h2 { margin-bottom: .25rem; }
      `}</style>
    </div>
  );
}

function FeaturedCard({ item }: { item: MenuItem }) {
  return (
    <div className="card featured-card">
      <div className="feat-img">
        {item.image_url
          ? <img src={item.image_url} alt={item.name} />
          : <span>🍕</span>
        }
      </div>
      <div className="feat-body">
        <span className="feat-category">{item.category}</span>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="feat-footer">
          <span className="feat-price">{item.price.toLocaleString()} DA</span>
          <Link href={`/menu`} className="btn btn-primary btn-sm">Order</Link>
        </div>
      </div>
      <style>{`
        .featured-card { padding: 0; overflow: hidden; transition: transform var(--transition), box-shadow var(--transition); }
        .featured-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .feat-img { height: 160px; background: var(--color-surface-2); display: flex; align-items: center; justify-content: center; font-size: 4rem; overflow: hidden; }
        .feat-img img { width: 100%; height: 100%; object-fit: cover; }
        .feat-body { padding: 1.25rem; }
        .feat-category { font-size: .75rem; font-weight: 600; color: var(--color-accent); text-transform: uppercase; letter-spacing: .06em; }
        .feat-body h3 { margin: .3rem 0 .4rem; }
        .feat-body p { font-size: .88rem; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .feat-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 1rem; }
        .feat-price { font-size: 1.05rem; font-weight: 700; color: var(--color-text); }
      `}</style>
    </div>
  );
}
