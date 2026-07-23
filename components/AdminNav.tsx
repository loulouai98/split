'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/staff-portal-x7k2/dashboard', label: '📊 Overview' },
  { href: '/staff-portal-x7k2/dashboard/orders', label: '🍕 Orders' },
  { href: '/staff-portal-x7k2/dashboard/menu', label: '📋 Menu Manager' },
  { href: '/staff-portal-x7k2/dashboard/customization', label: '🎨 Customization' },
  { href: '/staff-portal-x7k2/dashboard/customers', label: '👥 Customers' },
  { href: '/staff-portal-x7k2/dashboard/pricing', label: '💲 Pricing & Margins' },
  { href: '/staff-portal-x7k2/dashboard/analytics', label: '📈 Sales Reports' },
  { href: '/staff-portal-x7k2/dashboard/scanner', label: '📷 QR Scanner' },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <aside className="demo-admin-sidebar">
      <div className="sidebar-header-title">LOU&apos;S ADMIN</div>
      <nav className="sidebar-nav-list">
        {links.map((l) => {
          const isActive = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`sidebar-nav-item${isActive ? ' active' : ''}`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>

      <style>{`
        .demo-admin-sidebar {
          background: #FFFFFF;
          border-radius: 16px;
          padding: 1.25rem;
          height: fit-content;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          box-shadow: 0 2px 10px rgba(0,0,0,0.03);
          border: 1px solid #E5E2DA;
        }

        .sidebar-header-title {
          font-weight: 800;
          font-size: 0.78rem;
          text-transform: uppercase;
          color: #9CA3AF;
          letter-spacing: 0.06em;
          margin-bottom: 0.25rem;
          padding-left: 8px;
        }

        .sidebar-nav-list {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .sidebar-nav-item {
          font-weight: 500;
          font-size: 0.92rem;
          color: #4B5563;
          padding: 8px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .sidebar-nav-item:hover {
          color: #1A1A18;
          background: #F3F1EC;
        }

        .sidebar-nav-item.active {
          font-weight: 700;
          color: #A11D2E;
          background: rgba(161, 29, 46, 0.08);
        }
      `}</style>
    </aside>
  );
}
