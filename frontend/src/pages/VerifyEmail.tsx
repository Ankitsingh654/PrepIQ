import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { GraduationCap, CheckCircle2, XCircle, Loader2, MailCheck, RefreshCw, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

type VerifyState = 'loading' | 'success' | 'error' | 'already_verified' | 'no_token';

const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [state, setState] = useState<VerifyState>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [resendEmail, setResendEmail] = useState(user?.email ?? '');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendError, setResendError] = useState('');
  const [countdown, setCountdown] = useState(0);

  const token = searchParams.get('token');

  const verify = useCallback(async (tok: string) => {
    setState('loading');
    try {
      await api.get(`/auth/verify-email?token=${encodeURIComponent(tok)}`);
      setState('success');
      // Update local auth store so the banner disappears immediately
      useAuthStore.setState((s) => ({
        user: s.user ? { ...s.user, emailVerified: true } : s.user,
      }));
    } catch (err: any) {
      const msg: string = err.response?.data?.message ?? err.response?.data ?? '';
      if ((msg ?? "").toLowerCase().includes('already verified')) {
        setState('already_verified');
      } else if ((msg ?? "").toLowerCase().includes('expired')) {
        setErrorMsg('This verification link has expired (valid for 24 hours). Please request a new one below.');
        setState('error');
      } else {
        setErrorMsg(msg || 'Invalid or already-used verification link. Please request a new one.');
        setState('error');
      }
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setState('no_token');
      return;
    }
    verify(token);
  }, [token, verify]);

  // Countdown for resend cooldown
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleResend = async () => {
    const email = resendEmail.trim();
    if (!email) {
      setResendError('Please enter your email address.');
      return;
    }
    setResendLoading(true);
    setResendError('');
    setResendSuccess(false);
    try {
      await api.post(`/auth/resend-verification?email=${encodeURIComponent(email)}`);
      setResendSuccess(true);
      setCountdown(60); // 60-second cooldown
    } catch (err: any) {
      const msg: string = err.response?.data?.message ?? err.response?.data ?? '';
      setResendError(msg || 'Failed to resend. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex flex-col justify-center py-12 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <Link to="/" className="flex justify-center items-center space-x-2 mb-8">
          <GraduationCap className="h-10 w-10 text-indigo-600" />
          <span className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            PrepIQ
          </span>
        </Link>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">

          {/* ─── LOADING ─── */}
          {state === 'loading' && (
            <div className="p-10 flex flex-col items-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
              <p className="text-slate-600 font-medium text-center">Verifying your email address…</p>
            </div>
          )}

          {/* ─── SUCCESS ─── */}
          {state === 'success' && (
            <div className="p-10 flex flex-col items-center space-y-6 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-4 ring-emerald-100">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Email Verified!</h2>
                <p className="mt-2 text-slate-500 text-sm leading-relaxed">
                  Your email address has been verified successfully.<br />
                  You now have full access to PrepIQ.
                </p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm shadow-lg hover:shadow-indigo-200 hover:from-indigo-700 hover:to-purple-700 transition-all"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ─── ALREADY VERIFIED ─── */}
          {state === 'already_verified' && (
            <div className="p-10 flex flex-col items-center space-y-6 text-center">
              <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center ring-4 ring-blue-100">
                <MailCheck className="w-10 h-10 text-blue-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Already Verified</h2>
                <p className="mt-2 text-slate-500 text-sm">
                  Your email is already verified. Head to your dashboard to continue.
                </p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-all"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ─── ERROR / EXPIRED ─── */}
          {state === 'error' && (
            <div className="p-10 flex flex-col items-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center ring-4 ring-red-100">
                <XCircle className="w-10 h-10 text-red-400" />
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">Verification Failed</h2>
                <p className="mt-2 text-slate-500 text-sm leading-relaxed">{errorMsg}</p>
              </div>
              <ResendBlock
                email={resendEmail}
                setEmail={setResendEmail}
                onResend={handleResend}
                loading={resendLoading}
                success={resendSuccess}
                error={resendError}
                countdown={countdown}
              />
            </div>
          )}

          {/* ─── NO TOKEN (direct /verify-email visit) ─── */}
          {state === 'no_token' && (
            <div className="p-10 flex flex-col items-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center ring-4 ring-amber-100">
                <MailCheck className="w-10 h-10 text-amber-500" />
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">Verify Your Email</h2>
                <p className="mt-2 text-slate-500 text-sm leading-relaxed">
                  Enter your registered email below and we'll send you a fresh verification link.
                </p>
              </div>
              <ResendBlock
                email={resendEmail}
                setEmail={setResendEmail}
                onResend={handleResend}
                loading={resendLoading}
                success={resendSuccess}
                error={resendError}
                countdown={countdown}
              />
            </div>
          )}

          {/* Bottom link */}
          <div className="px-10 pb-8 text-center">
            <Link to="/login" className="text-xs text-slate-400 hover:text-indigo-600 transition-colors font-medium">
              ← Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────
//  Resend block (shared by error + no_token states)
// ─────────────────────────────────────────────────
interface ResendBlockProps {
  email: string;
  setEmail: (v: string) => void;
  onResend: () => void;
  loading: boolean;
  success: boolean;
  error: string;
  countdown: number;
}

const ResendBlock: React.FC<ResendBlockProps> = ({
  email, setEmail, onResend, loading, success, error, countdown
}) => (
  <div className="w-full space-y-3">
    {success && (
      <div className="flex items-start space-x-2 p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Verification email sent! Check your inbox (and spam folder).</span>
      </div>
    )}
    {error && (
      <div className="flex items-start space-x-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{error}</span>
      </div>
    )}
    <input
      type="email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      placeholder="your@email.com"
      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-slate-50"
    />
    <button
      onClick={onResend}
      disabled={loading || countdown > 0}
      className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <><Loader2 className="w-4 h-4 animate-spin" /><span>Sending…</span></>
      ) : countdown > 0 ? (
        <span>Resend in {countdown}s</span>
      ) : (
        <><RefreshCw className="w-4 h-4" /><span>Resend Verification Email</span></>
      )}
    </button>
  </div>
);

export default VerifyEmail;
