// App.jsx - FIXED VERSION
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './pages/ProtectedRoute';

// Import all your components
import Login from './pages/Login';
import OTP from './pages/OTP';
import Dashboard from './pages/Dashboard';
import GrantConsent from './pages/GrantConsent';
import RevokeConsent from './pages/RevokeConsent';
import RequestData from './pages/RequestData';
import AuditLogs from './pages/AuditLogs';
import SecurityDashboard from './pages/SecurityDashboard';
import SecurityFeatures from './pages/SecurityFeatures';
import Register from './pages/Register';
import RealEncryptionDemo from './pages/RealEncryptionDemo';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/otp" element={<OTP />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/grant" element={
            <ProtectedRoute>
              <GrantConsent />
            </ProtectedRoute>
          } />
          
          <Route path="/revoke" element={
            <ProtectedRoute>
              <RevokeConsent />
            </ProtectedRoute>
          } />
          
          <Route path="/request" element={
            <ProtectedRoute>
              <RequestData />
            </ProtectedRoute>
          } />
          
          <Route path="/audit" element={
            <ProtectedRoute>
              <AuditLogs />
            </ProtectedRoute>
          } />
          
          {/* FIXED: Use different paths for SecurityDashboard and SecurityFeatures */}
          <Route path="/security-demo" element={
            <ProtectedRoute>
              <SecurityDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/security-features" element={
            <ProtectedRoute>
              <SecurityFeatures />
            </ProtectedRoute>
          } />
          
          <Route path="/encryption" element={
            <ProtectedRoute>
              <RealEncryptionDemo />
            </ProtectedRoute>
          } />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;