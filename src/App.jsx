import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Employees from './pages/Employees/Employees';
import GeoFence from './pages/GeoFence/GeoFence';
import Attendance from './pages/Attendance/Attendance';
import Reports from './pages/Reports/Reports';
import SecurityAlerts from './pages/Security/SecurityAlerts';
import SecurityConfig from './pages/Settings/SecurityConfig';
import DeviceBindings from './pages/DeviceBindings/DeviceBindings';
import Settings from './pages/Settings/Settings';
import OfficeTimings from './pages/Settings/OfficeTimings';
import LoadingScreen from './components/common/LoadingScreen';

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  const [appReady, setAppReady] = useState(false);

  return (
    <AuthProvider>
      {!appReady && <LoadingScreen onFinished={() => setAppReady(true)} />}
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Protected Routes inside MainLayout */}
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="geo-fence" element={<GeoFence />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="reports" element={<Reports />} />
            <Route path="security" element={<SecurityAlerts />} />
            <Route path="settings/security" element={<SecurityConfig />} />
            <Route path="device-bindings" element={<DeviceBindings />} />
            <Route path="settings" element={<Settings />} />
            <Route path="office-timings" element={<OfficeTimings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
