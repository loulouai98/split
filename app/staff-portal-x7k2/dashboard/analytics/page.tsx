'use client';

import { useEffect, useState } from 'react';
import { AnalyticsSummary } from '@/lib/types';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [archiving, setArchiving] = useState(false);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/admin/analytics', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) { setError('Failed to load analytics.'); return; }
      const d = await res.json();
      setData(d);
    } catch {
      setError('Network error loading analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  const handleArchive = async () => {
    if (!confirm('Are you sure you want to Clear & Archive the Current Revenue Period?\n\nThis will save a snapshot of current period sales and reset the live period counter. Existing order history will remain 100% untouched.')) {
      return;
    }
    setArchiving(true);
    try {
      const res = await fetch('/api/admin/analytics/archive', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        await fetchAnalytics();
      } else {
        setError('Failed to archive period.');
      }
    } finally {
      setArchiving(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (error) return <div className="alert-error">{error}</div>;
  if (!data) return null;

  return (
    <div className="analytics-light-page">
      {/* Header bar */}
      <div className="admin-card-white" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: '#1E1E1C', margin: 0 }}>Sales Reports & Analytics</h1>
          <p style={{ margin: 0, fontSize: '.88rem', color: '#666560' }}>
            Live period tracking, profit calculations, and historical archives
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleArchive}
          disabled={archiving}
          id="clear-archive-btn"
        >
          {archiving ? 'Archiving…' : '📁 Clear & Archive Revenue Period'}
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="admin-card-white kpi-card">
          <span className="kpi-label">Today's Sales</span>
          <strong className="kpi-value" style={{ color: '#1E1E1C' }}>
            {data.todays_sales.revenue.toLocaleString()} DA
          </strong>
          <span className="kpi-sub">{data.todays_sales.orders_count} completed orders today</span>
        </div>

        <div className="admin-card-white kpi-card">
          <span className="kpi-label">Live Current Period</span>
          <strong className="kpi-value" style={{ color: '#A11D2E' }}>
            {data.current_period.revenue.toLocaleString()} DA
          </strong>
          <span className="kpi-sub">{data.current_period.orders_count} completed orders since last archive</span>
        </div>

        <div className="admin-card-white kpi-card">
          <span className="kpi-label">Total Net Profit</span>
          <strong className="kpi-value" style={{ color: '#1E4B3D' }}>
            {data.profit_summary.net_profit.toLocaleString()} DA
          </strong>
          <span className="kpi-sub">
            {data.profit_summary.margin_pct}% Net Margin (Revenue − COGS)
          </span>
        </div>

        <div className="admin-card-white kpi-card">
          <span className="kpi-label">Total All-Time Revenue</span>
          <strong className="kpi-value" style={{ color: '#1E1E1C' }}>
            {data.profit_summary.total_revenue.toLocaleString()} DA
          </strong>
          <span className="kpi-sub">Total COGS: {data.profit_summary.total_cogs.toLocaleString()} DA</span>
        </div>
      </div>

      {/* Profit View Breakdown */}
      <div className="admin-card-white" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: '#1E1E1C', marginBottom: '.3rem' }}>
          Profit View & Margin Analysis
        </h2>
        <p style={{ fontSize: '.86rem', color: '#666560', marginBottom: '1.25rem' }}>
          Calculated as Total Revenue minus Cost of Goods Sold (COGS based on item cost prices at order time).
        </p>

        <div className="table-responsive">
          <table className="light-data-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Units Sold</th>
                <th>Revenue (DA)</th>
                <th>COGS (DA)</th>
                <th>Net Profit (DA)</th>
                <th>Margin %</th>
              </tr>
            </thead>
            <tbody>
              {data.item_margins.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#666560' }}>No completed item sales yet.</td></tr>
              )}
              {data.item_margins.map((item) => (
                <tr key={item.name}>
                  <td><strong style={{ color: '#1E1E1C' }}>{item.name}</strong></td>
                  <td>{item.units_sold}</td>
                  <td>{item.item_revenue.toLocaleString()} DA</td>
                  <td>{item.item_cogs.toLocaleString()} DA</td>
                  <td style={{ color: item.net_profit >= 0 ? '#1E4B3D' : '#A11D2E', fontWeight: 700 }}>
                    {item.net_profit.toLocaleString()} DA
                  </td>
                  <td>
                    <span className={`badge ${item.margin_pct >= 40 ? 'badge-completed' : 'badge-preparing'}`}>
                      {item.margin_pct}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly & Yearly Revenue Views */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="admin-card-white">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: '#1E1E1C', marginBottom: '.2rem' }}>
            Monthly Revenue View
          </h2>
          <p style={{ fontSize: '.82rem', color: '#666560', marginBottom: '1rem' }}>
            Direct aggregation from completed order timestamps (independent of archiving)
          </p>
          <div className="table-responsive">
            <table className="light-data-table">
              <thead>
                <tr><th>Month</th><th>Orders</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {data.monthly_revenue.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: '#666560' }}>No data.</td></tr>
                )}
                {data.monthly_revenue.map((row) => (
                  <tr key={row.period}>
                    <td><strong style={{ color: '#1E1E1C' }}>{row.period}</strong></td>
                    <td>{row.orders_count}</td>
                    <td><strong style={{ color: '#1E4B3D' }}>{row.revenue.toLocaleString()} DA</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-card-white">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: '#1E1E1C', marginBottom: '.2rem' }}>
            Yearly Revenue View
          </h2>
          <p style={{ fontSize: '.82rem', color: '#666560', marginBottom: '1rem' }}>
            Direct aggregation from completed order timestamps (independent of archiving)
          </p>
          <div className="table-responsive">
            <table className="light-data-table">
              <thead>
                <tr><th>Year</th><th>Orders</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {data.yearly_revenue.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: '#666560' }}>No data.</td></tr>
                )}
                {data.yearly_revenue.map((row) => (
                  <tr key={row.period}>
                    <td><strong style={{ color: '#1E1E1C' }}>{row.period}</strong></td>
                    <td>{row.orders_count}</td>
                    <td><strong style={{ color: '#1E4B3D' }}>{row.revenue.toLocaleString()} DA</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Archived History View */}
      <div className="admin-card-white">
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: '#1E1E1C', marginBottom: '.3rem' }}>
          Archived History Snapshots
        </h2>
        <p style={{ fontSize: '.86rem', color: '#666560', marginBottom: '1rem' }}>
          Past revenue periods archived via &quot;Clear & Archive Revenue Period&quot;
        </p>

        <div className="table-responsive">
          <table className="light-data-table">
            <thead>
              <tr>
                <th>Archive Date</th>
                <th>Period Covered</th>
                <th>Orders Count</th>
                <th>Archived Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.archives.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: '#666560' }}>No archived periods yet. Click &quot;Clear & Archive Revenue Period&quot; to save a period snapshot.</td></tr>
              )}
              {data.archives.map((arc) => (
                <tr key={arc.id}>
                  <td>{new Date(arc.created_at).toLocaleString()}</td>
                  <td>
                    {new Date(arc.start_date).toLocaleDateString()} → {new Date(arc.end_date).toLocaleDateString()}
                  </td>
                  <td>{arc.total_orders}</td>
                  <td><strong style={{ color: '#A11D2E', fontFamily: 'var(--font-mono)' }}>{arc.total_revenue.toLocaleString()} DA</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .admin-card-white {
          background: #FFFFFF;
          border: 1px solid #E6E4DF;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.03);
          color: #1E1E1C;
        }

        .kpi-card { display: flex; flex-direction: column; gap: .3rem; }
        .kpi-label { font-size: .78rem; color: #666560; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; }
        .kpi-value { font-family: var(--font-mono); font-size: 1.6rem; font-weight: 800; }
        .kpi-sub { font-size: .8rem; color: #666560; }
        
        .light-data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: .9rem;
          color: #1E1E1C;
        }
        .light-data-table th {
          background: #F5F3ED;
          font-weight: 700;
          color: #666560;
          font-size: .82rem;
          text-transform: uppercase;
          letter-spacing: .04em;
          padding: .75rem .9rem;
          border-bottom: 2px solid #E6E4DF;
          text-align: left;
        }
        .light-data-table td {
          padding: .75rem .9rem;
          border-bottom: 1px solid #E6E4DF;
          text-align: left;
        }
        .light-data-table tbody tr:hover {
          background: #FBF9F5;
        }
      `}</style>
    </div>
  );
}
