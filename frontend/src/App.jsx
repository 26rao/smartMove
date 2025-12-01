import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationContainer } from './utils/notifications';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardLayout from './components/Layout/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import LiveMapPage from './pages/LiveMapPage';
import AnalyticsPage from './pages/AnalyticsPage';
import RoutesPage from './pages/RoutesPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

function AppContent() {
  const { isConnected, totalVehicles, congestionScore } = useApp();

  return (
    <DashboardLayout
      isConnected={isConnected}
      vehicleCount={totalVehicles}
      congestionScore={congestionScore}
    >
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/map" element={<LiveMapPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/routes" element={<RoutesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </DashboardLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <Router>
            <AppContent />
            <NotificationContainer />
          </Router>
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;



