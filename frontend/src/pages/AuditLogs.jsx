import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      let endpoint = '/audit';
      if (filter !== 'all') {
        endpoint += `?action=${filter}`;
      }
      const res = await api.get(endpoint);
      setLogs(res.data);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      // Mock data for demo
      setLogs([
        {
          log_id: 1,
          user_id: 'user-123',
          action: 'LOGIN',
          resource_type: 'Authentication',
          ip_address: '192.168.1.100',
          timestamp: '2024-01-15T10:30:00Z',
          details: 'Successful login with MFA'
        },
        {
          log_id: 2,
          user_id: 'user-123',
          action: 'CONSENT_GRANT',
          resource_type: 'Consent',
          ip_address: '192.168.1.100',
          timestamp: '2024-01-15T11:15:00Z',
          details: 'Granted consent to user-456 for medical data'
        },
        {
          log_id: 3,
          user_id: 'user-456',
          action: 'DATA_ACCESS',
          resource_type: 'Data',
          ip_address: '192.168.1.150',
          timestamp: '2024-01-15T12:00:00Z',
          details: 'Accessed medical data with consent ID: consent-789'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action) => {
    switch(action) {
      case 'LOGIN': return 'bg-blue-100 text-blue-800';
      case 'LOGOUT': return 'bg-gray-100 text-gray-800';
      case 'CONSENT_GRANT': return 'bg-green-100 text-green-800';
      case 'CONSENT_REVOKE': return 'bg-red-100 text-red-800';
      case 'DATA_ACCESS': return 'bg-purple-100 text-purple-800';
      case 'SIGNATURE_VERIFY': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">📊 Audit Logs</h1>
              <p className="text-gray-600">Monitor all system activities and security events</p>
            </div>
            <button
              onClick={fetchLogs}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                All Activities
              </button>
              <button
                onClick={() => setFilter('LOGIN')}
                className={`px-4 py-2 rounded-lg ${filter === 'LOGIN' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Logins
              </button>
              <button
                onClick={() => setFilter('CONSENT_GRANT')}
                className={`px-4 py-2 rounded-lg ${filter === 'CONSENT_GRANT' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Consent Grants
              </button>
              <button
                onClick={() => setFilter('CONSENT_REVOKE')}
                className={`px-4 py-2 rounded-lg ${filter === 'CONSENT_REVOKE' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Consent Revocations
              </button>
              <button
                onClick={() => setFilter('DATA_ACCESS')}
                className={`px-4 py-2 rounded-lg ${filter === 'DATA_ACCESS' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Data Access
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-gray-600">Loading audit logs...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resource</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP Address</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {logs.map(log => (
                    <tr key={log.log_id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                        {log.user_id}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {log.resource_type}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900 font-mono">
                        {log.ip_address}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && logs.length === 0 && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Audit Logs Found</h3>
              <p className="text-gray-600">No activities match the current filter</p>
            </div>
          )}
        </div>

        <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📈 Audit Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-600">Total Logs</p>
              <p className="text-2xl font-bold text-blue-800">{logs.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-600">Today's Activities</p>
              <p className="text-2xl font-bold text-green-800">
                {logs.filter(log => {
                  const logDate = new Date(log.timestamp);
                  const today = new Date();
                  return logDate.toDateString() === today.toDateString();
                }).length}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-purple-600">Unique Users</p>
              <p className="text-2xl font-bold text-purple-800">
                {new Set(logs.map(log => log.user_id)).size}
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-sm text-yellow-600">Security Events</p>
              <p className="text-2xl font-bold text-yellow-800">
                {logs.filter(log => ['LOGIN', 'LOGOUT', 'CONSENT_GRANT', 'CONSENT_REVOKE'].includes(log.action)).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}