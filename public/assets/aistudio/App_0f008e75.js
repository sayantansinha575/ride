import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Pages
import LoginPage        from './pages/LoginPage';
import Dashboard        from './pages/dashboard/Dashboard';
import Customers        from './pages/customers/Customers';
import CustomerDetail   from './pages/customers/CustomerDetail';
import Captains         from './pages/captains/Captains';
import CaptainDetail    from './pages/captains/CaptainDetail';
import Rides            from './pages/rides/Rides';
import Services         from './pages/services/Services';
import Zones            from './pages/services/Zones';
import Payments         from './pages/payments/Payments';
import RevenueReport    from './pages/payments/RevenueReport';
import Payouts          from './pages/payments/Payouts';
import Tickets          from './pages/support/Tickets';
import TicketDetail     from './pages/support/TicketDetail';
import CmsEditor        from './pages/cms/CmsEditor';
import Settings         from './pages/settings/Settings';
import AdminUsers       from './pages/settings/AdminUsers';

// Auth context
const AdminAuthContext = createContext();
export const useAdminAuth = () => useContext(AdminAuthContext);

function AdminAuthProvider({ children }) {
  const [admin, setAdmin]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('vegam_admin_token');
    const saved  = localStorage.getItem('vegam_admin_data');
    if (token && saved) {
      setAdmin(JSON.parse(saved));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = (token, adminData) => {
    localStorage.setItem('vegam_admin_token', token);
    localStorage.setItem('vegam_admin_data', JSON.stringify(adminData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setAdmin(adminData);
  };

  const logout = () => {
    localStorage.removeItem('vegam_admin_token');
    localStorage.removeItem('vegam_admin_data');
    delete axios.defaults.headers.common['Authorization'];
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

function Protected({ permission, children }) {
  const { admin, loading } = useAdminAuth();
  if (loading) return <div style={{ color: '#fff', padding: 40 }}>Loading...</div>;
  if (!admin)  return <Navigate to="/login" />;
  if (permission && !admin.permissions?.[permission]) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/"             element={<Protected permission="dashboard"><Dashboard /></Protected>} />
          <Route path="/customers"    element={<Protected permission="customers"><Customers /></Protected>} />
          <Route path="/customers/:id" element={<Protected permission="customers"><CustomerDetail /></Protected>} />
          <Route path="/captains"     element={<Protected permission="captains"><Captains /></Protected>} />
          <Route path="/captains/:id" element={<Protected permission="captains"><CaptainDetail /></Protected>} />
          <Route path="/rides"        element={<Protected permission="rides"><Rides /></Protected>} />
          <Route path="/services"     element={<Protected permission="services"><Services /></Protected>} />
          <Route path="/zones"        element={<Protected permission="services"><Zones /></Protected>} />
          <Route path="/payments"     element={<Protected permission="payments"><Payments /></Protected>} />
          <Route path="/payments/revenue" element={<Protected permission="payments"><RevenueReport /></Protected>} />
          <Route path="/payments/payouts" element={<Protected permission="payments"><Payouts /></Protected>} />
          <Route path="/support"      element={<Protected permission="support"><Tickets /></Protected>} />
          <Route path="/support/:id"  element={<Protected permission="support"><TicketDetail /></Protected>} />
          <Route path="/cms"          element={<Protected permission="cms"><CmsEditor /></Protected>} />
          <Route path="/settings"     element={<Protected permission="settings"><Settings /></Protected>} />
          <Route path="/settings/admins" element={<Protected permission="adminUsers"><AdminUsers /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}
