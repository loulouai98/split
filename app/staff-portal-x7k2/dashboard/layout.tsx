'use client';

import AdminGuard from '@/components/AdminGuard';
import AdminNav from '@/components/AdminNav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FAF9F6', color: '#1A1A18' }}>
        <AdminNav />
        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </AdminGuard>
  );
}
