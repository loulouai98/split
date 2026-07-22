'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();

  // Hide Navbar on admin dashboard routes
  if (pathname?.startsWith('/staff-portal-x7k2/dashboard')) {
    return null;
  }

  return (
    <header className="navbar-header">
      <div className="container navbar-inner">
        <Link href="/" className="navbar-brand">
          <span className="brand-icon">🍕</span>
          <div className="brand-text">
            <span className="brand-name">Lou&apos;s Pizza</span>
            <span className="brand-sub">Modern Artisanal Pizzeria</span>
          </div>
        </Link>

        <nav className="navbar-nav">
          <Link href="/" className={`nav-link${pathname === '/' ? ' active' : ''}`}>
            Home
          </Link>
          <Link href="/menu" className={`nav-link${pathname === '/menu' ? ' active' : ''}`}>
            Menu
          </Link>
          <Link href="/cart" className={`nav-link nav-cart${pathname === '/cart' ? ' active' : ''}`}>
            Cart
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          {user ? (
            <div className="user-menu">
              {/* User Points Badge — Muted Gold Accent */}
              <span className="pts-badge" title="Loyalty Points Balance">
                ⭐ {user.points_balance.toLocaleString()} pts
              </span>
              <span className="user-name">{user.name}</span>
              <button onClick={logout} className="btn btn-ghost btn-sm">
                Logout
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          )}
        </nav>
      </div>

      <style>{`
        .navbar-header {
          background-color: var(--color-surface);
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: var(--shadow-sm);
          border-bottom: 3px solid;
          border-image: var(--tricolor-gradient) 1; /* Signature 3px Italian Tricolor Accent Rule */
        }
        .navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 70px;
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .brand-icon {
          font-size: 2.1rem;
        }
        .brand-name {
          font-family: var(--font-serif);
          font-size: 1.3rem;
          font-weight: 800;
          color: var(--color-text);
          display: block;
          line-height: 1.1;
        }
        .brand-sub {
          font-size: 0.72rem;
          color: var(--color-pine-light);
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .navbar-nav {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .nav-link {
          font-weight: 500;
          font-size: 0.95rem;
          color: var(--color-muted);
          transition: color var(--transition);
          position: relative;
        }
        .nav-link:hover, .nav-link.active {
          color: var(--color-pine-light);
        }
        .nav-link.active {
          font-weight: 700;
        }
        .nav-cart {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .cart-badge {
          background-color: var(--color-tomato);
          color: #fff;
          font-size: 0.75rem;
          font-weight: 700;
          font-family: var(--font-mono);
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .user-menu {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }
        .user-name {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-muted);
        }
      `}</style>
    </header>
  );
}
