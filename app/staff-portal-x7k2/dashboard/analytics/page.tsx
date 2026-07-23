'use client';

import { useEffect, useState } from 'react';
import { AnalyticsSummary } from '@/lib/types';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [activeTab, setActiveTab] = useState('current');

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

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 4000); };

  const handleClearRevenue = async () => {
    setArchiving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/analytics/archive', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        const result = await res.json();
        setShowArchiveModal(false);
        flash('Revenue period cleared and archived into a new ticket!');
        setActiveTab('archives');
        await fetchAnalytics();
        if (result.archive) {
          setSelectedTicket(result.archive);
        }
      } else {
        setError('Failed to archive period.');
      }
    } finally {
      setArchiving(false);
    }
  };

  const handleDownloadTicketTxt = (ticket: any, ticketNumberStr: string) => {
    const lines = [];
    lines.push(`====================================================`);
    lines.push(`         LOU'S PIZZA — OFFICIAL SALES TICKET        `);
    lines.push(`                 TICKET ${ticketNumberStr}           `);
    lines.push(`====================================================`);
    lines.push(`Date Archived: ${new Date(ticket.created_at || Date.now()).toLocaleString()}`);
    lines.push(`Period Start:  ${new Date(ticket.start_date).toLocaleString()}`);
    lines.push(`Period End:    ${new Date(ticket.end_date).toLocaleString()}`);
    lines.push(`Total Orders:  ${ticket.total_orders} completed`);
    lines.push(``);
    lines.push(`----------------------------------------------------`);
    lines.push(`ITEMIZED PRODUCTS & INGREDIENT BREAKDOWN`);
    lines.push(`----------------------------------------------------`);

    if (ticket.items_sold && ticket.items_sold.length > 0) {
      ticket.items_sold.forEach((item: any, idx: number) => {
        lines.push(`${idx + 1}. ${item.quantity}x ${item.name} (${item.size || 'Regular'})`);
        if (item.base_sauce) {
          lines.push(`   - Base Sauce: ${item.base_sauce}`);
        }
        if (item.toppings && item.toppings.length > 0) {
          const toppingNames = item.toppings.map((t: any) => typeof t === 'string' ? t : t.name).join(', ');
          lines.push(`   - Extra Toppings: ${toppingNames}`);
        }
        lines.push(`   - Revenue: ${item.item_revenue} DA | Cost: ${item.item_cogs || 0} DA | Profit: ${item.net_profit} DA`);
        lines.push(``);
      });
    } else {
      lines.push(`(No individual item logs recorded for this period)`);
      lines.push(``);
    }

    lines.push(`----------------------------------------------------`);
    lines.push(`FINANCIAL SUMMARY`);
    lines.push(`----------------------------------------------------`);
    lines.push(`TOTAL REVENUE:    ${ticket.total_revenue.toLocaleString()} DA`);
    lines.push(`TOTAL COGS COST:  ${(ticket.total_cogs || 0).toLocaleString()} DA`);
    lines.push(`NET PROFIT:       ${(ticket.net_profit || ticket.total_revenue).toLocaleString()} DA`);
    lines.push(`PROFIT MARGIN:    ${ticket.margin_pct || 0}%`);
    lines.push(`====================================================`);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Sales_Ticket_${ticketNumberStr.replace('#', '')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading reports...</h3></div>;
  if (error) return <div className="form-error" style={{ marginBottom: '1.5rem' }}>{error}</div>;
  if (!data) return null;

  const getMaxQty = (array: any[] = [], key = 'quantity') => {
    if (array.length === 0) return 1;
    return Math.max(...array.map(i => i[key] || 0));
  };
  const getMaxRev = (array: any[] = [], key = 'revenue') => {
    if (array.length === 0) return 1;
    return Math.max(...array.map(i => i[key] || 0));
  };

  const maxCatQty = getMaxQty(data.category_sales, 'quantity');
  const maxTopSellerQty = getMaxQty(data.top_sellers, 'quantity');
  const maxMonthlyRev = getMaxRev(data.monthly_revenue, 'revenue');
  const maxYearlyRev = getMaxRev(data.yearly_revenue, 'revenue');

  const formatPrice = (val: number) => val.toLocaleString() + ' DA';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 700, margin: 0, color: '#1A1A18' }}>
            Performance & Profit Reports
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#666560', margin: '0.2rem 0 0 0' }}>
            Track live revenue, ingredient costs, item profit margins, and download archived tickets.
          </p>
        </div>
        <button
          className="btn btn-outline"
          style={{ borderColor: '#A11D2E', color: '#A11D2E', fontWeight: 700, padding: '0.65rem 1.25rem', borderRadius: '8px', background: 'transparent', cursor: 'pointer' }}
          onClick={() => setShowArchiveModal(true)}
        >
          📦 Clear & Archive Revenue Period
        </button>
      </div>

      {successMsg && <div style={{ background: '#E8F5E9', color: '#2E7D32', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontWeight: 600 }}>✓ {successMsg}</div>}

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {/* Summary Cards Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {/* Current Period */}
          <div style={{ background: 'rgba(161,29,46,0.05)', borderRadius: '12px', padding: '1.5rem', borderLeft: '4px solid #A11D2E' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#A11D2E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Live Current Period</span>
              <span style={{ fontSize: '1.1rem' }}>⏱️</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4, color: '#7a1522' }}>
              {formatPrice(data.current_period.revenue)}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#1E4B3D', fontWeight: 700, marginTop: 4 }}>
              Net Profit: {formatPrice(data.profit_summary.net_profit)} ({data.profit_summary.margin_pct}%)
            </div>
            <div style={{ fontSize: '0.78rem', color: '#666560', marginTop: 2 }}>
              Cost: {formatPrice(data.profit_summary.total_cogs)} · {data.current_period.orders_count} orders
            </div>
          </div>

          {/* Today's Stats */}
          <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', borderLeft: '4px solid #A11D2E', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#A11D2E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Today's Sales</span>
              <span style={{ fontSize: '1.1rem' }}>📅</span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4, color: '#1A1A18' }}>
              {formatPrice(data.todays_sales.revenue)}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#666560', marginTop: 2 }}>
              {data.todays_sales.orders_count} orders today
            </div>
            <div style={{ fontSize: '0.65rem', color: '#9CA3AF', marginTop: 4 }}>
              Resets with "Clear Revenue"
            </div>
          </div>

          {/* All Time Stats */}
          <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', borderLeft: '4px solid #1A1A18', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1A1A18', textTransform: 'uppercase', letterSpacing: '0.05em' }}>All-Time Cumulative</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4, color: '#1A1A18' }}>
              {formatPrice(data.profit_summary.total_revenue)}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#1E4B3D', fontWeight: 700, marginTop: 4 }}>
              Net Profit: {formatPrice(data.profit_summary.net_profit)} ({data.profit_summary.margin_pct}%)
            </div>
            <div style={{ fontSize: '0.78rem', color: '#666560', marginTop: 2 }}>
              Cost: {formatPrice(data.profit_summary.total_cogs)}
            </div>
          </div>
        </div>

        {/* View Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid #E5E2DA', paddingBottom: '0.5rem' }}>
          <button className={`tab-btn ${activeTab === 'current' ? 'active' : ''}`} onClick={() => setActiveTab('current')}>
            📊 Category & Products
          </button>
          <button className={`tab-btn ${activeTab === 'margins' ? 'active' : ''}`} onClick={() => setActiveTab('margins')}>
            💵 Item Profit Margins ({data.item_margins.length})
          </button>
          <button className={`tab-btn ${activeTab === 'monthly' ? 'active' : ''}`} onClick={() => setActiveTab('monthly')}>
            📅 Monthly Breakdown ({data.monthly_revenue.length})
          </button>
          <button className={`tab-btn ${activeTab === 'yearly' ? 'active' : ''}`} onClick={() => setActiveTab('yearly')}>
            📆 Yearly Breakdown ({data.yearly_revenue.length})
          </button>
          <button className={`tab-btn ${activeTab === 'archives' ? 'active' : ''}`} onClick={() => setActiveTab('archives')}>
            📦 Archived History ({data.archives.length})
          </button>
        </div>

        {/* TAB 1: Product Categories & Best Sellers */}
        {activeTab === 'current' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#1A1A18' }}>Sales distribution by Category</h3>
              {data.category_sales.length === 0 ? (
                <p style={{ color: '#666560' }}>No items sold yet</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.85rem', marginTop: '0.5rem' }}>
                  {data.category_sales.map((cat: any) => {
                    const pct = Math.round((cat.quantity / maxCatQty) * 100);
                    return (
                      <div key={cat.category} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 40px', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{cat.category}</span>
                        <div style={{ height: 24, background: '#F3F1EC', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: '#A11D2E', transition: 'width 0.5s' }} />
                        </div>
                        <span style={{ fontSize: '0.88rem', fontWeight: 600, textAlign: 'right' }}>{cat.quantity}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#1A1A18' }}>Best Selling Products</h3>
              {data.top_sellers.length === 0 ? (
                <p style={{ color: '#666560' }}>No sales history recorded yet</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.85rem' }}>
                  {data.top_sellers.map((seller: any) => {
                    const pct = Math.round((seller.quantity / maxTopSellerQty) * 100);
                    return (
                      <div key={seller.name} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 40px', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{seller.name}</span>
                        <div style={{ height: 24, background: '#F3F1EC', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: '#D4AF37', transition: 'width 0.5s' }} />
                        </div>
                        <span style={{ fontSize: '0.88rem', fontWeight: 600, textAlign: 'right' }}>{seller.quantity}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Per-Item Profit Margins Reference List */}
        {activeTab === 'margins' && (
          <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)', overflowX: 'auto' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 4, color: '#1A1A18' }}>Per-Item Profit Margins Reference</h3>
            <p style={{ fontSize: '0.8rem', color: '#666560', marginBottom: '1.5rem' }}>
              Compare selling price vs ingredient/item cost and profit margin % for every item on the menu.
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#F8F6F0', fontSize: '0.78rem', textTransform: 'uppercase', color: '#666560' }}>
                <tr>
                  <th style={{ padding: '12px 16px' }}>Menu Item</th>
                  <th style={{ padding: '12px 16px' }}>Revenue (DA)</th>
                  <th style={{ padding: '12px 16px' }}>Cost (DA)</th>
                  <th style={{ padding: '12px 16px' }}>Total Profit</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Profit Margin %</th>
                </tr>
              </thead>
              <tbody>
                {data.item_margins.map(item => (
                  <tr key={item.name} style={{ borderBottom: '1px solid #E5E2DA', fontSize: '0.88rem' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: '#1A1A18' }}>{item.name} <span style={{ color: '#9CA3AF', fontWeight: 400, marginLeft: 8 }}>({item.units_sold} sold)</span></td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{formatPrice(item.item_revenue)}</td>
                    <td style={{ padding: '12px 16px', color: '#666560' }}>{formatPrice(item.item_cogs)}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: item.net_profit >= 0 ? '#1E4B3D' : '#A11D2E' }}>
                      {item.net_profit >= 0 ? '+' : ''}{formatPrice(item.net_profit)}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <span style={{
                        background: item.margin_pct >= 50 ? 'rgba(30,75,61,0.12)' : 'rgba(161,29,46,0.12)',
                        color: item.margin_pct >= 50 ? '#1E4B3D' : '#A11D2E',
                        fontWeight: 800, fontSize: '0.78rem', padding: '3px 10px', borderRadius: '999px'
                      }}>
                        {item.margin_pct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: Monthly Revenue & Profit Breakdown */}
        {activeTab === 'monthly' && (
          <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 4, color: '#1A1A18' }}>Monthly Revenue Breakdown</h3>
            <p style={{ fontSize: '0.8rem', color: '#666560', marginBottom: '1.5rem' }}>
              Calculated directly from all order timestamps independent of clearing/archiving
            </p>
            {data.monthly_revenue.length === 0 ? (
              <p style={{ color: '#666560' }}>No monthly order data recorded yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {data.monthly_revenue.map(m => {
                  const pct = Math.round((m.revenue / maxMonthlyRev) * 100);
                  const [yearStr, monthStr] = m.period.split('-');
                  const monthName = new Date(parseInt(yearStr), parseInt(monthStr) - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' });
                  return (
                    <div key={m.period} style={{ borderBottom: '1px solid #E5E2DA', paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.88rem', flexWrap: 'wrap', gap: 8 }}>
                        <span style={{ fontWeight: 700, color: '#1A1A18' }}>📅 {monthName}</span>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                          <span style={{ color: '#666560' }}>{m.orders_count} orders</span>
                          <span style={{ fontWeight: 700, color: '#1E4B3D' }}>Revenue: {formatPrice(m.revenue)}</span>
                        </div>
                      </div>
                      <div style={{ height: 16, background: '#F3F1EC', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: '#1E4B3D', transition: 'width 0.5s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Yearly Revenue Breakdown */}
        {activeTab === 'yearly' && (
          <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 4, color: '#1A1A18' }}>Yearly Revenue Breakdown</h3>
            <p style={{ fontSize: '0.8rem', color: '#666560', marginBottom: '1.5rem' }}>
              Calculated directly from all order timestamps independent of clearing/archiving
            </p>
            {data.yearly_revenue.length === 0 ? (
              <p style={{ color: '#666560' }}>No yearly order data recorded yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {data.yearly_revenue.map(y => {
                  const pct = Math.round((y.revenue / maxYearlyRev) * 100);
                  return (
                    <div key={y.period} style={{ borderBottom: '1px solid #E5E2DA', paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.88rem', flexWrap: 'wrap', gap: 8 }}>
                        <span style={{ fontWeight: 700, color: '#1A1A18' }}>📆 Year {y.period}</span>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                          <span style={{ color: '#666560' }}>{y.orders_count} orders</span>
                          <span style={{ fontWeight: 700, color: '#1A1A18' }}>Revenue: {formatPrice(y.revenue)}</span>
                        </div>
                      </div>
                      <div style={{ height: 18, background: '#F3F1EC', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: '#A11D2E', transition: 'width 0.5s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Archived Revenue Snapshots & Interactive Ticket Cards */}
        {activeTab === 'archives' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontWeight: 700, margin: 0, color: '#1A1A18' }}>Archived Revenue Snapshot Tickets</h3>
                  <p style={{ fontSize: '0.8rem', color: '#666560', margin: '0.2rem 0 0 0' }}>
                    Click any ticket below to view items sold, ingredients, profit margins, and download ticket file.
                  </p>
                </div>
                <span style={{ background: 'rgba(161,29,46,0.1)', color: '#A11D2E', fontSize: '0.8rem', fontWeight: 800, padding: '4px 12px', borderRadius: '999px' }}>
                  {data.archives.length} Tickets Preserved
                </span>
              </div>

              {data.archives.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#9CA3AF' }}>
                  No revenue periods archived yet. Click "Clear & Archive Revenue Period" above when ready.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
                  {data.archives.map((arch, idx) => {
                    const ticketNum = `#ARCH-${1000 + (data.archives.length - idx)}`;
                    return (
                      <div
                        key={arch.id}
                        onClick={() => setSelectedTicket(arch)}
                        style={{
                          background: '#F8F6F0',
                          borderRadius: '14px',
                          padding: '1.25rem',
                          border: '1px solid #E5E2DA',
                          borderLeft: '5px solid #A11D2E',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#A11D2E', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'rgba(161,29,46,0.08)', padding: '2px 8px', borderRadius: '4px' }}>
                            🎟️ {ticketNum}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#666560', fontWeight: 600 }}>
                            {new Date(arch.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1A1A18', margin: '0.4rem 0' }}>
                          {formatPrice(arch.total_revenue)}
                        </div>

                        <div style={{ fontSize: '0.8rem', color: '#666560', display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '0.5rem', borderTop: '1px dashed #E5E2DA', paddingTop: '0.6rem' }}>
                          <div><strong>Orders:</strong> {arch.total_orders} completed</div>
                          <div><strong>Net Profit:</strong> <span style={{ color: '#1E4B3D', fontWeight: 700 }}>{formatPrice((arch as any).net_profit || arch.total_revenue)}</span> ({(arch as any).margin_pct || 0}%)</div>
                          <div><strong>Items Sold:</strong> {(arch as any).items_sold ? (arch as any).items_sold.reduce((acc: number, item: any) => acc + item.quantity, 0) : 0} items</div>
                        </div>

                        <button
                          type="button"
                          style={{
                            width: '100%',
                            marginTop: '0.85rem',
                            padding: '0.45rem',
                            background: '#FFFFFF',
                            border: '1px solid #1A1A18',
                            borderRadius: '6px',
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            color: '#1A1A18',
                            cursor: 'pointer'
                          }}
                        >
                          🔍 View Ticket & Items Breakdown
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Detailed Ticket Receipt Modal with Items, Ingredients & Download */}
      {selectedTicket && (() => {
        const ticketIdx = data.archives.findIndex(a => a.id === selectedTicket.id);
        const ticketNumStr = `#ARCH-${ticketIdx >= 0 ? 1000 + (data.archives.length - ticketIdx) : 1001}`;
        const totalItemsCount = selectedTicket.items_sold ? selectedTicket.items_sold.reduce((acc: number, item: any) => acc + item.quantity, 0) : 0;

        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }} onClick={() => setSelectedTicket(null)}>
            <div style={{ background: '#FFFFFF', borderRadius: '18px', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', boxShadow: '0 10px 40px rgba(0,0,0,0.25)', border: '1px solid #E5E2DA' }} onClick={e => e.stopPropagation()}>
              
              {/* Ticket Receipt Header */}
              <div style={{ textAlign: 'center', borderBottom: '2px dashed #E5E2DA', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '0.2rem' }}>🍕</div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 800, color: '#1A1A18', margin: 0 }}>
                  LOU'S PIZZA — OFFICIAL SALES TICKET
                </h2>
                <span style={{ display: 'inline-block', marginTop: '0.4rem', fontSize: '0.85rem', fontWeight: 800, color: '#A11D2E', background: 'rgba(161,29,46,0.08)', padding: '3px 14px', borderRadius: '999px', letterSpacing: '0.05em' }}>
                  TICKET {ticketNumStr}
                </span>
              </div>

              {/* Period Metadata Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', background: '#F8F6F0', padding: '1rem', borderRadius: '10px', border: '1px solid #E5E2DA', marginBottom: '1.25rem' }}>
                <div>
                  <span style={{ color: '#666560', display: 'block', fontSize: '0.78rem' }}>Date Archived:</span>
                  <strong>{new Date(selectedTicket.created_at || Date.now()).toLocaleString()}</strong>
                </div>
                <div>
                  <span style={{ color: '#666560', display: 'block', fontSize: '0.78rem' }}>Period Window:</span>
                  <strong>{new Date(selectedTicket.start_date).toLocaleDateString()} → {new Date(selectedTicket.end_date).toLocaleDateString()}</strong>
                </div>
                <div>
                  <span style={{ color: '#666560', display: 'block', fontSize: '0.78rem' }}>Completed Orders:</span>
                  <strong>{selectedTicket.total_orders} orders</strong>
                </div>
                <div>
                  <span style={{ color: '#666560', display: 'block', fontSize: '0.78rem' }}>Total Items Sold:</span>
                  <strong>{totalItemsCount} items</strong>
                </div>
              </div>

              {/* Itemized Products & Ingredients Breakdown Section */}
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#1A1A18', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', borderBottom: '1px solid #E5E2DA', paddingBottom: '0.4rem' }}>
                  🍕 Itemized Products & Ingredients Sold
                </h3>

                {!selectedTicket.items_sold || selectedTicket.items_sold.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: '#666560', fontStyle: 'italic' }}>
                    No specific itemized product logs recorded for this period.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {selectedTicket.items_sold.map((item: any, idx: number) => {
                      const toppingsArr = Array.isArray(item.toppings)
                        ? item.toppings
                        : (typeof item.toppings === 'string' ? JSON.parse(item.toppings || '[]') : []);

                      return (
                        <div key={idx} style={{ background: '#FFFFFF', border: '1px solid #E5E2DA', borderRadius: '10px', padding: '0.75rem 1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <strong style={{ fontSize: '0.92rem', color: '#1A1A18' }}>
                                {item.quantity}x {item.name} {item.size ? `(${item.size})` : ''}
                              </strong>
                            </div>
                            <span style={{ fontWeight: 800, color: '#1A1A18', fontSize: '0.9rem' }}>
                              {formatPrice(item.item_revenue)}
                            </span>
                          </div>

                          {/* Ingredient & Customizations details */}
                          <div style={{ fontSize: '0.78rem', color: '#666560', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            {item.base_sauce && (
                              <div>🧪 <strong>Base Sauce:</strong> {item.base_sauce}</div>
                            )}
                            {toppingsArr.length > 0 && (
                              <div>🧀 <strong>Extra Toppings:</strong> {toppingsArr.map((t: any) => typeof t === 'string' ? t : t.name).join(', ')}</div>
                            )}
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2px', color: '#9CA3AF' }}>
                              <span>Ingredient Cost: {formatPrice(item.item_cogs || 0)}</span>
                              <span style={{ color: '#1E4B3D', fontWeight: 600 }}>Profit: +{formatPrice(item.net_profit)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Financial Profit Summary */}
              <div style={{ background: '#F8F6F0', borderRadius: '12px', padding: '1rem 1.25rem', border: '1px solid #E5E2DA', marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', textAlign: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#666560', textTransform: 'uppercase' }}>Total Revenue</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#A11D2E', marginTop: 2 }}>
                    {formatPrice(selectedTicket.total_revenue)}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#666560', textTransform: 'uppercase' }}>Total COGS Cost</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#666560', marginTop: 2 }}>
                    {formatPrice(selectedTicket.total_cogs || 0)}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1E4B3D', textTransform: 'uppercase' }}>Net Profit</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1E4B3D', marginTop: 2 }}>
                    {formatPrice(selectedTicket.net_profit || selectedTicket.total_revenue)}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#1E4B3D', fontWeight: 700 }}>({selectedTicket.margin_pct || 0}% margin)</span>
                </div>
              </div>

              {/* Modal Actions & Download Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap', paddingTop: '1rem', borderTop: '1px solid #F3F1EC' }}>
                <button
                  type="button"
                  style={{ padding: '0.65rem 1.25rem', background: '#FFFFFF', border: '1px solid #E5E2DA', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#1A1A18' }}
                  onClick={() => setSelectedTicket(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  style={{ padding: '0.65rem 1.25rem', background: '#1E4B3D', color: '#FFFFFF', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700 }}
                  onClick={() => handleDownloadTicketTxt(selectedTicket, ticketNumStr)}
                >
                  📥 Download Ticket (.txt)
                </button>
                <button
                  type="button"
                  style={{ padding: '0.65rem 1.25rem', background: '#1A1A18', color: '#FFFFFF', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700 }}
                  onClick={() => window.print()}
                >
                  🖨️ Print / Save PDF
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Clear Revenue Modal */}
      {showArchiveModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowArchiveModal(false)}>
          <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: '12px', width: '100%', maxWidth: '450px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#1A1A18' }}>Archive Revenue Period?</h3>
              <button style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#666560' }} onClick={() => setShowArchiveModal(false)}>✕</button>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#666560', marginBottom: '1rem', lineHeight: 1.5 }}>
              This will save a snapshot of the current period's total revenue (<strong>{formatPrice(data.current_period.revenue)}</strong> across <strong>{data.current_period.orders_count} orders</strong>) into a new <strong>Archived History Ticket</strong>, and reset both Live Current Period & Today's Sales counters to 0.
            </p>
            <div style={{ background: 'rgba(161,29,46,0.06)', border: '1px solid rgba(161,29,46,0.25)', borderRadius: '8px', padding: '1rem', fontSize: '0.8rem', color: '#A11D2E', marginBottom: '1.5rem' }}>
              <strong>⚠️ Order Data Safety Guarantee:</strong><br />
              No underlying order records will be deleted. All individual orders, customer points, and monthly/yearly trends remain preserved.
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button style={{ padding: '0.6rem 1rem', background: '#FFFFFF', border: '1px solid #E5E2DA', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#1A1A18' }} onClick={() => setShowArchiveModal(false)} disabled={archiving}>
                Cancel
              </button>
              <button style={{ padding: '0.6rem 1rem', background: '#A11D2E', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }} onClick={handleClearRevenue} disabled={archiving}>
                {archiving ? 'Archiving...' : 'Confirm & Create Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .tab-btn {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          color: #666560;
          padding: 0.6rem 1.25rem;
          border-radius: 999px;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .tab-btn:hover {
          background: #F8F6F0;
          color: #1A1A18;
        }
        .tab-btn.active {
          background: #A11D2E;
          color: #FFFFFF;
          border-color: #A11D2E;
        }
      `}</style>
    </div>
  );
}
