import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { getDashboardStats } from '../../utils/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data.data)).catch(() => {});
  }, []);

  const cards = stats ? [
    { label: 'Today Rides',      value: stats.todayRides,      icon: '🚗', color: '#FFD700' },
    { label: 'Active Rides',     value: stats.activeRides,     icon: '📍', color: '#22c55e' },
    { label: 'Total Rides',      value: stats.totalRides,      icon: '📊', color: '#3b82f6' },
    { label: 'Active Captains',  value: stats.totalCaptains,   icon: '🏍️', color: '#a855f7' },
    { label: 'Pending Approval', value: stats.pendingCaptains, icon: '⏳', color: '#f97316' },
    { label: 'Total Customers',  value: stats.totalUsers,      icon: '👥', color: '#06b6d4' },
    { label: "Today's Revenue",  value: `₹${stats.todayRevenue || 0}`, icon: '💰', color: '#10b981' },
  ] : [];

  return (
    <AdminLayout title="Dashboard">
      <div style={styles.grid}>
        {cards.map(c => (
          <div key={c.label} style={styles.card}>
            <div style={styles.cardIcon}>{c.icon}</div>
            <div style={{ ...styles.cardValue, color: c.color }}>{c.value ?? '—'}</div>
            <div style={styles.cardLabel}>{c.label}</div>
          </div>
        ))}
        {!stats && <div style={{ color: '#555', gridColumn: 'span 4' }}>Loading stats...</div>}
      </div>

      <div style={styles.notice}>
        <h3 style={{ color: '#FFD700', margin: '0 0 8px' }}>Quick Actions</h3>
        <div style={styles.quickBtns}>
          <a href="/captains?status=under_review" style={styles.qBtn}>⏳ Review Pending Captains</a>
          <a href="/support?status=open"          style={styles.qBtn}>💬 Open Support Tickets</a>
          <a href="/cms"                           style={styles.qBtn}>📝 Edit Website Content</a>
          <a href="/payments/revenue"              style={styles.qBtn}>📈 Revenue Report</a>
        </div>
      </div>
    </AdminLayout>
  );
}

const styles = {
  grid:      { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20, marginBottom: 40 },
  card:      { background: '#111', border: '1px solid #1a1a1a', borderRadius: 16, padding: '24px 20px' },
  cardIcon:  { fontSize: 28, marginBottom: 10 },
  cardValue: { fontSize: 32, fontWeight: 800, marginBottom: 4 },
  cardLabel: { color: '#555', fontSize: 13 },
  notice:    { background: '#111', border: '1px solid #1a1a1a', borderRadius: 16, padding: 28 },
  quickBtns: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  qBtn:      { background: '#1a1a1a', border: '1px solid #2a2a2a', color: '#ccc', padding: '10px 18px', borderRadius: 10, textDecoration: 'none', fontSize: 14 },
};
