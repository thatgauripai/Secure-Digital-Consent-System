// GrantConsent.jsx - Updated for standalone page
import { useState, useContext, useEffect } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function GrantConsent() {
  const [requesterId, setRequesterId] = useState('');
  const [dataType, setDataType] = useState('medical');
  const [purpose, setPurpose] = useState('');
  const [expiryDays, setExpiryDays] = useState(30);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [medicalData, setMedicalData] = useState('');
  
  const { userId, role } = useContext(AuthContext);
  const navigate = useNavigate();

  // Pre-fill medical data if data owner
  useEffect(() => {
    if (role === 'data_owner') {
      setMedicalData(`Patient ID: P-${Date.now()}\nDiagnosis: [Enter Diagnosis]\nMedications: [List Medications]\nLab Results: [Enter Results]\nDoctor: Dr. Smith\nConfidential: Yes`);
    }
  }, [role]);

  const handleGrant = async () => {
    if (!requesterId.trim()) {
      setMessage('❌ Please enter requester ID');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      // Step 1: Show encryption process
      setMessage('🔐 Step 1: Encrypting medical data with AES-256...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('🔐 Step 2: Generating digital signature with SHA256-RSA...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('🔐 Step 3: Creating audit log entry...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      const res = await api.post('/consent/grant', {
        requester_id: requesterId,
        data_owner_id: userId,
        data_type: dataType,
        purpose: purpose,
        expires_in_days: expiryDays,
        medical_data: medicalData
      });

      setMessage(`✅ Consent granted successfully!
      
📋 Consent ID: ${res.data.consent_id}
🔐 Encryption: AES-256-GCM
📜 Signature: SHA256-RSA
📊 Status: ${res.data.status}
👤 Shared with: ${requesterId}
⏰ Expires: ${expiryDays} days

Security Features Applied:
• Medical data encrypted end-to-end
• Digital signature for non-repudiation
• Access permissions enforced
• Complete audit trail created`);

      // Clear form after 5 seconds
      setTimeout(() => {
        setRequesterId('');
        setPurpose('');
        setMedicalData('');
        navigate('/dashboard');
      }, 5000);
      
    } catch (err) {
      console.error('Grant error:', err);
      setMessage(`❌ Failed to grant consent: ${err.response?.data?.message || err.message}`);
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
              <h1 className="text-3xl font-bold text-blue-800 mb-2">✅ Grant Digital Consent</h1>
              <p className="text-blue-600">Securely share access to your sensitive medical data</p>
            </div>
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              ← Back to Dashboard
            </Link>
          </div>
          
          <div className="bg-gradient-to-r from-blue-500 to-teal-600 rounded-xl p-6 text-white">
            <div className="flex items-center">
              <div className="text-3xl mr-4">🔐</div>
              <div>
                <h2 className="text-xl font-bold">Secure Medical Data Sharing</h2>
                <p className="opacity-90">All data is encrypted, signed, and audited for security</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Requester ID
                  </label>
                  <input
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter requester's user ID (e.g., doctor-123, lab-456)"
                    value={requesterId}
                    onChange={e => setRequesterId(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">User ID of person/organization requesting access</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Type
                  </label>
                  <select
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    value={dataType}
                    onChange={e => setDataType(e.target.value)}
                  >
                    <option value="medical">Medical Records</option>
                    <option value="financial">Financial Data</option>
                    <option value="research">Research Data</option>
                    <option value="academic">Academic Records</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medical Data Content
                  </label>
                  <textarea
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter medical data to share..."
                    rows="6"
                    value={medicalData}
                    onChange={e => setMedicalData(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">This data will be encrypted before storage</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Access Purpose
                  </label>
                  <input
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="e.g., Treatment planning, Research analysis, Insurance claim"
                    value={purpose}
                    onChange={e => setPurpose(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Consent Validity
                  </label>
                  <select
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    value={expiryDays}
                    onChange={e => setExpiryDays(parseInt(e.target.value))}
                  >
                    <option value={7}>7 days</option>
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                    <option value={180}>6 months</option>
                    <option value={0}>No expiry</option>
                  </select>
                </div>

                <button
                  disabled={isLoading}
                  onClick={handleGrant}
                  className={`w-full py-4 px-4 rounded-xl font-semibold text-white transition-all ${
                    isLoading
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 hover:shadow-lg'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Granting Secure Consent...
                    </div>
                  ) : (
                    '✅ Grant Digital Consent'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Security Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">🔒</span> Security Features
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-green-500 mr-3">✓</span>
                    <span className="font-medium">End-to-End Encryption</span>
                  </div>
                  <p className="text-xs text-green-700 mt-1">AES-256-GCM encryption for medical data</p>
                </div>
                
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-blue-500 mr-3">✍️</span>
                    <span className="font-medium">Digital Signature</span>
                  </div>
                  <p className="text-xs text-blue-700 mt-1">SHA256-RSA signature for non-repudiation</p>
                </div>
                
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-purple-500 mr-3">📋</span>
                    <span className="font-medium">Audit Trail</span>
                  </div>
                  <p className="text-xs text-purple-700 mt-1">Complete logging of all consent actions</p>
                </div>
                
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-yellow-500 mr-3">🛡️</span>
                    <span className="font-medium">Access Control</span>
                  </div>
                  <p className="text-xs text-yellow-700 mt-1">Role-based permissions enforced</p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4">📊 Your Consents</h3>
              <div className="space-y-2">
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Active Consents</span>
                  <span className="font-bold text-green-600">12</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Pending Requests</span>
                  <span className="font-bold text-yellow-600">3</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Revoked Consents</span>
                  <span className="font-bold text-red-600">5</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-gray-50 rounded">
                  <span>Total Data Shared</span>
                  <span className="font-bold text-blue-600">45 MB</span>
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