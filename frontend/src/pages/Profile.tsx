import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { User, Shield, AlertCircle, CheckCircle2, Flame, Loader2 } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, updateUser } = useAuthStore();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [selectedStateId, setSelectedStateId] = useState(user?.stateId?.toString() || '');
  const [selectedDistrictId, setSelectedDistrictId] = useState(user?.districtId?.toString() || '');
  const [targetExam, setTargetExam] = useState(user?.targetExam || '');

  const [dailyTargetQuestions, setDailyTargetQuestions] = useState(user?.dailyTargetQuestions || 15);
  const [achievements, setAchievements] = useState<any[]>([]);

  const targetExams = [
    'SSC CGL',
    'SSC CHSL',
    'Railway NTPC',
    'Banking PO',
    'BPSC',
    'Bihar Police',
    'Bihar CTET',
    'UPPSC',
    'UP Police',
    'Other'
  ];

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
      setSelectedStateId(user.stateId?.toString() || '');
      setSelectedDistrictId(user.districtId?.toString() || '');
      setTargetExam(user.targetExam || '');
      setDailyTargetQuestions(user.dailyTargetQuestions || 15);
    }
  }, [user]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics');
        if (res.data.achievements) {
          setAchievements(res.data.achievements);
        }
        if (res.data.dailyTargetQuestions) {
          setDailyTargetQuestions(res.data.dailyTargetQuestions);
        }
      } catch (err) {
        console.error("Failed to load achievements", err);
      }
    };
    fetchAnalytics();
  }, []);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await api.get('/states');
        setStates(res.data);
      } catch (err) {
        console.error("Failed to load states", err);
      }
    };
    fetchStates();
  }, []);

  useEffect(() => {
    if (!selectedStateId) {
      setDistricts([]);
      return;
    }
    const fetchDistricts = async () => {
      try {
        const res = await api.get(`/states/${selectedStateId}/districts`);
        setDistricts(res.data);
      } catch (err) {
        console.error("Failed to load districts", err);
      }
    };
    fetchDistricts();
  }, [selectedStateId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.put('/auth/profile', {
        fullName,
        email,
        stateId: selectedStateId ? Number(selectedStateId) : null,
        districtId: selectedDistrictId ? Number(selectedDistrictId) : null,
        targetExam: targetExam || null,
        dailyTargetQuestions: Number(dailyTargetQuestions)
      });

      // Update Zustand local storage user representation
      updateUser({
        fullName: response.data.fullName,
        email: response.data.email,
        stateId: response.data.stateId,
        stateName: response.data.stateName,
        districtId: response.data.districtId,
        districtName: response.data.districtName,
        targetExam: response.data.targetExam,
        dailyTargetQuestions: response.data.dailyTargetQuestions
      });

      setSuccess('Profile updated successfully.');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update profile. Please verify parameters.');
      }
    } finally {
      setLoading(false);
    }
  };

  return ( <div className="flex flex-col min-h-screen bg-slate-50 overflow-y-auto pb-20">
      <Navbar />

      <main className="flex-grow max-w-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Account Profile</h1>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-8">

          {/* User Streak & Role Header */}
          <div className="bg-slate-50 border-b border-slate-100 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center space-x-3.5">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-700 text-lg flex-shrink-0">
                {user?.fullName?.charAt(0) ?? ""}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">{user?.fullName}</h3>
                <p className="text-slate-400 text-xs mt-0.5">@{user?.username} &bull; {user?.email}</p>
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-amber-50 text-amber-700 font-bold rounded-lg text-xs border border-amber-100">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{user?.dailyStreak || 0} Day Streak</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 font-bold rounded-lg text-xs border border-indigo-100">
                <Shield className="w-4 h-4 text-indigo-500" />
                <span className="uppercase">{user?.role}</span>
              </span>
              {user?.stateName && (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-sky-50 text-sky-700 font-bold rounded-lg text-xs border border-sky-100">
                  <span>📍 {user.stateName} &bull; {user.districtName}</span>
                </span>
              )}
              {user?.targetExam && (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-lg text-xs border border-emerald-100">
                  <span>🎯 {user.targetExam}</span>
                </span>
              )}
            </div>
          </div>

          {/* Update form */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

            {error && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-100 flex items-start space-x-3 text-red-800 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100 flex items-start space-x-3 text-emerald-805 text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full mt-1.5 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1.5 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700"
              />
            </div>

            <div>
              <label htmlFor="targetExam" className="block text-sm font-semibold text-slate-700">
                Target Exam
              </label>
              <select
                id="targetExam"
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="w-full mt-1.5 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700 bg-white"
              >
                <option value="">Select Target Exam</option>
                {targetExams.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dailyTargetQuestions" className="block text-sm font-semibold text-slate-700">
                Daily Study Target (Questions)
              </label>
              <input
                id="dailyTargetQuestions"
                type="number"
                min="5"
                max="200"
                required
                value={dailyTargetQuestions}
                onChange={(e) => setDailyTargetQuestions(Number(e.target.value))}
                className="w-full mt-1.5 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700"
              />
            </div>

            <div>
              <label htmlFor="state" className="block text-sm font-semibold text-slate-700">
                State
              </label>
              <select
                id="state"
                value={selectedStateId}
                onChange={(e) => setSelectedStateId(e.target.value)}
                className="w-full mt-1.5 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700 bg-white"
              >
                <option value="">Select State</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="district" className="block text-sm font-semibold text-slate-700">
                District
              </label>
              <select
                id="district"
                disabled={!selectedStateId}
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
                className="w-full mt-1.5 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700 bg-white disabled:opacity-50"
              >
                <option value="">Select District</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg text-sm shadow-sm transition-all disabled:opacity-50 inline-flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>

          </form>

        </div>

        {/* Achievements and Badges Grid */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center space-x-2">
            <span>🏆 Unlocked Badges & Milestones</span>
          </h2>
          <p className="text-xs text-slate-400 mb-6">Earn points, practice streaks, and perfect quiz scores to unlock achievements.</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {achievements.length > 0 ? (
              achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`p-4 border rounded-2xl flex flex-col justify-between items-center text-center transition-all ${ach.unlocked
                    ? 'bg-gradient-to-br from-white to-amber-50/20 border-amber-200 shadow-sm scale-100'
                    : 'bg-slate-50/50 border-slate-100 opacity-60'
                    }`}
                >
                  <div>
                    <span className="text-3xl block filter drop-shadow-sm mb-2">{ach.icon}</span>
                    <h4 className="font-extrabold text-slate-900 text-sm">{ach.name}</h4>
                    <p className="text-[10px] text-slate-450 mt-1 leading-normal">{ach.description}</p>
                  </div>

                  <div className="w-full mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-[9px] font-bold">
                    <span className="text-slate-400 uppercase tracking-wider">Criteria</span>
                    <span className={ach.unlocked ? 'text-amber-805' : 'text-slate-500'}>
                      {ach.unlocked ? 'Unlocked 🎉' : ach.unlockCriteria}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="sm:col-span-3 text-center py-6 text-slate-400 text-xs">
                Attempt more mock quizzes to build statistics and unlock achievements!
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
