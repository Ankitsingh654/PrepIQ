import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { GraduationCap, MapPin, Building2, BookOpen, Check, Award, LayoutDashboard, BarChart } from 'lucide-react';

const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const handleStart = () => {
    navigate('/dashboard');
  };

  const unlockedFeatures = [
    {
      title: 'District Ranking',
      description: 'See where you stand among competitors in your own district.',
      icon: <Award className="w-5 h-5 text-amber-500" />
    },
    {
      title: 'State Ranking',
      description: 'Compare your mocks performance state-wide.',
      icon: <BarChart className="w-5 h-5 text-indigo-500" />
    },
    {
      title: 'Personalized Dashboard',
      description: 'Track daily streaks and visual metrics tailored to your stats.',
      icon: <LayoutDashboard className="w-5 h-5 text-emerald-500" />
    },
    {
      title: 'Recommended Mock Tests',
      description: 'Receive custom recommendations based on your target exam.',
      icon: <BookOpen className="w-5 h-5 text-rose-500" />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100 to-indigo-50/30 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto w-full text-center">
        {/* Decorative Badge */}
        <div className="inline-flex p-3 rounded-2xl bg-primary-100/60 text-primary-600 mb-6 animate-bounce">
          <GraduationCap className="h-10 w-10 text-primary-600" />
        </div>

        {/* Welcome Header */}
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight sm:text-5xl">
          Welcome to <span className="bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">PrepIQ</span>
        </h1>
        <p className="mt-3 text-lg text-slate-600 font-medium">
          Your preparation journey begins now!
        </p>

        {/* Setup Summary Box */}
        <div className="mt-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm max-w-md mx-auto text-left space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
            Your Profile Setup
          </h3>
          
          <div className="grid grid-cols-1 gap-3.5">
            <div className="flex items-center space-x-3 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <MapPin className="w-5 h-5 text-primary-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-semibold">State</p>
                <p className="text-sm font-bold text-slate-800">{user?.stateName || 'Bihar'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <Building2 className="w-5 h-5 text-primary-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-semibold">District</p>
                <p className="text-sm font-bold text-slate-800">{user?.districtName || 'Patna'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <BookOpen className="w-5 h-5 text-primary-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-400 font-semibold">Target Exam</p>
                <p className="text-sm font-bold text-slate-800">{user?.targetExam || 'BPSC'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Unlocked Features list */}
        <div className="mt-10 max-w-lg mx-auto text-left">
          <h2 className="text-lg font-bold text-slate-800 mb-6 text-center">
            Features Unlocked For You
          </h2>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {unlockedFeatures.map((feature, i) => (
              <div 
                key={i} 
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-start space-x-3 hover:shadow-md hover:border-slate-300 transition-all cursor-default"
              >
                <div className="p-2 rounded-xl bg-slate-50 shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h4 className="font-bold text-slate-800 text-sm">{feature.title}</h4>
                    <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div className="mt-10">
          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-base font-bold text-white bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-primary-200"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
