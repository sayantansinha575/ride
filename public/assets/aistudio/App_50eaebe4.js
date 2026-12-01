import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ChatbotWidget from './components/shared/ChatbotWidget';

// Public pages
import HomePage        from './pages/HomePage';
import ServicesPage    from './pages/ServicesPage';
import AboutPage       from './pages/AboutPage';
import ContactPage     from './pages/ContactPage';
import TermsPage       from './pages/TermsPage';
import PrivacyPage     from './pages/PrivacyPage';
import HelpPage        from './pages/HelpPage';

// Auth
import LoginPage       from './pages/auth/LoginPage';
import CaptainLoginPage from './pages/auth/CaptainLoginPage';

// Customer dashboard
import DashboardPage   from './pages/customer/DashboardPage';
import BookingPage     from './pages/customer/BookingPage';
import TrackingPage    from './pages/customer/TrackingPage';
import HistoryPage     from './pages/customer/HistoryPage';
import WalletPage      from './pages/customer/WalletPage';
import ProfilePage     from './pages/customer/ProfilePage';
import SupportPage     from './pages/customer/SupportPage';

// Captain pages
import CaptainLandingPage  from './pages/captain/CaptainLandingPage';
import CaptainRegisterPage from './pages/captain/CaptainRegisterPage';
import CaptainDashboard    from './pages/captain/CaptainDashboard';
import CaptainEarnings     from './pages/captain/CaptainEarnings';
import CaptainRides        from './pages/captain/CaptainRides';
import CaptainDocuments    from './pages/captain/CaptainDocuments';
import CaptainProfile      from './pages/captain/CaptainProfile';
import CaptainSupportPage  from './pages/captain/CaptainSupportPage';
import CaptainTermsPage    from './pages/captain/CaptainTermsPage';

const ProtectedUser = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="vegam-loading">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const ProtectedCaptain = ({ children }) => {
  const { captain, loading } = useAuth();
  if (loading) return <div className="vegam-loading">Loading...</div>;
  return captain ? children : <Navigate to="/captain/login" />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-center" />
        <ChatbotWidget />
        <Routes>
          {/* Public */}
          <Route path="/"          element={<HomePage />} />
          <Route path="/services"  element={<ServicesPage />} />
          <Route path="/about"     element={<AboutPage />} />
          <Route path="/contact"   element={<ContactPage />} />
          <Route path="/terms"     element={<TermsPage />} />
          <Route path="/privacy"   element={<PrivacyPage />} />
          <Route path="/help"      element={<HelpPage />} />
          <Route path="/login"     element={<LoginPage />} />

          {/* Customer dashboard */}
          <Route path="/dashboard" element={<ProtectedUser><DashboardPage /></ProtectedUser>} />
          <Route path="/book"      element={<ProtectedUser><BookingPage /></ProtectedUser>} />
          <Route path="/track/:id" element={<ProtectedUser><TrackingPage /></ProtectedUser>} />
          <Route path="/history"   element={<ProtectedUser><HistoryPage /></ProtectedUser>} />
          <Route path="/wallet"    element={<ProtectedUser><WalletPage /></ProtectedUser>} />
          <Route path="/profile"   element={<ProtectedUser><ProfilePage /></ProtectedUser>} />
          <Route path="/support"   element={<ProtectedUser><SupportPage /></ProtectedUser>} />

          {/* Captain */}
          <Route path="/captain"           element={<CaptainLandingPage />} />
          <Route path="/captain/register"  element={<CaptainRegisterPage />} />
          <Route path="/captain/terms"     element={<CaptainTermsPage />} />
          <Route path="/captain/login"     element={<CaptainLoginPage />} />
          <Route path="/captain/dashboard" element={<ProtectedCaptain><CaptainDashboard /></ProtectedCaptain>} />
          <Route path="/captain/rides"     element={<ProtectedCaptain><CaptainRides /></ProtectedCaptain>} />
          <Route path="/captain/earnings"  element={<ProtectedCaptain><CaptainEarnings /></ProtectedCaptain>} />
          <Route path="/captain/documents" element={<ProtectedCaptain><CaptainDocuments /></ProtectedCaptain>} />
          <Route path="/captain/profile"   element={<ProtectedCaptain><CaptainProfile /></ProtectedCaptain>} />
          <Route path="/captain/support"   element={<ProtectedCaptain><CaptainSupportPage /></ProtectedCaptain>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}