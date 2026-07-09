import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { GraduationCap, AlertCircle, Loader2, Phone, Mail, Lock, ShieldCheck } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuthStore();

  const [loginMethod, setLoginMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // OTP state
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect away to appropriate screen
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (!user.onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {

      const response = await api.post('/auth/login', { username, password });
      login(response.data);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!mobile || mobile.trim().length < 10) {
      setError('Please enter a valid mobile number (10 digits minimum).');
      return;
    }
    setError('');
    setSendingOtp(true);
    setSuccessMessage('');

    try {
      await api.post('/auth/otp/send', { mobile });
      setOtpSent(true);
      setSuccessMessage('OTP sent successfully to your mobile number.');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to send OTP. Please check your mobile number.');
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || !otp) {
      setError('Please enter mobile number and OTP.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/otp/login', { mobile, otp });
      login(response.data);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Invalid OTP code. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 overflow-y-auto pb-20">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link to="/" className="flex justify-center items-center space-x-2">
          <GraduationCap className="h-10 w-10 text-primary-600" />
          <span className="text-3xl font-extrabold bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
            PrepIQ
          </span>
        </Link>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-500">
            create a free account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 sm:rounded-xl sm:px-10">
          
          {/* Tab Buttons */}
          <div className="flex border-b border-slate-100 mb-6 gap-6 justify-center">
            <button
              onClick={() => {
                setLoginMethod('PASSWORD');
                setError('');
                setSuccessMessage('');
              }}
              className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center space-x-2 ${
                loginMethod === 'PASSWORD'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-400 hover:text-slate-650'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Password Login</span>
            </button>
            <button
              onClick={() => {
                setLoginMethod('OTP');
                setError('');
                setSuccessMessage('');
              }}
              className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center space-x-2 ${
                loginMethod === 'OTP'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-400 hover:text-slate-650'
              }`}
            >
              <Phone className="w-4 h-4" />
              <span>OTP Login</span>
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-100 flex items-start space-x-3 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-100 flex items-start space-x-3 text-emerald-800 text-sm">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {loginMethod === 'PASSWORD' ? (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="mt-1">
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="jane@example.com"
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-primary-600 hover:text-primary-500"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="mt-1">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-50 inline-flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleOtpLogin}>
              <div>
                <label htmlFor="mobile" className="block text-sm font-semibold text-slate-700">
                  Mobile Number
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    required
                    disabled={otpSent}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                  {!otpSent && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={sendingOtp || !mobile}
                      className="px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50 min-w-[100px] flex items-center justify-center"
                    >
                      {sendingOtp ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send OTP'}
                    </button>
                  )}
                </div>
              </div>

              {otpSent && (
                <div>
                  <div className="flex justify-between items-center">
                    <label htmlFor="otp" className="block text-sm font-semibold text-slate-700">
                      Enter OTP Code
                    </label>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-xs font-semibold text-primary-600 hover:text-primary-500"
                    >
                      Change Mobile Number
                    </button>
                  </div>
                  <div className="mt-1 flex gap-2">
                    <input
                      id="otp"
                      name="otp"
                      type="text"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-digit verification code"
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm tracking-widest text-center font-bold font-mono"
                    />
                  </div>
                </div>
              )}

              {otpSent && (
                <div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-50 inline-flex items-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Verify & Sign In</span>
                    )}
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Quick Login credentials helper for local demo and speed */}
          <div className="mt-6 pt-6 border-t border-slate-100 text-xs text-slate-400 text-center">
            <p className="font-semibold text-slate-500 mb-1">Demo Logins (Automatically Seeded):</p>
            <p>Student: <span className="font-mono text-slate-600 bg-slate-100 px-1 py-0.5 rounded">student@prepiq.in / password</span></p>
            <p className="mt-1">Admin: <span className="font-mono text-slate-600 bg-slate-100 px-1 py-0.5 rounded">admin@prepiq.in / password</span></p>
            <p className="mt-2 text-slate-500 font-semibold">For OTP demo, use any mobile number. The OTP code is printed in backend console logs (MSG91 offline simulator mode).</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
