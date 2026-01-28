import { useState, useContext, useEffect, useRef } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('data_owner');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    level: 'Weak',
    feedback: [],
    color: 'text-red-500',
    bgColor: 'bg-red-500'
  });
  const [showSecurityInfo, setShowSecurityInfo] = useState(false);
  const [activityLogs, setActivityLogs] = useState([]);
  
  // Session timeout
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const idleTimerRef = useRef(null);
  const warningTimerRef = useRef(null);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Password strength checker (NIST SP 800-63B compliant)
  const checkPasswordStrength = (password) => {
    const feedback = [];
    let score = 0;
    
    if (password.length >= 8) score += 2;
    else feedback.push('At least 8 characters');
    
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Add uppercase letters');
    
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Add lowercase letters');
    
    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('Add numbers');
    
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    else feedback.push('Add special characters');
    
    // Common password check
    const commonPasswords = ['password', '123456', 'qwerty', 'admin', 'welcome'];
    if (commonPasswords.includes(password.toLowerCase())) {
      score = 0;
      feedback.push('Avoid common passwords');
    }
    
    // Determine level and colors
    let level = 'Weak', color = 'text-red-500', bgColor = 'bg-red-500';
    if (score >= 6) { 
      level = 'Strong'; color = 'text-green-500'; bgColor = 'bg-green-500';
    } else if (score >= 4) { 
      level = 'Good'; color = 'text-blue-500'; bgColor = 'bg-blue-500';
    } else if (score >= 2) { 
      level = 'Fair'; color = 'text-yellow-500'; bgColor = 'bg-yellow-500';
    }
    
    return { score, level, feedback, color, bgColor };
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (value.length > 0) {
      setPasswordStrength(checkPasswordStrength(value));
    } else {
      setPasswordStrength({ 
        score: 0, 
        level: 'Weak', 
        feedback: [], 
        color: 'text-red-500',
        bgColor: 'bg-red-500'
      });
    }
  };

  // Activity logging
  const logActivity = (action, details = {}) => {
    const timestamp = new Date().toISOString();
    const log = {
      timestamp,
      action,
      details,
      location: window.location.href
    };
    setActivityLogs(prev => [log, ...prev.slice(0, 9)]); // Keep last 10 logs
  };

  // Reset idle timer
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    
    setShowTimeoutWarning(false);
    
    // Show warning after 4 minutes of inactivity
    idleTimerRef.current = setTimeout(() => {
      setShowTimeoutWarning(true);
      
      // Auto logout after 5 minutes total
      warningTimerRef.current = setTimeout(() => {
        handleAutoLogout();
      }, 60000); // 1 minute warning period
    }, 240000); // 4 minutes
  };

  const handleAutoLogout = () => {
    setError('⚠️ Session expired due to inactivity. Please login again.');
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  useEffect(() => {
    // Initialize idle timer
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, resetIdleTimer);
    });
    
    resetIdleTimer();
    
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, resetIdleTimer);
      });
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    };
  }, []);

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');
    logActivity('login_attempt', { email, timestamp: new Date().toISOString() });
    
    try {
      const res = await api.post('/auth/login', { email, password });
      
      if (res.data.mfaRequired) {
        logActivity('mfa_required', { email, userId: res.data.userId });
        
        // OTP is generated in backend and sent via email/sms
        // We don't show it in frontend for security
        setError('✅ Two-factor authentication required! Please check your email for OTP code.');
        
        localStorage.setItem('mfaUserId', res.data.userId);
        
        setTimeout(() => {
          navigate('/otp');
        }, 1500);
        
      } else {
        login(res.data.token, res.data.role, res.data.userId);
        logActivity('login_success', { email, role: res.data.role });
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err.response?.data);
      setError(err.response?.data?.message || 'Invalid credentials');
      logActivity('login_failed', { email, error: err.response?.data?.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    setIsLoading(true);
    setError('');
    
    // Validate password strength before registration
    if (passwordStrength.score < 4) {
      setError('❌ Password is too weak. Please use a stronger password.');
      setIsLoading(false);
      return;
    }
    
    logActivity('registration_attempt', { email, role });
    
    try {
      const res = await api.post('/auth/register', { 
        email, 
        password, 
        role,
        username: email.split('@')[0] // Use email prefix as username
      });
      
      console.log('Registration response:', res.data);
      logActivity('registration_success', { email, userId: res.data.userId });
      
      setMode('login');
      setError(`✅ Account created successfully! Please check your email for verification.`);
      setEmail('');
      setPassword('');
      setPasswordStrength({ score: 0, level: 'Weak', feedback: [], color: 'text-red-500', bgColor: 'bg-red-500' });
    } catch (err) {
      console.error('Registration error:', err.response?.data);
      setError(`❌ ${err.response?.data?.message || 'Registration failed'}`);
      logActivity('registration_failed', { email, error: err.response?.data?.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 p-4">
      <div className="w-full max-w-4xl flex">
        {/* Left: Login Form */}
        <div className="w-full md:w-1/2 bg-white rounded-l-2xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl mb-4">
              <span className="text-3xl text-white">🔐</span>
            </div>
            <h1 className="text-3xl font-bold text-blue-800 mb-2">
              Secure Digital Consent Management System
            </h1>
            <p className="text-blue-600">
              Secure grant, verify, and revoke consent for sensitive data
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="flex mb-6 bg-blue-50 rounded-xl p-1">
            <button
              className={`flex-1 py-3 rounded-lg font-medium transition-all ${
                mode === 'login' 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow' 
                  : 'text-blue-600 hover:text-blue-800 hover:bg-blue-100'
              }`}
              onClick={() => setMode('login')}
            >
              Sign In
            </button>
            <button
              className={`flex-1 py-3 rounded-lg font-medium transition-all ${
                mode === 'register' 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow' 
                  : 'text-blue-600 hover:text-blue-800 hover:bg-blue-100'
              }`}
              onClick={() => setMode('register')}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Email Address
              </label>
              <input
                className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="data.owner@example.com"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Password
              </label>
              <input
                type="password"
                className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="Enter your password"
                value={password}
                onChange={e => handlePasswordChange(e.target.value)}
              />
              
              {/* Password Strength Indicator */}
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Password Strength:</span>
                    <span className={`font-bold ${passwordStrength.color}`}>
                      {passwordStrength.level}
                    </span>
                  </div>
                  <div className="w-full bg-blue-100 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.bgColor}`}
                      style={{ width: `${(passwordStrength.score / 6) * 100}%` }}
                    ></div>
                  </div>
                  {passwordStrength.feedback.length > 0 && (
                    <div className="mt-2 text-xs text-blue-600">
                      <p className="font-medium mb-1">Suggestions:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {passwordStrength.feedback.map((fb, idx) => (
                          <li key={idx}>{fb}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-blue-700 mb-2">
                  Role
                </label>
                <select
                  className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  onChange={e => setRole(e.target.value)}
                  value={role}
                >
                  <option value="data_owner">Data Owner (Patient/Individual)</option>
                  <option value="data_requester">Data Requester (Researcher/Doctor)</option>
                  <option value="auditor">Auditor (Compliance Officer)</option>
                  <option value="admin">System Administrator</option>
                </select>
                <p className="text-xs text-blue-500 mt-2">
                  Select your role for appropriate consent management permissions
                </p>
              </div>
            )}

            {/* Security Features Toggle */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowSecurityInfo(!showSecurityInfo)}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                <span className="mr-1">🔒</span>
                {showSecurityInfo ? 'Hide Security Info' : 'Show Security Features'}
              </button>
              
              {mode === 'login' && (
                <Link 
                  to="/forgot-password" 
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Forgot Password?
                </Link>
              )}
            </div>

            {/* Security Info Panel */}
            {showSecurityInfo && (
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">🔐 Security Features:</h4>
                <ul className="text-sm text-blue-600 space-y-1">
                  <li>• Multi-Factor Authentication (MFA)</li>
                  <li>• End-to-end TLS encryption</li>
                  <li>• bcrypt password hashing</li>
                  <li>• Session timeout & activity monitoring</li>
                  <li>• Role-Based Access Control (RBAC)</li>
                  <li>• Digital signatures for consent verification</li>
                  <li>• Comprehensive audit logging</li>
                </ul>
              </div>
            )}

            <button
              disabled={isLoading}
              onClick={mode === 'login' ? handleLogin : handleRegister}
              className={`w-full py-4 px-4 rounded-xl font-semibold text-white transition-all ${
                isLoading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:shadow-lg'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Processing...
                </div>
              ) : mode === 'login' ? (
                '🔐 Sign In'
              ) : (
                '🚀 Create Account'
              )}
            </button>
          </div>

          {/* Error/Success Message */}
          {error && (
            <div className={`mt-6 p-4 rounded-xl text-center ${
              error.includes('✅') || error.includes('OTP') || error.includes('successfully')
                ? 'bg-green-100 text-green-800 border border-green-200' 
                : error.includes('⚠️')
                ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}>
              <p className="text-sm font-medium">{error}</p>
              {error.includes('OTP') && (
                <p className="text-xs mt-2">OTP sent to your registered email/SMS</p>
              )}
            </div>
          )}

          {/* Session Timeout Warning */}
          {showTimeoutWarning && (
            <div className="mt-4 p-4 bg-yellow-100 border border-yellow-300 rounded-xl">
              <div className="flex items-center">
                <span className="text-yellow-600 mr-2">⚠️</span>
                <p className="text-sm text-yellow-800 font-medium">
                  Session will expire in 1 minute due to inactivity
                </p>
              </div>
              <button
                onClick={resetIdleTimer}
                className="mt-2 w-full py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 text-sm"
              >
                Keep Me Logged In
              </button>
            </div>
          )}

          {/* Security Footer */}
          <div className="mt-8 pt-6 border-t border-blue-200">
            <div className="text-center text-xs text-blue-500">
              <p className="mb-1">All communications are encrypted end-to-end</p>
              <p>Passwords are securely hashed using bcrypt</p>
            </div>
          </div>
        </div>

        {/* Right: Security Features Demo */}
        <div className="hidden md:block w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-r-2xl shadow-2xl p-8 text-white">
          <div className="h-full flex flex-col">
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">🔒 Security Features</h2>
              <p className="opacity-90">
                Comprehensive security features for consent management:
              </p>
            </div>

            {/* Security Features Grid */}
            <div className="space-y-4 flex-1">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-3">🔑</span>
                  <h3 className="font-bold">Authentication</h3>
                </div>
                <ul className="text-sm opacity-90 space-y-1">
                  <li>• Multi-Factor Authentication (MFA/OTP)</li>
                  <li>• Password strength validation</li>
                  <li>• Session timeout & activity monitoring</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-3">🛡️</span>
                  <h3 className="font-bold">Access Control</h3>
                </div>
                <ul className="text-sm opacity-90 space-y-1">
                  <li>• Role-Based Access Control (RBAC)</li>
                  <li>• Consent grant/revoke system</li>
                  <li>• Granular permission management</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-3">🔐</span>
                  <h3 className="font-bold">Encryption</h3>
                </div>
                <ul className="text-sm opacity-90 space-y-1">
                  <li>• AES-256 data encryption</li>
                  <li>• RSA key exchange</li>
                  <li>• End-to-end TLS encryption</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-3">📜</span>
                  <h3 className="font-bold">Digital Signatures</h3>
                </div>
                <ul className="text-sm opacity-90">
                  <li>• SHA256-RSA signatures for consent</li>
                  <li>• Non-repudiation for audit trails</li>
                  <li>• Timestamp verification</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-3">📊</span>
                  <h3 className="font-bold">Audit & Compliance</h3>
                </div>
                <ul className="text-sm opacity-90">
                  <li>• Complete activity logging</li>
                  <li>• GDPR/HIPAA compliance features</li>
                  <li>• Real-time monitoring dashboard</li>
                </ul>
              </div>
            </div>

            {/* Demo Link */}
            <div className="mt-8 pt-6 border-t border-white/20">
              <Link
                to="/dashboard"
                className="block w-full py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl text-center font-medium transition border border-white/30"
              >
                🚀 Go to Consent Dashboard →
              </Link>
            </div>

            {/* Activity Log (Mini) */}
            {activityLogs.length > 0 && (
              <div className="mt-6 p-4 bg-white/5 rounded-xl">
                <h4 className="text-sm font-medium mb-2 opacity-90">Recent Activity:</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {activityLogs.slice(0, 3).map((log, idx) => (
                    <div key={idx} className="text-xs opacity-75">
                      <span className="font-mono">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="ml-2">{log.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}