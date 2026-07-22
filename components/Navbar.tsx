'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();

  // Hide standard nav on admin pages
  if (pathname.startsWith('/staff-portal-x7k2')) return null;

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <Link href="/" className={styles.logo}>
          🍕 <span>Lou&apos;s Pizza</span>
        </Link>

        <div className={styles.links}>
          <Link href="/" className={pathname === '/' ? styles.active : ''}>Home</Link>
          <Link href="/menu" className={pathname === '/menu' ? styles.active : ''}>Menu</Link>
        </div>

        <div className={styles.actions}>
          <Link href="/cart" className={styles.cartBtn} aria-label="Cart">
            🛒
            {itemCount > 0 && (
              <span className={styles.cartBadge}>{itemCount}</span>
            )}
          </Link>

          {user ? (
            <div className={styles.userMenu}>
              <span className={styles.userName}>{user.name.split(' ')[0]}</span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm">Sign In</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
