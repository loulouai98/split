'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const links = [
  { href: '/staff-portal-x7k2/dashboard', label: '📋 Orders Feed' },
  { href: '/staff-portal-x7k2/dashboard/menu', label: '🍕 Menu Management' },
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
    <nav className="admin-nav-light">
      <div className="admin-nav-header">
        <span className="admin-nav-brand">🍕 Admin Portal</span>
        <small className="admin-nav-user">{user?.name || 'Staff'}</small>
        <div className="admin-nav-tricolor" />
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

      <button className="btn btn-secondary btn-sm admin-logout" onClick={handleLogout}>
        Sign out
      </button>

      <style>{`
        .admin-nav-light {
          width: 230px;
          min-height: 100vh;
          background: #FFFFFF;
          border-right: 1px solid #E5E2DA;
          display: flex;
          flex-direction: column;
          padding: 1.5rem 1rem;
          flex-shrink: 0;
          box-shadow: 2px 0 8px rgba(0,0,0,0.02);
        }
        .admin-nav-header { margin-bottom: 2rem; position: relative; }
        .admin-nav-brand { font-family: var(--font-serif); font-size: 1.2rem; font-weight: 800; color: #1A1A18; display: block; }
        .admin-nav-user { color: #6E6E68; font-size: .78rem; display: block; margin-top: .15rem; }
        .admin-nav-tricolor { height: 3px; background: var(--tricolor-gradient); border-radius: 3px; margin-top: .75rem; }
        .admin-nav-links { display: flex; flex-direction: column; gap: .4rem; flex: 1; }
        .admin-nav-link {
          display: block;
          padding: .65rem .85rem;
          border-radius: var(--radius-md);
          font-size: .9rem;
          font-weight: 500;
          color: #6E6E68;
          transition: all var(--transition);
        }
        .admin-nav-link:hover { color: #1A1A18; background: #F3F1EC; }
        .admin-nav-link.active {
          background: rgba(30,75,61,0.08);
          color: #1E4B3D;
          font-weight: 700;
          border-left: 3px solid #1E4B3D;
        }
        .admin-logout { margin-top: 1rem; width: 100%; }
      `}</style>
    </nav>
  );
}
