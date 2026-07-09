import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { ShieldCheck, Award, Sparkles, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface Plan {
  id: number;
  name: string;
  price: number;
  durationDays: number;
  description: string;
}

const SubscriptionPlans: React.FC = () => {
  const { user } = useAuthStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activeSub, setActiveSub] = useState<{ isPremium: boolean; planName: string; expiryDate: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchPlansAndStatus = async () => {
    setLoading(true);
    try {
      const [plansRes, statusRes] = await Promise.all([
        api.get('/payments/plans'),
        api.get('/payments/status')
      ]);
      setPlans(plansRes.data);
      setActiveSub(statusRes.data);
    } catch (e) {
      console.error('Failed to load plans or active status', e);
      setError('Could not retrieve active subscriptions or plans catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlansAndStatus();
  }, []);

  const handleSubscribe = async (planId: number, planPrice: number) => {
    setError('');
    setSuccess('');
    setPaymentLoading(planId);

    try {
      // 1. Create order on backend
      const orderRes = await api.post('/payments/create-order', { planId });
      const orderData = orderRes.data;

      // 2. Configure Razorpay payment modal options
      const options = {
        key: (import.meta as any).env?.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'PrepIQ Premium Services',
        description: `Unlock Plan ID: ${planId}`,
        order_id: orderData.id,
        handler: async (response: any) => {
          setPaymentLoading(planId);
          try {
            // 3. Verify signature on backend
            const verifyRes = await api.post('/payments/verify-payment', {
              planId,
              orderId: response.razorpay_order_id || orderData.id, // fallback for mock
              paymentId: response.razorpay_payment_id || 'pay_mock_' + Math.random().toString().slice(2, 10),
              signature: response.razorpay_signature || 'sig_mock_verified'
            });

            if (verifyRes.data.success) {
              setSuccess(`Successfully subscribed to ${verifyRes.data.planName}!`);
              fetchPlansAndStatus();
            }
          } catch (verifyErr: any) {
            console.error(verifyErr);
            setError('Payment signature verification failed. Please contact support.');
          } finally {
            setPaymentLoading(null);
          }
        },
        prefill: {
          name: user?.fullName || '',
          email: user?.email || '',
        },
        theme: {
          color: '#4F46E5', // primary indigo color
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(null);
          }
        }
      };

      // 3. Open Razorpay checkout modal
      if ((window as any).Razorpay) {
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Fallback simulator for offline environment testing if Razorpay is blocked or script fails to load
        console.warn('Razorpay SDK not loaded. Simulating successful checkout payment.');
        setTimeout(() => {
          options.handler({
            razorpay_order_id: orderData.id,
            razorpay_payment_id: 'pay_mock_simulated_' + Math.random().toString().slice(2, 12),
            razorpay_signature: 'sig_mock_simulated'
          });
        }, 1000);
      }

    } catch (err: any) {
      console.error(err);
      setError('Failed to initiate transaction order registry.');
      setPaymentLoading(null);
    }
  };

  const getFeaturesList = (planName: string) => {
    if ((planName ?? "").toLowerCase().includes('yearly')) {
      return [
        'All Premium state-specific mocks (BPSC, UPPCS)',
        'Full AI Coach recommendations feedback',
        'Interactive 3-day AI study timelines',
        'State and District localized rank comparison',
        'WhatsApp ranking share card utilities',
        '24/7 dedicated email/chat support',
        'Year-long continuous preparation access'
      ];
    }
    return [
      'All Premium state-specific mocks (BPSC, UPPCS)',
      'Full AI Coach recommendations feedback',
      'Interactive 3-day AI study timelines',
      'State and District localized rank comparison',
      'WhatsApp ranking share card utilities',
      '30-day preparation access'
    ];
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-extrabold uppercase tracking-widest rounded-full">
            Monetization & Plans
          </span>
          <h1 className="text-4xl font-black text-slate-900 mt-3 tracking-tight">
            Unlock Premium Exam Tools
          </h1>
          <p className="text-slate-505 text-sm mt-3 leading-relaxed">
            Get unlimited access to state-specific examinations, detailed AI Coach diagnostics, and advanced state/district leaderboards.
          </p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="max-w-md mx-auto mb-8 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start space-x-3 text-red-800 text-sm shadow-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="max-w-md mx-auto mb-8 p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start space-x-3 text-emerald-800 text-sm shadow-sm">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-emerald-650" />
            <span>{success}</span>
          </div>
        )}

        {/* User Active Subscription Status card */}
        {!loading && activeSub && activeSub.isPremium && (
          <div className="max-w-md mx-auto mb-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-md flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-yellow-350" />
                <span className="text-xs font-black uppercase tracking-wider text-emerald-100">Active Membership</span>
              </div>
              <h3 className="font-extrabold text-lg mt-1">{activeSub.planName}</h3>
              <p className="text-xs text-emerald-100 mt-0.5">
                Expires on: {new Date(activeSub.expiryDate!).toLocaleDateString(undefined, { dateStyle: 'medium' })}
              </p>
            </div>
            <Award className="w-12 h-12 text-white/20" />
          </div>
        )}

        {/* Pricing Cards Grid */}
        {loading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="w-10 h-10 text-primary-650 animate-spin" />
          </div>
        ) : plans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {plans.map((plan) => {
              const isYearly = plan.durationDays >= 365;
              const features = getFeaturesList(plan.name);
              const isCurrentlyActive = activeSub?.isPremium && activeSub.planName === plan.name;
              
              return (
                <div 
                  key={plan.id}
                  className={`bg-white rounded-3xl p-8 border transition-all duration-300 relative hover:shadow-lg flex flex-col justify-between ${
                    isYearly 
                      ? 'border-indigo-250 shadow-sm ring-1 ring-indigo-200' 
                      : 'border-slate-200'
                  }`}
                >
                  {isYearly && (
                    <span className="absolute -top-3.5 right-6 px-3 py-1 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-sm flex items-center space-x-1">
                      <Sparkles className="w-3 h-3 text-yellow-350 fill-yellow-350" />
                      <span>Best Value</span>
                    </span>
                  )}

                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{plan.name}</h3>
                    <p className="text-slate-450 text-xs mt-1.5 font-medium">{plan.description}</p>
                    
                    <div className="mt-5 flex items-baseline">
                      <span className="text-4xl font-black text-slate-900">₹{Math.round(plan.price)}</span>
                      <span className="text-slate-400 text-xs font-semibold ml-1.5">/ {plan.durationDays} days</span>
                    </div>

                    <ul className="mt-8 space-y-3.5 text-xs text-slate-650 font-medium">
                      {features.map((feat, idx) => (
                        <li key={idx} className="flex items-start space-x-2.5">
                          <CheckCircle2 className="w-4 h-4 text-primary-550 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100">
                    <button
                      onClick={() => handleSubscribe(plan.id, plan.price)}
                      disabled={paymentLoading !== null || isCurrentlyActive}
                      className={`w-full py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                        isCurrentlyActive
                          ? 'bg-slate-100 text-slate-450 border border-slate-200 cursor-default'
                          : isYearly
                            ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm shadow-primary-200 hover:scale-[1.02] active:scale-95'
                            : 'bg-white hover:bg-slate-50 text-primary-700 border border-primary-200 hover:scale-[1.02] active:scale-95'
                      }`}
                    >
                      {paymentLoading === plan.id ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : isCurrentlyActive ? (
                        <span>Current Subscribed Active</span>
                      ) : (
                        <span>Subscribe Now</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-slate-400 text-center py-12">
            No pricing plans records found in the database.
          </p>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default SubscriptionPlans;
