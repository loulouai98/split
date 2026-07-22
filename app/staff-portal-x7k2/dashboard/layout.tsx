'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AdminGuard from '@/components/AdminGuard';
import AdminNav from '@/components/AdminNav';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/staff-portal-x7k2');
  };

  return (
    <AdminGuard>
      <div className="admin-demo-layout">
        {/* Top Header Bar from First Demo */}
        <header className="admin-demo-header">
          <div className="container header-inner">
            <div className="brand-left">
              <Link href="/staff-portal-x7k2/dashboard" className="demo-brand-name">
                lou&apos;s
              </Link>
              <div className="green-accent-line" />
            </div>

            <div className="nav-right">
              <Link
                href="/staff-portal-x7k2/dashboard"
                className={`dash-pill-btn ${pathname === '/staff-portal-x7k2/dashboard' ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <button onClick={handleLogout} className="logout-text-btn">
                Logout
              </button>
              <div className="red-accent-line" />
            </div>
          </div>
        </header>

        {/* Two-Column Container */}
        <div className="container demo-body-container">
          <AdminNav />
          <main className="admin-demo-main">
            {children}
          </main>
        </div>

        <style>{`
          .admin-demo-layout {
            background-color: #F8F6F0;
            min-height: 100vh;
            color: #1A1A18;
            padding-bottom: 4rem;
          }

          .admin-demo-header {
            background: #FFFFFF;
            border-bottom: 1px solid #E5E2DA;
            position: sticky;
            top: 0;
            z-index: 100;
          }

          .header-inner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 64px;
          }

          .brand-left {
            position: relative;
            padding-bottom: 4px;
          }

          .demo-brand-name {
            font-family: var(--font-serif);
            font-size: 1.6rem;
            font-weight: 800;
            color: #1A1A18;
            letter-spacing: -0.02em;
          }

          .green-accent-line {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 3px;
            background: #1E4B3D;
            border-radius: 2px;
          }

          .nav-right {
            display: flex;
            align-items: center;
            gap: 1.25rem;
            position: relative;
            padding-bottom: 4px;
          }

          .red-accent-line {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 100%;
            height: 3px;
            background: #A11D2E;
            border-radius: 2px;
          }

          .dash-pill-btn {
            background: #1A1A18;
            color: #FFFFFF;
            font-weight: 700;
            font-size: 0.88rem;
            padding: 0.45rem 1.1rem;
            border-radius: 999px;
            transition: all 0.2s ease;
          }

          .dash-pill-btn:hover {
            opacity: 0.9;
          }

          .logout-text-btn {
            background: none;
            border: none;
            color: #6E6E68;
            font-weight: 600;
            font-size: 0.9rem;
            cursor: pointer;
            transition: color 0.2s;
          }

          .logout-text-btn:hover {
            color: #A11D2E;
          }

          .demo-body-container {
            display: grid;
            grid-template-columns: 240px 1fr;
            gap: 2rem;
            margin-top: 1.75rem;
          }

          .admin-demo-main {
            min-width: 0;
          }

          @media (max-width: 768px) {
            .demo-body-container {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </AdminGuard>
  );
}
