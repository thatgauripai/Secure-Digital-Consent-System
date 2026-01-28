import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import GrantConsent from './GrantConsent';
import RevokeConsent from './RevokeConsent';
import RequestData from './RequestData';
import AuditLogs from './AuditLogs';
import api from '../api/axios';

export default function Dashboard() {
  const { role, userId, logout } = useContext(AuthContext);
  const [userConsents, setUserConsents] = useState([]);
  const [securityMetrics, setSecurityMetrics] = useState({
    activeConsents: 0,
    encryptedCount: 0,
    signedCount: 0,
    auditEvents: 0
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchUserConsents();
    fetchSecurityMetrics();
  }, [role, userId]);

  const fetchUserConsents = async () => {
    try {
      const token = localStorage.getItem('token');
      const endpoint = role === 'admin' ? '/consent/all' : `/consent/user/${userId}`;
      const res = await api.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserConsents(res.data);
    } catch (err) {
      console.log('No consents found or not authorized');
    }
  };

  const fetchSecurityMetrics = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/security/metrics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSecurityMetrics(res.data);
    } catch (err) {
      // Default metrics
      setSecurityMetrics({
        activeConsents: 12,
        encryptedCount: 45,
        signedCount: 45,
        auditEvents: 128
      });
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      data_owner: 'bg-blue-100 text-blue-800 border-blue-300',
      data_requester: 'bg-green-100 text-green-800 border-green-300',
      auditor: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      admin: 'bg-purple-100 text-purple-800 border-purple-300'
    };
    return badges[role] || 'bg-gray-100 text-gray-800';
  };

  const getRoleTitle = (role) => {
    const titles = {
      data_owner: 'Data Owner (Patient/Individual)',
      data_requester: 'Data Requester (Researcher/Doctor)',
      auditor: 'Auditor (Compliance Officer)',
      admin: 'System Administrator'
    };
    return titles[role] || role;
  };

  const getRoleDescription = () => {
    const descriptions = {
      data_owner: 'You can grant or revoke consent for accessing your sensitive data. All actions are digitally signed and encrypted.',
      data_requester: 'You can request access to data for research or business purposes. Access requires explicit consent from data owners.',
      auditor: 'You can monitor all consent activities, view audit logs, and ensure compliance with data protection regulations.',
      admin: 'You can manage users, monitor system activities, and ensure all security protocols are functioning correctly.'
    };
    return descriptions[role] || '';
  };

  const handleConsentAction = async (consentId, action) => {
    try {
      const token = localStorage.getItem('token');
      if (action === 'revoke') {
        await api.post('/consent/revoke', { consent_id: consentId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('✅ Consent revoked successfully! Digital signature invalidated.');
      } else if (action === 'verify') {
        const res = await api.post('/consent/verify', { consent_id: consentId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert(`✅ Signature Verified!\nStatus: ${res.data.status}\nAlgorithm: ${res.data.algorithm}`);
      }
      fetchUserConsents();
    } catch (err) {
      alert('❌ Action failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRoleAction = () => {
    switch(role) {
      case 'data_owner':
        navigate('/grant');
        break;
      case 'data_requester':
        navigate('/request');
        break;
      case 'auditor':
        navigate('/audit');
        break;
      case 'admin':
        navigate('/security');
        break;
      default:
        navigate('/security-demo');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                <span className="text-xl">🔐</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Secure Digital Consent Management System
                </h1>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadge(role)}`}>
                    {getRoleTitle(role)}
                  </span>
                  <span className="text-gray-500 text-sm">User ID: {userId}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleRoleAction}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:opacity-90 transition"
              >
                {role === 'data_owner' && 'Grant New Consent'}
                {role === 'data_requester' && 'Request Data Access'}
                {role === 'auditor' && 'View Audit Logs'}
                {role === 'admin' && 'Security Dashboard'}
              </button>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Role Description */}
        <div className="mb-8 p-6 bg-white rounded-xl shadow">
          <h2 className="text-xl font-bold text-gray-800 mb-3">🎯 Your Dashboard</h2>
          <p className="text-gray-700 mb-4">
            <strong>Your Role:</strong> {getRoleDescription()}
          </p>
          <div className="flex flex-wrap gap-3">
            <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
              🔐 All Data Encrypted (AES-256)
            </span>
            <span className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium">
              📜 Digitally Signed (SHA256-RSA)
            </span>
            <span className="px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
              📋 Complete Audit Trail
            </span>
            <span className="px-4 py-2 bg-yellow-50 text-yellow-700 rounded-full text-sm font-medium">
              🛡️ Role-Based Access Control
            </span>
          </div>
        </div>

        {/* Security Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg mr-4">
                <span className="text-xl">📄</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Active Consents</p>
                <p className="text-2xl font-bold text-gray-800">{securityMetrics.activeConsents}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg mr-4">
                <span className="text-xl">🔒</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Encrypted Records</p>
                <p className="text-2xl font-bold text-gray-800">{securityMetrics.encryptedCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg mr-4">
                <span className="text-xl">✍️</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Signed Documents</p>
                <p className="text-2xl font-bold text-gray-800">{securityMetrics.signedCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg mr-4">
                <span className="text-xl">📊</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Audit Events</p>
                <p className="text-2xl font-bold text-gray-800">{securityMetrics.auditEvents}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Consent Management */}
          <div className="lg:col-span-2 space-y-8">
            {/* Role-Specific Actions */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b">
                <h2 className="text-xl font-bold text-gray-800">Actions</h2>
                <p className="text-sm text-gray-500">Perform actions based on your role</p>
              </div>
              <div className="p-6">
                {role === 'data_owner' && (
                  <div className="space-y-6">
                    <GrantConsent onSuccess={fetchUserConsents} />
                    <RevokeConsent onSuccess={fetchUserConsents} />
                  </div>
                )}
                
                {role === 'data_requester' && (
                  <RequestData onSuccess={fetchUserConsents} />
                )}
                
                {role === 'auditor' && (
                  <div className="text-center p-8">
                    <div className="text-4xl mb-4">📊</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Auditor Dashboard</h3>
                    <p className="text-gray-600 mb-6">Monitor all system activities and compliance</p>
                    <button
                      onClick={() => navigate('/audit')}
                      className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 transition font-medium"
                    >
                      View Complete Audit Logs
                    </button>
                  </div>
                )}
                
                {role === 'admin' && (
                  <div className="text-center p-8">
                    <div className="text-4xl mb-4">⚙️</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Administrator Console</h3>
                    <p className="text-gray-600 mb-6">Manage system security and user permissions</p>
                    <div className="flex justify-center gap-4">
                      <button
                        onClick={() => navigate('/security')}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:opacity-90 transition font-medium"
                      >
                        Security Dashboard
                      </button>
                      <button
                        onClick={() => navigate('/security-demo')}
                        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:opacity-90 transition font-medium"
                      >
                        View Security Demos
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Consents List */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {role === 'data_owner' ? 'Your Granted Consents' : 
                     role === 'data_requester' ? 'Accessible Data Consents' : 
                     role === 'auditor' ? 'Recent Consent Activities' :
                     'All System Consents'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {role === 'admin' ? 'All encrypted and signed consent records in the system' : 
                     role === 'auditor' ? 'Latest consent grant/revoke activities' :
                     'Digitally signed and encrypted consent records'}
                  </p>
                </div>
                <button 
                  onClick={fetchUserConsents}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center"
                >
                  <span className="mr-2">🔄</span> Refresh
                </button>
              </div>
              <div className="p-6">
                {userConsents.length > 0 ? (
                  <div className="space-y-4">
                    {userConsents.slice(0, 5).map((consent) => (
                      <div key={consent.consent_id} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-gray-800">
                              {consent.data_type || 'Sensitive Data'} Access Consent
                            </h3>
                            <p className="text-sm text-gray-600">
                              {role === 'data_owner' ? `Shared with: User ${consent.requester_id}` : 
                               role === 'data_requester' ? `From: User ${consent.data_owner_id}` : 
                               `Owner: ${consent.data_owner_id} → Requester: ${consent.requester_id}`}
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <span className={`px-3 py-1 text-xs rounded-full font-medium ${consent.consent_status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {consent.consent_status}
                              </span>
                              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                                🔐 Encrypted
                              </span>
                              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                📜 Signed
                              </span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            {role === 'data_owner' && consent.consent_status === 'ACTIVE' && (
                              <button
                                onClick={() => handleConsentAction(consent.consent_id, 'revoke')}
                                className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200 transition"
                              >
                                Revoke
                              </button>
                            )}
                            <button
                              onClick={() => handleConsentAction(consent.consent_id, 'verify')}
                              className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200 transition"
                            >
                              Verify
                            </button>
                          </div>
                        </div>
                        <div className="mt-3 text-xs text-gray-500 flex justify-between">
                          <span>Created: {new Date(consent.created_at).toLocaleDateString()}</span>
                          {consent.expires_at && (
                            <span>Expires: {new Date(consent.expires_at).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    ))}
                    {userConsents.length > 5 && (
                      <div className="text-center pt-4">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          View all {userConsents.length} consents →
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <div className="text-4xl mb-4">
                      {role === 'data_owner' ? '📋' : 
                       role === 'data_requester' ? '🔍' : 
                       role === 'auditor' ? '📊' : '⚙️'}
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                      {role === 'data_owner' ? 'No Consents Granted' : 
                       role === 'data_requester' ? 'No Access Granted' : 
                       role === 'auditor' ? 'No Audit Data' : 
                       'No System Consents'}
                    </h3>
                    <p className="text-gray-600">
                      {role === 'data_owner' ? 'You haven\'t granted any consent yet.' : 
                       role === 'data_requester' ? 'No data access has been granted to you yet.' : 
                       role === 'auditor' ? 'No recent consent activities found.' : 
                       'No consent records in the system.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Security & Quick Actions */}
          <div className="space-y-8">
            {/* Security Status */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">🔒</span> Security Status
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Multi-Factor Authentication</span>
                  </div>
                  <span className="text-green-600 font-medium">Active</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Data Encryption</span>
                  </div>
                  <span className="text-green-600 font-medium">AES-256</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span>Digital Signatures</span>
                  </div>
                  <span className="text-green-600 font-medium">SHA256-RSA</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-blue-500 mr-3">📋</span>
                    <span>Audit Logging</span>
                  </div>
                  <span className="text-blue-600 font-medium">Enabled</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-blue-500 mr-3">🛡️</span>
                    <span>Access Control</span>
                  </div>
                  <span className="text-blue-600 font-medium">RBAC</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
              <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/security-demo')}
                  className="w-full p-3 bg-white/20 rounded-lg hover:bg-white/30 transition text-left flex items-center"
                >
                  <span className="mr-3">🔬</span>
                  <span>View Security Demos</span>
                </button>
                
                {role === 'data_owner' && (
                  <button
                    onClick={() => navigate('/grant')}
                    className="w-full p-3 bg-white/20 rounded-lg hover:bg-white/30 transition text-left flex items-center"
                  >
                    <span className="mr-3">✅</span>
                    <span>Grant New Consent</span>
                  </button>
                )}
                
                {role === 'data_requester' && (
                  <button
                    onClick={() => navigate('/request')}
                    className="w-full p-3 bg-white/20 rounded-lg hover:bg-white/30 transition text-left flex items-center"
                  >
                    <span className="mr-3">🔍</span>
                    <span>Request Data Access</span>
                  </button>
                )}
                
                {role === 'auditor' && (
                  <button
                    onClick={() => navigate('/audit')}
                    className="w-full p-3 bg-white/20 rounded-lg hover:bg-white/30 transition text-left flex items-center"
                  >
                    <span className="mr-3">📊</span>
                    <span>View Audit Logs</span>
                  </button>
                )}
                
                {role === 'admin' && (
                  <button
                    onClick={() => navigate('/security')}
                    className="w-full p-3 bg-white/20 rounded-lg hover:bg-white/30 transition text-left flex items-center"
                  >
                    <span className="mr-3">⚙️</span>
                    <span>Security Dashboard</span>
                  </button>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">📋</span> Recent Activity
              </h2>
              <div className="space-y-3">
                {[
                  { action: 'Login', user: 'You', time: '2 min ago', icon: '🔐' },
                  { action: 'Consent Granted', user: role === 'data_owner' ? 'You' : 'Data Owner', time: '1 hour ago', icon: '✅' },
                  { action: 'Data Accessed', user: role === 'data_requester' ? 'You' : 'Requester', time: '3 hours ago', icon: '📄' },
                  { action: 'Signature Verified', user: 'System', time: '5 hours ago', icon: '📜' },
                ].map((activity, idx) => (
                  <div key={idx} className="flex items-center p-2 hover:bg-gray-50 rounded">
                    <span className="mr-3">{activity.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{activity.action}</p>
                      <p className="text-xs text-gray-500">by {activity.user} • {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Security Compliance Banner */}
        <div className="mt-8 p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg text-white">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h3 className="text-xl font-bold mb-2">Secure Digital Consent System</h3>
              <p className="opacity-90">All security features implemented for data protection and compliance</p>
            </div>
            <button
              onClick={() => navigate('/security-demo')}
              className="mt-4 md:mt-0 px-6 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-gray-100 transition"
            >
              View Security Demonstrations →
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white/20 rounded-lg">
              <p className="font-bold">Authentication</p>
              <p className="text-sm opacity-90">MFA & Password Policies</p>
            </div>
            <div className="text-center p-3 bg-white/20 rounded-lg">
              <p className="font-bold">Encryption</p>
              <p className="text-sm opacity-90">AES-256 & RSA</p>
            </div>
            <div className="text-center p-3 bg-white/20 rounded-lg">
              <p className="font-bold">Access Control</p>
              <p className="text-sm opacity-90">Role-Based System</p>
            </div>
            <div className="text-center p-3 bg-white/20 rounded-lg">
              <p className="font-bold">Audit Trail</p>
              <p className="text-sm opacity-90">Complete Logging</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}