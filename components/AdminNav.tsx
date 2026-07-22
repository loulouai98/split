'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const links = [
  { href: '/staff-portal-x7k2/dashboard', label: '📋 Orders' },
  { href: '/staff-portal-x7k2/dashboard/menu', label: '🍕 Menu' },
  { href: '/staff-portal-x7k2/dashboard/customization', label: '🌶️ Sauces & Toppings' },
  { href: '/staff-portal-x7k2/dashboard/analytics', label: '📊 Sales & Analytics' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/staff-portal-x7k2');
  };

  return (
    <nav className="admin-nav">
      <div className="admin-nav-header">
        <span>🍕 Admin</span>
        <small>{user?.name}</small>
      </div>
      <div className="admin-nav-links">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`admin-nav-link${pathname === l.href ? ' active' : ''}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <button className="btn btn-ghost btn-sm admin-logout" onClick={handleLogout}>
        Sign out
      </button>

      <style>{`
        .admin-nav {
          width: 220px;
          min-height: 100vh;
          background: var(--color-surface);
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          padding: 1.5rem 1rem;
          flex-shrink: 0;
        }
        .admin-nav-header { margin-bottom: 2rem; }
        .admin-nav-header span { font-size: 1.1rem; font-weight: 800; display: block; }
        .admin-nav-header small { color: var(--color-muted); font-size: .78rem; }
        .admin-nav-links { display: flex; flex-direction: column; gap: .35rem; flex: 1; }
        .admin-nav-link {
          display: block;
          padding: .6rem .85rem;
          border-radius: var(--radius-md);
          font-size: .9rem;
          font-weight: 500;
          color: var(--color-muted);
          transition: all var(--transition);
        }
        .admin-nav-link:hover { color: var(--color-text); background: var(--color-surface-2); }
        .admin-nav-link.active { background: rgba(232,67,30,.12); color: var(--color-accent); font-weight: 600; }
        .admin-logout { margin-top: 1rem; width: 100%; }
      `}</style>
    </nav>
  );
}
