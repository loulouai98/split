'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order, SelectedTopping } from '@/lib/types';

export default function AdminOverviewDashboardPage() {
  const [orders, setOrders] = useState<(Order & { user?: { name: string; email: string | null; phone: string | null } })[]>([]);
  const [storeOpen, setStoreOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingStore, setTogglingStore] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [archiving, setArchiving] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, customRes, analyticsRes] = await Promise.all([
        fetch('/api/admin/orders', { credentials: 'include', headers: { Accept: 'application/json' } }),
        fetch('/api/admin/customization', { credentials: 'include', headers: { Accept: 'application/json' } }),
        fetch('/api/admin/analytics', { credentials: 'include', headers: { Accept: 'application/json' } }),
      ]);
      
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData.orders || []);
      }

      if (customRes.ok) {
        const customData = await customRes.json();
        setStoreOpen(customData.store_open);
      }

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setStats(analyticsData);
      }
    } catch {
      setError('Network error loading dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const t = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(t);
  }, []);

  const toggleStoreStatus = async () => {
    setTogglingStore(true);
    try {
      const res = await fetch('/api/admin/settings/store-status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ store_open: !storeOpen }),
        credentials: 'include',
      });
      if (res.ok) {
        setStoreOpen(!storeOpen);
      }
    } finally {
      setTogglingStore(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include',
      });
      await fetchDashboardData();
    } catch {
      setError('Failed to update status.');
    }
  };

  const handleClearRevenue = async () => {
    setArchiving(true);
    try {
      const res = await fetch('/api/admin/analytics/archive', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        setShowArchiveModal(false);
        await fetchDashboardData();
      }
    } finally {
      setArchiving(false);
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const activeOrdersCount = orders.filter(o => ['pending', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.status)).length;

  if (loading) return <div className="spinner" />;

  return (
    <div className="overview-console-page">
      {/* Store Status Toggle Banner (Prominent at top) */}
      <div className="store-status-banner-card" style={{
        background: storeOpen
          ? 'linear-gradient(135deg, rgba(30,75,61,0.08), rgba(30,75,61,0.04))'
          : 'linear-gradient(135deg, rgba(161,29,46,0.10), rgba(161,29,46,0.04))',
        borderColor: storeOpen ? '#1E4B3D' : '#A11D2E',
      }}>
        <div>
          <div className="store-status-text">
            Store Status:{' '}
            <span style={{ color: storeOpen ? '#1E4B3D' : '#A11D2E' }}>
              {storeOpen ? '🟢 Open — accepting orders' : '🔴 Closed — not accepting orders'}
            </span>
          </div>
          <div className="store-status-sub">
            {storeOpen ? 'Customers can browse the menu and place orders.' : 'Customers see a closed banner and cannot place orders.'}
          </div>
        </div>

        <button
          className={`btn btn-sm ${storeOpen ? 'btn-danger' : 'btn-pine'}`}
          onClick={toggleStoreStatus}
          disabled={togglingStore}
        >
          {togglingStore ? 'Updating…' : storeOpen ? 'Close Store' : 'Open Store'}
        </button>
      </div>

      {/* Page Title & LIVE STATS badge */}
      <div className="overview-header-row">
        <h1 className="overview-page-title">Overview Console</h1>
        <span className="live-stats-badge">LIVE STATS</span>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      {/* 4 Stats Cards */}
      <div className="overview-stats-grid">
        {/* Current Period Card */}
        <div className="demo-white-card stats-card" style={{ borderTop: '4px solid #A11D2E', background: 'rgba(161,29,46,0.04)' }}>
          <div className="stats-card-top">
            <span className="stats-label" style={{ color: '#A11D2E' }}>CURRENT PERIOD</span>
            <button className="clear-link-btn" onClick={() => setShowArchiveModal(true)}>
              📦 Clear
            </button>
          </div>
          <div className="stats-num" style={{ color: '#A11D2E' }}>
            {(stats?.current_period?.revenue || 0).toLocaleString()} DA
          </div>
          <div className="stats-sub">
            {stats?.current_period?.orders_count || 0} orders since last clear
          </div>
        </div>

        {/* Today's Revenue */}
        <div className="demo-white-card stats-card" style={{ borderTop: '4px solid #A11D2E' }}>
          <span className="stats-label">TODAY&apos;S REVENUE</span>
          <div className="stats-num">
            {(stats?.todays_sales?.revenue || 0).toLocaleString()} DA
          </div>
          <div className="stats-sub">
            {stats?.todays_sales?.orders_count || 0} completed orders today
          </div>
        </div>

        {/* Active Orders */}
        <div className="demo-white-card stats-card" style={{ borderTop: '4px solid #C5A059' }}>
          <span className="stats-label">ACTIVE ORDERS</span>
          <div className="stats-num">
            {activeOrdersCount}
          </div>
          <div className="stats-sub">
            {pendingOrders.length} pending · {preparingOrders.length} preparing
          </div>
        </div>

        {/* Total Customers / Completed */}
        <div className="demo-white-card stats-card" style={{ borderTop: '4px solid #1E4B3D' }}>
          <span className="stats-label">ALL-TIME REVENUE</span>
          <div className="stats-num">
            {(stats?.profit_summary?.total_revenue || 0).toLocaleString()} DA
          </div>
          <div className="stats-sub">
            Net Profit: {(stats?.profit_summary?.net_profit || 0).toLocaleString()} DA
          </div>
        </div>
      </div>

      {/* Active Order Queues */}
      <div className="queue-section">
        <h2 className="queue-title">Pending Order Queue</h2>
        {pendingOrders.length === 0 ? (
          <div className="demo-white-card queue-empty-box">
            No orders waiting for confirmation
          </div>
        ) : (
          <div className="queue-grid">
            {pendingOrders.map(order => (
              <div key={order.id} className="demo-white-card queue-item-card">
                <div>
                  <div className="queue-item-id">Order #{order.id.slice(0, 8)} ({order.delivery_method.toUpperCase()})</div>
                  <div className="queue-item-cust">
                    {order.user?.name || 'Customer'} ({order.user?.email || order.user?.phone || 'N/A'})
                  </div>
                  <div className="queue-item-summary">
                    {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                  </div>
                </div>
                <div className="queue-actions">
                  <button className="btn btn-pine btn-sm" onClick={() => handleUpdateStatus(order.id, 'preparing')}>
                    ✓ Confirm & Prepare
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(order.id, 'declined')}>
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 className="queue-title" style={{ marginTop: '2rem' }}>Kitchen Preparation Queue</h2>
        {preparingOrders.length === 0 ? (
          <div className="demo-white-card queue-empty-box">
            No orders currently cooking
          </div>
        ) : (
          <div className="queue-grid">
            {preparingOrders.map(order => (
              <div key={order.id} className="demo-white-card queue-item-card">
                <div>
                  <div className="queue-item-id">Order #{order.id.slice(0, 8)} ({order.delivery_method.toUpperCase()})</div>
                  <div className="queue-item-summary">
                    {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, order.delivery_method === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup')}>
                  ✓ Mark Ready
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clear Revenue Modal */}
      {showArchiveModal && (
        <div className="modal-overlay" onClick={() => setShowArchiveModal(false)}>
          <div className="demo-white-card modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 450 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', marginBottom: '.75rem' }}>
              Archive Revenue Period?
            </h3>
            <p style={{ fontSize: '.88rem', color: '#6E6E68', marginBottom: '1rem', lineHeight: 1.5 }}>
              This will save a snapshot of the current period&apos;s total revenue (<strong>{(stats?.current_period?.revenue || 0).toLocaleString()} DA</strong> across <strong>{stats?.current_period?.orders_count || 0} orders</strong>) into <strong>Revenue History</strong>, and reset the live Current Period counter to 0.
            </p>
            <div style={{ background: 'rgba(161,29,46,0.06)', border: '1px solid rgba(161,29,46,0.25)', borderRadius: '10px', padding: '.75rem 1rem', fontSize: '.82rem', color: '#A11D2E', marginBottom: '1.25rem' }}>
              <strong>⚠️ Order Data Safety Guarantee:</strong><br />
              No underlying order records will be deleted. All individual orders, customer points, and monthly/yearly trends remain preserved.
            </div>
            <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowArchiveModal(false)} disabled={archiving}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleClearRevenue} disabled={archiving}>
                {archiving ? 'Archiving...' : 'Confirm & Reset Counter'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .store-status-banner-card {
          border: 2px solid;
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.75rem;
          gap: 1rem;
        }

        .store-status-text { font-size: 1.05rem; font-weight: 700; color: #1A1A18; }
        .store-status-sub { font-size: 0.82rem; color: #6E6E68; margin-top: 2px; }

        .overview-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .overview-page-title {
          font-family: var(--font-serif);
          font-size: 1.85rem;
          font-weight: 800;
          color: #1A1A18;
          margin: 0;
        }

        .live-stats-badge {
          background: rgba(161,29,46,0.1);
          color: #A11D2E;
          font-size: 0.75rem;
          font-weight: 800;
          padding: 4px 10px;
          border-radius: 999px;
          letter-spacing: 0.05em;
        }

        .overview-stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 1.25rem;
          margin-bottom: 2rem;
        }

        .demo-white-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 16px;
          padding: 1.25rem;
          box-shadow: 0 2px 10px rgba(0,0,0,0.03);
        }

        .stats-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stats-label {
          font-size: 0.78rem;
          font-weight: 800;
          color: #6E6E68;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .clear-link-btn {
          background: none;
          border: none;
          color: #A11D2E;
          font-weight: 700;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .stats-num {
          font-family: var(--font-mono);
          font-size: 1.6rem;
          font-weight: 800;
          color: #1A1A18;
          margin-top: 4px;
        }

        .stats-sub {
          font-size: 0.8rem;
          color: #6E6E68;
          margin-top: 2px;
        }

        .queue-title {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          font-weight: 700;
          color: #1A1A18;
          margin-bottom: 0.85rem;
        }

        .queue-empty-box {
          text-align: center;
          color: #6E6E68;
          padding: 2.5rem;
          font-size: 0.92rem;
        }

        .queue-grid {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .queue-item-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }

        .queue-item-id { font-weight: 700; font-size: 0.95rem; color: #1A1A18; }
        .queue-item-cust { font-size: 0.85rem; color: #6E6E68; margin: 2px 0; }
        .queue-item-summary { font-size: 0.8rem; color: #9CA3AF; }

        .queue-actions { display: flex; gap: 0.5rem; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
      `}</style>
    </div>
  );
}
