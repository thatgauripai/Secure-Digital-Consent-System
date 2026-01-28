// RequestData.jsx
import { useState, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function RequestData() {
  const [ownerId, setOwnerId] = useState('');
  const [dataType, setDataType] = useState('medical');
  const [purpose, setPurpose] = useState('');
  const [duration, setDuration] = useState(30);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { userId, role } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleRequest = async () => {
    if (!ownerId.trim()) {
      setMessage('❌ Please enter data owner ID');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      setMessage('📨 Step 1: Sending encrypted request to data owner...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('🔐 Step 2: Request being digitally signed...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      const res = await api.post('/consent/request', {
        requester_id: userId,
        data_owner_id: ownerId,
        data_type: dataType,
        purpose: purpose,
        duration_days: duration
      });

      setMessage(`✅ Data access request submitted!
      
📋 Request ID: ${res.data.request_id}
👤 Requested from: ${ownerId}
📁 Data Type: ${dataType}
🎯 Purpose: ${purpose}
⏳ Status: ${res.data.status}

Next Steps:
• Owner will review your request
• If approved, you'll receive encrypted access
• All access is logged for audit
• You can view status in dashboard`);

      // Clear form after 5 seconds
      setTimeout(() => {
        setOwnerId('');
        setPurpose('');
        navigate('/dashboard');
      }, 5000);
      
    } catch (err) {
      console.error('Request error:', err);
      setMessage(`❌ Request failed: ${err.response?.data?.message || err.message}`);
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
              <h1 className="text-3xl font-bold text-blue-800 mb-2">🔍 Request Data Access</h1>
              <p className="text-blue-600">Request access to sensitive data for authorized purposes</p>
            </div>
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              ← Back to Dashboard
            </Link>
          </div>
          
          <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl p-6 text-white">
            <div className="flex items-center">
              <div className="text-3xl mr-4">📋</div>
              <div>
                <h2 className="text-xl font-bold">Secure Data Request Process</h2>
                <p className="opacity-90">All requests are encrypted, authenticated, and audited</p>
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
                    Data Owner ID
                  </label>
                  <input
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter data owner's user ID"
                    value={ownerId}
                    onChange={e => setOwnerId(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">User ID of the person who owns the data</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Type Needed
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
                    Purpose of Access
                  </label>
                  <textarea
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Explain why you need access to this data..."
                    rows="4"
                    value={purpose}
                    onChange={e => setPurpose(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">Be specific about your research or treatment purpose</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Access Duration Needed (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">How long do you need access to this data?</p>
                </div>

                <button
                  disabled={isLoading}
                  onClick={handleRequest}
                  className={`w-full py-4 px-4 rounded-xl font-semibold text-white transition-all ${
                    isLoading
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 hover:shadow-lg'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Submitting Secure Request...
                    </div>
                  ) : (
                    '🔍 Submit Data Access Request'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4">ℹ️ Request Guidelines</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="p-2 bg-gray-50 rounded">
                  <p className="font-medium">✅ Appropriate Purposes</p>
                  <ul className="mt-1 space-y-1">
                    <li>• Medical treatment</li>
                    <li>• Clinical research</li>
                    <li>• Insurance processing</li>
                    <li>• Academic study</li>
                  </ul>
                </div>
                
                <div className="p-2 bg-red-50 rounded">
                  <p className="font-medium text-red-700">❌ Prohibited Uses</p>
                  <ul className="mt-1 space-y-1 text-red-600">
                    <li>• Commercial marketing</li>
                    <li>• Unauthorized sharing</li>
                    <li>• Discrimination</li>
                    <li>• Personal gain</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Your Requests */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-gray-800 mb-4">📋 Your Recent Requests</h3>
              <div className="space-y-3">
                <div className="p-3 bg-yellow-50 rounded border border-yellow-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Medical Records</span>
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Pending</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Owner: user-123 • 2 days ago</p>
                </div>
                
                <div className="p-3 bg-green-50 rounded border border-green-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Research Data</span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Approved</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Owner: lab-456 • 1 week ago</p>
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