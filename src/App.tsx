import { useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { TimeProvider } from './context/TimeContext';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Form from './pages/Form';
import Dashboard from './pages/Dashboard';
import Tracker from './pages/Tracker';
import Transactions from './pages/Transactions';
import Documents from './pages/Documents';
import Calculator from './pages/Calculator';
import Help from './pages/Help';
import Profile from './pages/Profile';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';
import Maintenance from './pages/Maintenance';
import MethodSelection from './pages/withdrawal/MethodSelection';
import ProcessingScreen from './pages/withdrawal/ProcessingScreen';
import WithdrawalStatus from './pages/withdrawal/StatusPage';
import UpgradeOptions from './pages/upgrade/UpgradeOptions';
import PaymentPage from './pages/upgrade/PaymentPage';
import PendingApproval from './pages/upgrade/PendingApproval';
import SuccessPage from './pages/upgrade/SuccessPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ChatWidget from './components/ChatWidget';
import BottomNav from './components/BottomNav';
import PushNotificationPrompt from './components/PushNotificationPrompt';

function DarkModeSync() {
  useEffect(() => {
    const apply = (dark: boolean) => {
      document.documentElement.classList.toggle('dark', dark);
      localStorage.setItem('colorMode', dark ? 'dark' : 'light');
    };
    // Apply stored preference or follow system
    const stored = localStorage.getItem('colorMode');
    if (stored) {
      apply(stored === 'dark');
    } else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const handler = (e: MediaQueryListEvent) => {
        if (!localStorage.getItem('colorMode')) apply(e.matches);
      };
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, []);
  return null;
}

function App() {
  return (
    <TimeProvider>
      <NotificationProvider>
        <AuthProvider>
          <Router>
            <DarkModeSync />
            <div className="min-h-screen page-bg transition-colors duration-300">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/form" element={<Form />} />
                <Route path="/calculator" element={<Calculator />} />
                <Route path="/help" element={<Help />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/maintenance" element={<Maintenance />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tracker" element={<Tracker />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/withdrawal" element={<MethodSelection />} />
                <Route path="/withdrawal/status" element={<WithdrawalStatus />} />
                <Route path="/withdrawal/:method" element={<ProcessingScreen />} />
                <Route path="/upgrade" element={<UpgradeOptions />} />
                <Route path="/upgrade/payment/:tier" element={<PaymentPage />} />
                <Route path="/upgrade/pending" element={<PendingApproval />} />
                <Route path="/upgrade/success" element={<SuccessPage />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ChatWidget />
              <BottomNav />
              <PushNotificationPrompt />
            </div>
          </Router>
        </AuthProvider>
      </NotificationProvider>
    </TimeProvider>
  );
}
export default App;
