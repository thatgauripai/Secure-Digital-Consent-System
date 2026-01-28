import React, { useState, useContext, useEffect } from 'react'; // Added React and useEffect
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function OTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const userId = localStorage.getItem('mfaUserId');

  // Countdown timer
  useEffect(() => { // Changed from React.useEffect to useEffect
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const verifyOTP = async () => {
    setIsLoading(true);
    setError('');
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      setError('Please enter all 6 digits');
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.post('/auth/mfa/verify', { userId, otp: otpString });
      login(res.data.token, res.data.role, userId);
      localStorage.removeItem('mfaUserId');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      const firstInput = document.getElementById('otp-0');
      if (firstInput) firstInput.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const resendOTP = async () => {
    try {
      await api.post('/auth/mfa/generate', { userId });
      setTimeLeft(300);
      setError('');
      setOtp(['', '', '', '', '', '']);
      const firstInput = document.getElementById('otp-0');
      if (firstInput) firstInput.focus();
    } catch (err) {
      setError('Failed to resend OTP');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="w-full max-w-md">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl mb-4 animate-pulse">
              <span className="text-3xl">🔒</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Multi-Factor Authentication
            </h1>
            <p className="text-gray-300">
              Enter the 6-digit code from your authenticator app
            </p>
          </div>

          {/* Timer */}
          <div className="mb-6 text-center">
            <div className="inline-flex items-center px-4 py-2 bg-gray-800 rounded-full">
              <span className="text-yellow-400 mr-2">⏱️</span>
              <span className="text-white font-mono font-bold">
                {formatTime(timeLeft)}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Code expires in {Math.floor(timeLeft / 60)} minutes
            </p>
          </div>

          {/* OTP Inputs */}
          <div className="mb-8">
            <div className="flex justify-center space-x-3 mb-6">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  className="w-14 h-14 text-center text-2xl font-bold bg-gray-800 border-2 border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition"
                />
              ))}
            </div>
            
            {timeLeft <= 0 && (
              <div className="text-center mb-4">
                <p className="text-red-400 text-sm">OTP has expired</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <button
              onClick={verifyOTP}
              disabled={isLoading || timeLeft <= 0}
              className={`w-full py-4 px-4 rounded-xl font-semibold text-white transition-all ${
                isLoading || timeLeft <= 0
                  ? 'bg-gray-700 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90 hover:shadow-lg'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Verifying...
                </div>
              ) : (
                '✅ Verify & Continue'
              )}
            </button>

            <button
              onClick={resendOTP}
              disabled={timeLeft > 240} // Can resend after 1 minute
              className={`w-full py-3 px-4 rounded-xl font-medium ${
                timeLeft > 240
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-90'
              }`}
            >
              ↻ Resend OTP Code
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-900/30 rounded-xl">
              <p className="text-red-300 text-center text-sm">{error}</p>
            </div>
          )}

          {/* Security Info */}
          <div className="mt-8 pt-6 border-t border-gray-800">
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-2">
                🔒 This extra step adds a critical layer of security
              </p>
              <div className="flex justify-center space-x-4">
                <span className="text-xs text-gray-500">Time-based OTP</span>
                <span className="text-xs text-gray-500">•</span>
                <span className="text-xs text-gray-500">SHA-1 HMAC</span>
                <span className="text-xs text-gray-500">•</span>
                <span className="text-xs text-gray-500">30-second window</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}