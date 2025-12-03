import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { CityProvider, useCity } from './context/CityContext';
import { NotificationContainer } from './utils/notifications.jsx';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardLayout from './components/Layout/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import LiveMapPage from './pages/LiveMapPage';
import AnalyticsPage from './pages/AnalyticsPage';
import RoutesPage from './pages/RoutesPage';
import SettingsPage from './pages/SettingsPage';
import CitySelectionPage from './pages/CitySelectionPage';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { selectedCity, isLoading } = useCity();

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading SmartMove...</p>
      </div>
    );
  }

  if (!selectedCity) {
    return <Navigate to="/select-city" replace />;
  }

  return children;
}

function AppContent() {
  const { isConnected, totalVehicles, congestionScore } = useApp();

  return (
    <Routes>
      {/* City Selection Route */}
      <Route path="/select-city" element={<CitySelectionPage />} />

      {/* Protected Dashboard Routes */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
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
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <CityProvider>
          <AppProvider>
            <Router>
              <AppContent />
              <NotificationContainer />
            </Router>
          </AppProvider>
        </CityProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
