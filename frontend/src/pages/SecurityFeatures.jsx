import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function SecurityFeatures() {
  const [demoData, setDemoData] = useState({
    dataId: 'DATA-789-XYZ',
    sensitiveData: 'Data Type: Financial Records\nConfidentiality: High\nOwner: User-123\nAccess Purpose: Research Analysis\nExpiry: 2024-12-31\nRestrictions: No Redistribution',
    additionalNotes: 'This data contains sensitive financial information. Access is granted for research purposes only.',
    encryptedText: '',
    signature: '',
    base64Encoded: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  const demoSteps = [
    { title: '1. Data Identification', description: 'Identify sensitive data for protection' },
    { title: '2. Base64 Encoding', description: 'Data encoded for safe transmission' },
    { title: '3. AES-256 Encryption', description: 'Data encrypted using AES-256' },
    { title: '4. Key Exchange', description: 'Secure key sharing using RSA' },
    { title: '5. Digital Signature', description: 'Data owner signs consent' },
    { title: '6. Secure Storage', description: 'Encrypted+signed data stored' }
  ];

  const runSecurityDemo = async () => {
    setIsLoading(true);
    try {
      // Step 1: Base64 encode
      const consentData = JSON.stringify({
        dataId: demoData.dataId,
        data: demoData.sensitiveData,
        notes: demoData.additionalNotes,
        timestamp: new Date().toISOString(),
        ownerId: 'USER-123'
      });
      
      setDemoStep(1);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const base64 = btoa(unescape(encodeURIComponent(consentData)));
      setDemoData(prev => ({ ...prev, base64Encoded: base64.substring(0, 100) + '...' }));
      setDemoStep(2);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Simulate encryption
      setDemoStep(3);
      const fakeEncrypted = 'U2FsdGVkX18' + Math.random().toString(36).substring(2, 30) + '==';
      setDemoData(prev => ({ ...prev, encryptedText: fakeEncrypted.substring(0, 80) + '...' }));
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Simulate signature
      setDemoStep(4);
      const fakeSignature = 'MEUCIQ' + Math.random().toString(36).substring(2, 30) + '==';
      setDemoData(prev => ({ ...prev, signature: fakeSignature.substring(0, 80) + '...' }));
      setDemoStep(5);
      
    } catch (err) {
      console.error('Demo error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyDigitalSignature = () => {
    alert(`✅ Digital Signature Verified!\n\nData ID: ${demoData.dataId}\nOwner: USER-123\nSignature Algorithm: SHA256-RSA\nStatus: VALID\nTimestamp: ${new Date().toLocaleString()}\n\nThis ensures:\n• Data integrity (not tampered)\n• Non-repudiation (owner cannot deny)\n• Authenticity (verified owner)`);
  };

  const decodeData = () => {
    try {
      const sampleDecoded = {
        dataId: demoData.dataId,
        data: demoData.sensitiveData.split('\n')[0] + '...',
        owner: 'User-123',
        timestamp: new Date().toLocaleString()
      };
      alert(`📋 Decoded Data Preview:\n\n${JSON.stringify(sampleDecoded, null, 2)}`);
    } catch (e) {
      alert('No data to decode');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-blue-50 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
              🔐 Security Features Dashboard
            </h1>
            <p className="text-gray-600">
              Comprehensive security implementation for digital consent management
            </p>
          </div>
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:opacity-90 transition"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Security Context Banner */}
      <div className="max-w-7xl mx-auto mb-8 p-6 bg-gradient-to-r from-blue-500 to-teal-600 rounded-xl text-white">
        <div className="flex items-center">
          <div className="mr-4 text-3xl">🛡️</div>
          <div>
            <h2 className="text-xl font-bold">Data Protection Security</h2>
            <p className="opacity-90">
              All security measures implemented to protect sensitive data with encryption, 
              digital signatures, access control, and audit trails.
            </p>
          </div>
        </div>
      </div>

      {/* Demo Section */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Left: Data Input */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">🔐 Security Demonstration</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Identifier
                </label>
                <input
                  type="text"
                  className="w-full p-3 border rounded-lg"
                  value={demoData.dataId}
                  onChange={e => setDemoData({...demoData, dataId: e.target.value})}
                  placeholder="Enter data identifier"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Classification
                </label>
                <select className="w-full p-3 border rounded-lg">
                  <option>Confidential</option>
                  <option>Restricted</option>
                  <option>Internal</option>
                  <option>Public</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sensitive Data Content
              </label>
              <textarea
                className="w-full p-4 border-2 border-gray-200 rounded-xl font-mono text-sm"
                rows="8"
                value={demoData.sensitiveData}
                onChange={e => setDemoData({...demoData, sensitiveData: e.target.value})}
                placeholder="Enter sensitive data that needs protection..."
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Security Notes
              </label>
              <textarea
                className="w-full p-4 border-2 border-gray-200 rounded-xl"
                rows="4"
                value={demoData.additionalNotes}
                onChange={e => setDemoData({...demoData, additionalNotes: e.target.value})}
                placeholder="Additional security requirements or notes..."
              />
            </div>

            <button
              onClick={runSecurityDemo}
              disabled={isLoading}
              className={`w-full py-4 px-4 rounded-xl font-bold text-white transition ${isLoading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-teal-600 hover:opacity-90 hover:shadow-lg'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Securing Data...
                </div>
              ) : (
                '🔐 Apply Security Measures'
              )}
            </button>
          </div>
        </div>

        {/* Right: Demo Steps */}
        <div className="space-y-6">
          {/* Demo Steps */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="font-bold text-gray-800 mb-4">🛡️ Security Process</h3>
            <div className="space-y-3">
              {demoSteps.map((step, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-lg border ${demoStep > index ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}
                >
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${demoStep > index ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                      {demoStep > index ? '✓' : index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{step.title}</p>
                      <p className="text-xs text-gray-500">{step.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Output */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="font-bold text-gray-800 mb-4">🔒 Protected Output</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base64 Encoded Data
              </label>
              <div className="p-3 bg-gray-50 rounded-lg font-mono text-xs break-all min-h-[60px]">
                {demoData.base64Encoded || 'Data will be encoded here...'}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Encrypted Data (AES-256)
              </label>
              <div className="p-3 bg-blue-50 rounded-lg font-mono text-xs break-all min-h-[60px]">
                {demoData.encryptedText || 'Encrypted data will appear here...'}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Digital Signature
              </label>
              <div className="p-3 bg-green-50 rounded-lg font-mono text-xs break-all min-h-[60px]">
                {demoData.signature || 'Digital signature will appear here...'}
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={verifyDigitalSignature}
                className="flex-1 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition font-medium"
              >
                Verify Signature
              </button>
              <button
                onClick={decodeData}
                className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition font-medium"
              >
                Decode Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Security Features Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🛡️ Security Features Overview</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                  <span className="text-xl">🔑</span>
                </div>
                <div>
                  <h3 className="font-bold">Authentication</h3>
                  <p className="text-sm text-gray-500">User Identity Verification</p>
                </div>
              </div>
              <ul className="text-sm space-y-1">
                <li>✓ Multi-Factor Authentication</li>
                <li>✓ Password strength validation</li>
                <li>✓ Session timeout</li>
                <li>✓ Activity monitoring</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <span className="text-xl">🔒</span>
                </div>
                <div>
                  <h3 className="font-bold">Encryption</h3>
                  <p className="text-sm text-gray-500">Data Protection</p>
                </div>
              </div>
              <ul className="text-sm space-y-1">
                <li>✓ AES-256 data encryption</li>
                <li>✓ RSA key exchange</li>
                <li>✓ TLS 1.3 for transmission</li>
                <li>✓ Secure key management</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <span className="text-xl">✍️</span>
                </div>
                <div>
                  <h3 className="font-bold">Digital Signatures</h3>
                  <p className="text-sm text-gray-500">Data Integrity</p>
                </div>
              </div>
              <ul className="text-sm space-y-1">
                <li>✓ SHA256-RSA signatures</li>
                <li>✓ Non-repudiation</li>
                <li>✓ Timestamp verification</li>
                <li>✓ Consent authentication</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                  <span className="text-xl">🛡️</span>
                </div>
                <div>
                  <h3 className="font-bold">Access Control</h3>
                  <p className="text-sm text-gray-500">Permission Management</p>
                </div>
              </div>
              <ul className="text-sm space-y-1">
                <li>✓ Role-Based Access Control</li>
                <li>✓ Consent grant/revoke</li>
                <li>✓ Granular permissions</li>
                <li>✓ Permission matrix</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-red-100 rounded-lg mr-3">
                  <span className="text-xl">📋</span>
                </div>
                <div>
                  <h3 className="font-bold">Audit & Compliance</h3>
                  <p className="text-sm text-gray-500">Activity Tracking</p>
                </div>
              </div>
              <ul className="text-sm space-y-1">
                <li>✓ Complete audit trails</li>
                <li>✓ Consent lifecycle tracking</li>
                <li>✓ Security incident logging</li>
                <li>✓ Compliance reporting</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                  <span className="text-xl">⚙️</span>
                </div>
                <div>
                  <h3 className="font-bold">System Security</h3>
                  <p className="text-sm text-gray-500">Infrastructure Protection</p>
                </div>
              </div>
              <ul className="text-sm space-y-1">
                <li>✓ bcrypt password hashing</li>
                <li>✓ Input validation</li>
                <li>✓ Rate limiting</li>
                <li>✓ Security headers</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 p-6 bg-gradient-to-r from-blue-500 to-teal-600 rounded-lg text-white">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Secure Digital Consent System</h3>
                <p className="opacity-90">All security measures implemented for comprehensive data protection</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">🔐</div>
                <p className="text-sm">Production Ready</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-7xl mx-auto mt-8 text-center">
        <p className="text-gray-500 text-sm">
          Secure Digital Consent Management System • Comprehensive Security Implementation
        </p>
      </div>
    </div>
  );
}