import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../App';

const navItems = [
  { path: '/',                 label: 'Dashboard',  icon: '📊', perm: 'dashboard'  },
  { path: '/customers',        label: 'Customers',  icon: '👥', perm: 'customers'  },
  { path: '/captains',         label: 'Captains',   icon: '🏍️', perm: 'captains'   },
  { path: '/rides',            label: 'Rides',      icon: '🗺️', perm: 'rides'      },
  { path: '/services',         label: 'Services',   icon: '⚙️', perm: 'services'   },
  { path: '/payments',         label: 'Payments',   icon: '💳', perm: 'payments'   },
  { path: '/support',          label: 'Support',    icon: '💬', perm: 'support'    },
  { path: '/cms',              label: 'CMS',        icon: '📝', perm: 'cms'        },
  { path: '/settings',         label: 'Settings',   icon: '🔧', perm: 'settings'   },
];

export default function AdminLayout({ children, title }) {
  const { admin, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const visibleNav = navItems.filter(item => admin?.permissions?.[item.perm]);

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <span style={styles.brandText}>Vegam</span>
          <span style={styles.brandSub}>Admin</span>
        </div>

        <nav style={styles.nav}>
          {visibleNav.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{ ...styles.navItem, ...(active ? styles.navActive : {}) }}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div style={styles.adminInfo}>
          <div style={styles.adminName}>{admin?.name}</div>
          <div style={styles.adminRole}>{admin?.role?.replace('_', ' ')}</div>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </aside>

      {/* Main content */}
      <main style={styles.main}>
        <div style={styles.topbar}>
          <h1 style={styles.pageTitle}>{title}</h1>
        </div>
        <div style={styles.content}>
          {children}
        </div>
      </main>
    </div>
  );
}

const styles = {
  shell:      { display: 'flex', minHeight: '100vh', background: '#0d0d0d', color: '#fff', fontFamily: 'Inter, sans-serif' },
  sidebar:    { width: 220, background: '#111', borderRight: '1px solid #1a1a1a', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' },
  brand:      { padding: '24px 20px', borderBottom: '1px solid #1a1a1a' },
  brandText:  { fontSize: 22, fontWeight: 800, color: '#FFD700', display: 'block' },
  brandSub:   { fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: '0.1em' },
  nav:        { flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 },
  navItem:    { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, textDecoration: 'none', color: '#666', fontSize: 14, transition: 'all 0.15s' },
  navActive:  { background: '#1a1200', color: '#FFD700', fontWeight: 600 },
  adminInfo:  { padding: '16px 20px', borderTop: '1px solid #1a1a1a' },
  adminName:  { color: '#ccc', fontWeight: 600, fontSize: 14 },
  adminRole:  { color: '#555', fontSize: 12, textTransform: 'capitalize', marginBottom: 10 },
  logoutBtn:  { background: 'none', border: '1px solid #333', color: '#888', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13 },
  main:       { flex: 1, display: 'flex', flexDirection: 'column' },
  topbar:     { padding: '24px 32px', borderBottom: '1px solid #1a1a1a', background: '#111' },
  pageTitle:  { fontSize: 22, fontWeight: 700, margin: 0, color: '#fff' },
  content:    { padding: '32px', flex: 1 },
};
