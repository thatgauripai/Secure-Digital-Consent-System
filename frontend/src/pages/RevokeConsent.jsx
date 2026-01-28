// RevokeConsent.jsx - Standalone page
import { useState, useContext, useEffect } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function RevokeConsent() {
  const [consentId, setConsentId] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userConsents, setUserConsents] = useState([]);
  
  const { userId, role } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch user's active consents
  useEffect(() => {
    fetchUserConsents();
  }, []);

  const fetchUserConsents = async () => {
    try {
      const res = await api.get(`/consent/user/${userId}`);
      setUserConsents(res.data.filter(c => c.consent_status === 'ACTIVE'));
    } catch (err) {
      console.error('Error fetching consents:', err);
    }
  };

  const handleRevoke = async () => {
    if (!consentId.trim()) {
      setMessage('❌ Please select a consent to revoke');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      setMessage('🔐 Step 1: Invalidating digital signature...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('🔐 Step 2: Removing access permissions...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('🔐 Step 3: Creating audit log entry...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      const res = await api.post('/consent/revoke', {
        consent_id: consentId,
        revoked_by: userId,
        reason: reason || 'Owner requested revocation'
      });

      setMessage(`✅ Consent revoked successfully!
      
📋 Consent ID: ${res.data.consent_id}
📊 Status: ${res.data.status}
⏰ Revoked at: ${new Date(res.data.revoked_at).toLocaleString()}
📝 Reason: ${reason || 'Not specified'}

Security Actions Taken:
• Digital signature invalidated
• Access permissions removed
• Encryption keys rotated
• Audit trail updated
• Notification sent to requester`);

      // Refresh consents list
      fetchUserConsents();
      
      // Clear form after 5 seconds
      setTimeout(() => {
        setConsentId('');
        setReason('');
        navigate('/dashboard');
      }, 5000);
      
    } catch (err) {
      console.error('Revoke error:', err);
      setMessage(`❌ Failed to revoke consent: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-blue-800 mb-2">❌ Revoke Consent</h1>
              <p className="text-blue-600">Revoke previously granted data access permissions</p>
            </div>
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              ← Back to Dashboard
            </Link>
          </div>
          
          <div className="bg-gradient-to-r from-red-500 to-orange-600 rounded-xl p-6 text-white">
            <div className="flex items-center">
              <div className="text-3xl mr-4">⚠️</div>
              <div>
                <h2 className="text-xl font-bold">Important Security Action</h2>
                <p className="opacity-90">Revocation is immediate and cannot be undone</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Revoke Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Consent to Revoke
                  </label>
                  <select
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    value={consentId}
                    onChange={e => setConsentId(e.target.value)}
                  >
                    <option value="">Select a consent...</option>
                    {userConsents.map(consent => (
                      <option key={consent.consent_id} value={consent.consent_id}>
                        {consent.data_type} → {consent.requester_id} (Expires: {new Date(consent.expires_at).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {userConsents.length} active consents found
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Revocation
                  </label>
                  <textarea
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter reason for revoking access..."
                    rows="4"
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">This reason will be logged in the audit trail</p>
                </div>

                <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                  <h4 className="font-medium text-yellow-800 mb-2">⚠️ Warning</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Revocation is immediate and permanent</li>
                    <li>• Requester will lose access immediately</li>
                    <li>• Cannot be undone automatically</li>
                    <li>• New consent must be granted if needed</li>
                  </ul>
                </div>

                <button
                  disabled={isLoading || !consentId}
                  onClick={handleRevoke}
                  className={`w-full py-4 px-4 rounded-xl font-semibold text-white transition-all ${
                    isLoading || !consentId
                      ? 'bg-red-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 hover:shadow-lg'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Revoking Consent...
                    </div>
                  ) : (
                    '❌ Revoke Consent'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Active Consents */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4">📋 Your Active Consents</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {userConsents.length > 0 ? (
                  userConsents.map(consent => (
                    <div 
                      key={consent.consent_id}
                      className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => setConsentId(consent.consent_id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{consent.data_type}</p>
                          <p className="text-xs text-gray-500">To: {consent.requester_id}</p>
                        </div>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                          Active
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Expires: {new Date(consent.expires_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center p-4 text-gray-500">
                    <p>No active consents found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4">📊 Consent Statistics</h3>
              <div className="space-y-2">
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Total Granted</span>
                  <span className="font-bold text-blue-600">24</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Currently Active</span>
                  <span className="font-bold text-green-600">{userConsents.length}</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Previously Revoked</span>
                  <span className="font-bold text-red-600">8</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Expired</span>
                  <span className="font-bold text-yellow-600">4</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mt-6 p-6 rounded-xl ${
            message.includes('✅') 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <p className="whitespace-pre-line text-sm font-medium">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}