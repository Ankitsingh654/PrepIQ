import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { UserAnalytics, ResultResponse, Quiz, LeaderboardEntry } from '../types';
import { useAuthStore } from '../store/authStore';
import { 
  BookOpen, HelpCircle, Award, Flame, Zap, 
  ChevronRight, Loader2, Play, Bell, Calendar,
  TrendingUp, Target, Compass, Sparkles, BookMarked, MailWarning, X
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, LineChart, Line
} from 'recharts';
import { motion } from 'framer-motion';

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<ResultResponse[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [currentAffairsList, setCurrentAffairsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New state variables for Phase 1 Transformation
  const [lang, setLang] = useState(localStorage.getItem('prepiq_lang') || 'en');
  const [aiCoachFeedback, setAiCoachFeedback] = useState<any | null>(null);
  const [streakFreezeCount, setStreakFreezeCount] = useState(user?.streakFreezeCount || 0);
  const [actionLoading, setActionLoading] = useState(false);

  // Active chart tab state
  const [activeChartTab, setActiveChartTab] = useState<'weekly' | 'monthly' | 'accuracy' | 'category'>('weekly');

  // Email verification banner
  const [verificationBannerDismissed, setVerificationBannerDismissed] = useState(
    () => localStorage.getItem('prepiq_verify_banner_dismissed') === 'true'
  );
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendVerifSuccess, setResendVerifSuccess] = useState(false);

  // Interactive Product States
  const [leaderboardTab, setLeaderboardTab] = useState<'top' | 'nearby'>('top');
  const [competitionStats, setCompetitionStats] = useState<any | null>(null);
  const [currentAffairsIdx, setCurrentAffairsIdx] = useState(0);
  const [tempDailyGoal, setTempDailyGoal] = useState(user?.dailyTargetQuestions || 15);
  const [editingTarget, setEditingTarget] = useState(false);
  const [newTargetVal, setNewTargetVal] = useState(user?.dailyTargetQuestions || 15);

  // Sync language changes dynamically
  useEffect(() => {
    const handleLangChange = () => {
      setLang(localStorage.getItem('prepiq_lang') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const saveDailyTarget = async () => {
    try {
      await api.put('/auth/profile', {
        fullName: user?.fullName,
        email: user?.email,
        dailyTargetQuestions: Number(newTargetVal)
      });
      setTempDailyGoal(Number(newTargetVal));
      setEditingTarget(false);
      if (analytics) {
        setAnalytics({ ...analytics, dailyTargetQuestions: Number(newTargetVal) });
      }
    } catch (err) {
      console.error("Failed to update daily target", err);
    }
  };

  const buyFreeze = async () => {
    setActionLoading(true);
    try {
      const res = await api.post('/auth/streak/freeze');
      setStreakFreezeCount(res.data.streakFreezeCount);
    } catch (err) {
      console.error("Failed to buy freeze", err);
    } finally {
      setActionLoading(false);
    }
  };

  const recoverStreak = async () => {
    setActionLoading(true);
    try {
      const res = await api.post('/auth/streak/recover');
      setStreakFreezeCount(res.data.streakFreezeCount);
      if (analytics) {
        setAnalytics({ ...analytics, dailyStreak: res.data.dailyStreak });
      }
    } catch (err) {
      console.error("Failed to recover streak", err);
    } finally {
      setActionLoading(false);
    }
  };

  // Fallback demo data for new users
  const demoWeeklyData = [
    { name: 'Mon', Score: 45 },
    { name: 'Tue', Score: 52 },
    { name: 'Wed', Score: 49 },
    { name: 'Thu', Score: 68 },
    { name: 'Fri', Score: 72 },
    { name: 'Sat', Score: 85 },
    { name: 'Sun', Score: 90 },
  ];

  const demoMonthlyData = [
    { name: 'Wk 1', AvgScore: 50 },
    { name: 'Wk 2', AvgScore: 65 },
    { name: 'Wk 3', AvgScore: 78 },
    { name: 'Wk 4', AvgScore: 84 },
  ];

  const demoAccuracyData = [
    { name: 'Test 1', Accuracy: 60 },
    { name: 'Test 2', Accuracy: 70 },
    { name: 'Test 3', Accuracy: 68 },
    { name: 'Test 4', Accuracy: 82 },
  ];

  const demoCategoryData = [
    { name: 'SSC CGL', Attempts: 8 },
    { name: 'Banking PO', Attempts: 5 },
    { name: 'Railway', Attempts: 12 },
    { name: 'UPSC CSE', Attempts: 3 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, resultsRes, quizzesRes, leaderboardRes, caRes, compRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/results/my'),
          api.get('/quizzes/recommendations'),
          api.get('/leaderboard', { params: { type: 'ALL_TIME' } }),
          api.get('/current-affairs', { params: { stateId: user?.stateId } }),
          api.get('/leaderboard/competition')
        ]);
        setAnalytics(analyticsRes.data);
        const attempts = resultsRes.data;
        setRecentAttempts(attempts.slice(0, 4));
        setQuizzes(quizzesRes.data.slice(0, 3));
        setLeaderboard(leaderboardRes.data.slice(0, 5));
        setCurrentAffairsList(caRes.data || []);
        setCompetitionStats(compRes.data);
        setTempDailyGoal(analyticsRes.data.dailyTargetQuestions || 15);
        setNewTargetVal(analyticsRes.data.dailyTargetQuestions || 15);
        
        if (attempts && attempts.length > 0) {
          const latestId = attempts[0].id;
          try {
            const coachRes = await api.get(`/results/${latestId}/ai-coach`);
            setAiCoachFeedback(coachRes.data);
          } catch (err) {
            console.log("No AI coach report yet or failed to fetch", err);
          }
        }
      } catch (e) {
        console.error("Error loading dashboard data", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.stateId]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
          <p className="mt-4 text-slate-500 font-semibold text-sm">Assembling your preparation desk...</p>
        </div>
        <Footer />
      </div>
    );
  }

  // Find User's Rank in Leaderboard
  const nationalRank = analytics?.nationalRank && analytics.nationalRank > 0 ? `#${analytics.nationalRank}` : "N/A";
  const stateRank = analytics?.stateRank && analytics.stateRank > 0 ? `#${analytics.stateRank}` : "N/A";
  const districtRank = analytics?.districtRank && analytics.districtRank > 0 ? `#${analytics.districtRank}` : "N/A";
  const stateName = analytics?.stateName || user?.stateName || "State";
  const districtName = analytics?.districtName || user?.districtName || "District";

  const getRankBadge = (rankStr: string) => {
    if (!rankStr || rankStr === 'N/A') return { text: 'Aspirant', color: 'bg-slate-100 text-slate-500 border border-slate-200' };
    const rank = parseInt(rankStr.replace('#', ''));
    if (isNaN(rank)) return { text: 'Aspirant', color: 'bg-slate-100 text-slate-500 border border-slate-200' };
    if (rank === 1) return { text: '🥇 Champ', color: 'bg-amber-100 text-amber-800 border border-amber-200' };
    if (rank === 2) return { text: '🥈 Runner-up', color: 'bg-slate-100 text-slate-700 border border-slate-200' };
    if (rank === 3) return { text: '🥉 Top 3', color: 'bg-orange-50 text-orange-700 border border-orange-200' };
    if (rank <= 10) return { text: '🏆 Top 10', color: 'bg-indigo-50 text-indigo-700 border border-indigo-150' };
    if (rank <= 50) return { text: '⭐ Top 50', color: 'bg-sky-50 text-sky-700 border border-sky-155' };
    return { text: '🎓 Aspirant', color: 'bg-slate-50 text-slate-550 border border-slate-150' };
  };

  const nationalBadge = getRankBadge(nationalRank);
  const stateBadge = getRankBadge(stateRank);
  const districtBadge = getRankBadge(districtRank);
  const cumulativeScore = recentAttempts.reduce((sum, r) => sum + r.score, 0);

  // Format Recharts progress data
  const hasAttempts = recentAttempts.length > 0;
  const hasWeeklyProgress = analytics?.weeklyProgress && Object.keys(analytics.weeklyProgress).length > 0;
  const hasMonthlyProgress = analytics?.monthlyProgress && Object.keys(analytics.monthlyProgress).length > 0;
  const hasCategoryWise = analytics?.categoryWiseQuizzes && Object.keys(analytics.categoryWiseQuizzes).length > 0;

  const weeklyData = hasWeeklyProgress 
    ? Object.entries(analytics!.weeklyProgress).map(([day, score]) => ({ name: day, Score: Math.round(score * 10) / 10 }))
    : demoWeeklyData;

  const monthlyData = hasMonthlyProgress
    ? Object.entries(analytics!.monthlyProgress).map(([week, score]) => ({ name: week, AvgScore: Math.round(score * 10) / 10 }))
    : demoMonthlyData;

  const accuracyData = hasAttempts
    ? recentAttempts.slice().reverse().map((r, idx) => ({ name: `Test ${idx + 1}`, Accuracy: Math.round(r.accuracy) }))
    : demoAccuracyData;

  const categoryData = hasCategoryWise
    ? Object.entries(analytics!.categoryWiseQuizzes).map(([cat, count]) => ({ name: cat, Attempts: count }))
    : demoCategoryData;

  const isDemo = !hasAttempts && !hasWeeklyProgress && !hasMonthlyProgress && !hasCategoryWise;

  const strongChapters = analytics?.strongTopics && analytics.strongTopics.length > 0
    ? analytics.strongTopics.map(t => ({ name: t, accuracy: 82 }))
    : [
        { name: 'Quantitative Aptitude', accuracy: 85 },
        { name: 'General Science', accuracy: 78 }
      ];

  const weakChapters = analytics?.weakTopics && analytics.weakTopics.length > 0
    ? analytics.weakTopics.map(t => ({ name: t, accuracy: 48 }))
    : [
        { name: 'English Vocabulary', accuracy: 48 },
        { name: 'Logical Reasoning', accuracy: 42 }
      ];

  // Exam Categories details with mock numbers
  const examCategories = [
    { name: 'SSC CGL', questions: '15,000+', mocks: 145, progress: Math.round(analytics?.examReadiness?.['SSC'] || 35), color: 'from-blue-500 to-indigo-650' },
    { name: 'SSC CHSL', questions: '10,000+', mocks: 95, progress: Math.round(analytics?.examReadiness?.['SSC'] || 35), color: 'from-cyan-500 to-blue-600' },
    { name: 'Railway NTPC', questions: '12,000+', mocks: 80, progress: Math.round(analytics?.examReadiness?.['Railway'] || 45), color: 'from-emerald-500 to-teal-600' },
    { name: 'Banking PO', questions: '18,000+', mocks: 120, progress: Math.round(analytics?.examReadiness?.['Banking'] || 25), color: 'from-purple-500 to-indigo-600' },
    { name: 'Banking Clerk', questions: '14,000+', mocks: 85, progress: Math.round(analytics?.examReadiness?.['Banking'] || 25), color: 'from-violet-500 to-fuchsia-600' },
    { name: 'UPSC', questions: '20,000+', mocks: 210, progress: Math.round(analytics?.examReadiness?.['UPSC'] || 15), color: 'from-amber-500 to-orange-600' },
    { name: 'BPSC', questions: '8,000+', mocks: 60, progress: 50, color: 'from-orange-500 to-red-650' },
    { name: 'Current Affairs', questions: '5,000+', mocks: 50, progress: 85, color: 'from-pink-500 to-rose-600' },
  ];

  // Dummy current affairs quiz details for Section 2
  const caQuizId = quizzes.find(q => (q.categoryName ?? "").toLowerCase().includes('current'))?.id || 3;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Email Verification Banner ── */}
        {!user?.emailVerified && !verificationBannerDismissed && (
          <div className="mb-6 flex items-start justify-between gap-4 px-5 py-4 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-600 shrink-0">
                <MailWarning className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-800">Please verify your email address</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  We sent a verification link to <strong>{user?.email}</strong>. Click it to unlock full PrepIQ access.
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <Link
                    to="/verify-email"
                    className="text-xs font-semibold text-amber-800 underline hover:text-amber-900"
                  >
                    Open Verify Page
                  </Link>
                  <button
                    disabled={resendingVerification || resendVerifSuccess}
                    onClick={async () => {
                      setResendingVerification(true);
                      try {
                        await api.post(`/auth/resend-verification?email=${encodeURIComponent(user?.email ?? '')}`);
                        setResendVerifSuccess(true);
                      } catch {/* ignore */} finally {
                        setResendingVerification(false);
                      }
                    }}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-900 disabled:opacity-50"
                  >
                    {resendVerifSuccess ? '✓ Email sent!' : resendingVerification ? 'Sending…' : 'Resend Email'}
                  </button>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.setItem('prepiq_verify_banner_dismissed', 'true');
                setVerificationBannerDismissed(true);
              }}
              className="text-amber-400 hover:text-amber-600 transition-colors shrink-0 mt-0.5"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl overflow-hidden mb-10 border border-slate-800">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/10 rounded-full filter blur-3xl translate-x-12 -translate-y-12"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/10 rounded-full filter blur-2xl -translate-x-12 translate-y-12"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4 text-left">
              <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary-500/20 border border-primary-500/30 text-primary-300 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'प्रीमियम तैयारी सुइट' : 'Premium Aspirant Suite'}</span>
              </span>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                {lang === 'hi' ? (
                  <>स्मार्ट प्रैक्टिस के साथ <br /> SSC, रेलवे, बैंकिंग और UPSC क्रैक करें</>
                ) : (
                  <>Crack SSC, Railway, Banking & UPSC <br /> with <span className="bg-gradient-to-r from-primary-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">Smart Practice</span></>
                )}
              </h1>
              
              <p className="text-slate-300 text-sm sm:text-base max-w-2xl font-medium leading-relaxed">
                {lang === 'hi' ? 'रोजाना अभ्यास करें, प्रदर्शन को ट्रैक करें और अपनी रैंक में सुधार करें।' : 'Practice daily, track performance, and improve your rank.'}
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => navigate('/quizzes')}
                  className="px-6 py-3.5 bg-primary-650 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-900/30 transition-all hover:scale-105 inline-flex items-center space-x-2 text-sm"
                >
                  <span>{lang === 'hi' ? 'प्रैक्टिस शुरू करें' : 'Start Practice'}</span>
                  <Play className="w-4 h-4 fill-white" />
                </button>
                <Link
                  to={`/quiz/${caQuizId}`}
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl border border-white/20 transition-all text-sm inline-flex items-center space-x-2"
                >
                  <span>{lang === 'hi' ? 'डेली क्विज दें' : 'Attempt Daily Quiz'}</span>
                  <Calendar className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Quick Hero Aggregates */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm grid grid-cols-3 lg:grid-cols-1 gap-6 divide-x lg:divide-x-0 lg:divide-y divide-white/10 text-center lg:text-left">
              <div className="lg:pb-4 lg:pl-0 pl-2">
                <p className="text-2xl lg:text-3xl font-extrabold text-white">45,000+</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{lang === 'hi' ? 'उपलब्ध प्रश्न' : 'Questions Available'}</p>
              </div>
              <div className="lg:py-4 lg:pl-0 pl-4">
                <p className="text-2xl lg:text-3xl font-extrabold text-primary-400">850+</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{lang === 'hi' ? 'मॉक टेस्ट' : 'Mock Exams'}</p>
              </div>
              <div className="lg:pt-4 lg:pl-0 pl-4">
                <p className="text-2xl lg:text-3xl font-extrabold text-emerald-400">25,480</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{lang === 'hi' ? 'सक्रिय छात्र' : 'Active Aspirants'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2 COLUMN CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: PRIMARY WORKSPACE (SPAN 2) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* SECTION 2: DAILY CHALLENGE SECTION */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full filter blur-xl"></div>
              
              <div className="flex items-center space-x-4">
                <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center animate-pulse">
                  <Flame className="w-8 h-8 fill-amber-500" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                      {lang === 'hi' ? 'डेली चैलेंज' : 'Daily Challenge'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{lang === 'hi' ? 'डबल पॉइंट्स जीतें!' : 'Earn double points!'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{lang === 'hi' ? '🔥 दैनिक करंट अफेयर्स क्विज़' : '🔥 Daily Current Affairs Quiz'}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{lang === 'hi' ? 'देश और दुनिया की खबरों पर अपडेट रहने के लिए 5 मिनट का मॉक टेस्ट।' : 'Quick 5 mins mock test to stay sharp on world news.'}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right border-r pr-6 border-slate-100 hidden sm:block">
                  <p className="text-sm font-bold text-slate-700">{lang === 'hi' ? '10 प्रश्न' : '10 Questions'}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'hi' ? '5 मिनट सीमा' : '5 Mins limit'}</p>
                </div>

                <div className="flex items-center space-x-4">
                  <Link
                    to={`/quiz/${caQuizId}`}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-805 text-white font-bold rounded-xl text-xs shadow-sm transition-all"
                  >
                    {lang === 'hi' ? 'चैलेंज दें' : 'Attempt Challenge'}
                  </Link>

                  <div className="flex items-center space-x-1.5 bg-amber-50 px-3 py-2 rounded-xl border border-amber-100/50">
                    <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-black text-amber-800">{analytics?.dailyStreak || 0}{lang === 'hi' ? 'd Streak' : 'd Streak'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* DAILY STUDY GOAL TRACKER */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col sm:flex-row justify-between items-center gap-6">
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <div className="p-3.5 bg-primary-50 text-primary-650 rounded-2xl flex items-center justify-center shrink-0">
                  <Target className="w-8 h-8 text-primary-600" />
                </div>
                <div className="w-full">
                  <div className="flex justify-between items-center">
                    <span className="px-2 py-0.5 rounded bg-primary-100 text-primary-850 text-[10px] font-bold uppercase tracking-wider">
                      Daily Study Goal
                    </span>
                    {editingTarget ? (
                      <div className="flex items-center space-x-1">
                        <input
                          type="number"
                          value={newTargetVal}
                          onChange={(e) => setNewTargetVal(Number(e.target.value))}
                          className="w-14 px-1.5 py-0.5 border border-slate-200 rounded text-xs focus:outline-none"
                        />
                        <button
                          onClick={saveDailyTarget}
                          className="px-2 py-0.5 bg-primary-600 text-white rounded text-[10px] font-bold"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => { setEditingTarget(false); setNewTargetVal(tempDailyGoal); }}
                          className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Target: {tempDailyGoal} Qs</span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1.5">
                    Progress: {analytics?.questionsAttemptedToday || 0} / {tempDailyGoal} Questions Solved
                  </h3>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-2.5 overflow-hidden">
                    <div 
                      className="h-full bg-primary-600 rounded-full transition-all duration-350"
                      style={{ width: `${Math.min(100, ((analytics?.questionsAttemptedToday || 0) / tempDailyGoal) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                {!editingTarget && (
                  <button
                    onClick={() => { setEditingTarget(true); setNewTargetVal(tempDailyGoal); }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-805 text-white font-bold rounded-xl text-xs transition-all"
                  >
                    Adjust Target
                  </button>
                )}
                {(analytics?.questionsAttemptedToday || 0) >= tempDailyGoal ? (
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl flex items-center space-x-1 shrink-0">
                    <span>🎉 Completed!</span>
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl shrink-0">
                    In Progress
                  </span>
                )}
              </div>
            </div>

            {/* EXAM READINESS SCORE INDEX */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-indigo-650" />
                <span>Exam Readiness Score Index</span>
              </h3>
              <p className="text-xs text-slate-450 mb-5">Calculated based on average test scores, accuracy, and practice persistence metrics.</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['SSC', 'Banking', 'Railway', 'UPSC'].map((exam) => {
                  const readiness = analytics?.examReadiness?.[exam] || (exam === 'SSC' ? 35 : exam === 'Banking' ? 25 : exam === 'Railway' ? 45 : 15);
                  let color = 'bg-primary-605';
                  if (readiness >= 75) color = 'bg-emerald-500';
                  else if (readiness >= 50) color = 'bg-amber-500';
                  else color = 'bg-red-500';

                  return (
                    <div key={exam} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/20 flex flex-col justify-between">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-slate-800 text-xs">{exam}</span>
                        <span className="font-black text-slate-950 text-sm">{Math.round(readiness)}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${readiness}%` }} />
                      </div>
                      <p className="text-[8px] text-slate-400 font-extrabold uppercase mt-2">
                        {readiness >= 75 ? '🔥 Exam Ready' : readiness >= 50 ? '⚡ Good Progress' : '⏳ Practice Needed'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 3: STATISTICS CARDS */}
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-primary-650" />
                <span>{lang === 'hi' ? 'प्रदर्शन की मुख्य विशेषताएं' : 'Performance Highlights'}</span>
              </h2>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                
                {/* Solved */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-start space-x-4 group">
                  <div className="p-3 bg-primary-50 rounded-xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">{analytics?.totalQuestionsAttempted || 0}</p>
                    <p className="text-xs text-slate-455 font-bold uppercase mt-1">{lang === 'hi' ? 'हल किए गए प्रश्न' : 'Questions Solved'}</p>
                  </div>
                </div>

                {/* Accuracy */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-start space-x-4 group">
                  <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">
                      {analytics?.accuracyPercentage ? `${Math.round(analytics.accuracyPercentage)}%` : '0%'}
                    </p>
                    <p className="text-xs text-slate-455 font-bold uppercase mt-1">{lang === 'hi' ? 'सटीकता' : 'Accuracy'}</p>
                  </div>
                </div>

                {/* Rank Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-start space-x-4 group col-span-1 md:col-span-2 lg:col-span-1">
                  <div className="p-3 bg-amber-50 rounded-xl text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="w-full">
                    <h4 className="text-xs font-bold text-slate-450 uppercase mb-2">{lang === 'hi' ? 'मेरी रैंकिंग' : 'My Rankings'}</h4>
                    <div className="space-y-1.5 text-sm font-semibold">
                      <div className="flex justify-between border-b border-slate-100 pb-1.5 items-center">
                        <span className="text-slate-600 flex items-center">🇮🇳 {lang === 'hi' ? 'अखिल भारतीय रैंक' : 'India Rank'}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${nationalBadge.color}`}>
                            {nationalBadge.text}
                          </span>
                          <span className="text-slate-900 font-extrabold">{nationalRank}</span>
                        </div>
                      </div>
                      <div 
                        className="flex flex-col border-b border-slate-100 pb-1.5 cursor-pointer hover:text-primary-600 transition-colors group/item"
                        onClick={() => navigate('/state-dashboard')}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-slate-600 flex items-center">📍 {stateName} {lang === 'hi' ? 'रैंक' : 'Rank'}</span>
                          <div className="flex items-center space-x-2">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${stateBadge.color}`}>
                              {stateBadge.text}
                            </span>
                            <span className="text-slate-900 font-extrabold flex items-center group-hover/item:underline">
                              {stateRank}
                              <ChevronRight className="w-3.5 h-3.5 ml-0.5 text-slate-400 group-hover/item:translate-x-0.5 transition-transform" />
                            </span>
                          </div>
                        </div>
                        {competitionStats?.statePointsToNext > 0 && (
                          <span className="text-[9px] text-slate-400 font-bold self-start mt-0.5">
                            🛡️ {competitionStats.statePointsToNext} pts needed for next rank
                          </span>
                        )}
                      </div>
                      <div 
                        className="flex flex-col cursor-pointer hover:text-primary-600 transition-colors group/item"
                        onClick={() => navigate('/district-dashboard')}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-slate-600 flex items-center">🏙️ {districtName} {lang === 'hi' ? 'रैंक' : 'Rank'}</span>
                          <div className="flex items-center space-x-2">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${districtBadge.color}`}>
                              {districtBadge.text}
                            </span>
                            <span className="text-slate-900 font-extrabold flex items-center group-hover/item:underline">
                              {districtRank}
                              <ChevronRight className="w-3.5 h-3.5 ml-0.5 text-slate-400 group-hover/item:translate-x-0.5 transition-transform" />
                            </span>
                          </div>
                        </div>
                        {competitionStats?.districtPointsToNext > 0 && (
                          <span className="text-[9px] text-slate-400 font-bold self-start mt-0.5">
                            🏙️ {competitionStats.districtPointsToNext} pts needed for next rank
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Streak */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-start space-x-4 group">
                  <div className="p-3 bg-red-50 rounded-xl text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">{analytics?.dailyStreak || 0} {lang === 'hi' ? 'दिन' : 'Days'}</p>
                    <p className="text-xs text-slate-455 font-bold uppercase mt-1">{lang === 'hi' ? 'प्रैक्टिस Streak' : 'Practice Streak'}</p>
                  </div>
                </div>

                {/* Mocks */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-start space-x-4 group">
                  <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">{analytics?.totalQuizzesAttempted || 0}</p>
                    <p className="text-xs text-slate-455 font-bold uppercase mt-1">{lang === 'hi' ? 'दिए गए मॉक' : 'Mocks Attempted'}</p>
                  </div>
                </div>

                {/* Total Score */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] flex items-start space-x-4 group">
                  <div className="p-3 bg-purple-50 rounded-xl text-purple-650 group-hover:bg-purple-650 group-hover:text-white transition-colors">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-slate-900">{Math.round(cumulativeScore * 10) / 10}</p>
                    <p className="text-xs text-slate-455 font-bold uppercase mt-1">{lang === 'hi' ? 'कुल स्कोर' : 'Total Score'}</p>
                  </div>
                </div>

              </div>
            </div>

            {/* AI COACH WIDGET */}
            {aiCoachFeedback && (
              <div className="bg-gradient-to-br from-indigo-50 via-white to-blue-50/50 border border-indigo-100 rounded-3xl p-6 shadow-sm relative overflow-hidden mb-8">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full filter blur-xl"></div>
                <div className="flex items-center space-x-2.5 mb-4">
                  <Sparkles className="w-5 h-5 text-indigo-650 animate-pulse" />
                  <h3 className="text-lg font-black bg-gradient-to-r from-indigo-900 to-primary-755 bg-clip-text text-transparent">
                    {lang === 'hi' ? '🧠 PrepIQ एआई कोच रिपोर्ट' : '🧠 PrepIQ AI Coach Corner'}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-850 font-bold text-[9px] uppercase tracking-wider animate-bounce">
                    {lang === 'hi' ? 'ताज़ा विश्लेषण' : 'Latest Insights'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-emerald-600 uppercase">💡 Strengths</h4>
                        <p className="text-slate-700 text-xs font-semibold mt-1 bg-emerald-50/20 p-2 rounded-lg border border-emerald-100">{aiCoachFeedback.strengths || "Good focus and accuracy on attempted topics."}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-red-500 uppercase">⚠️ Weaknesses</h4>
                        <p className="text-slate-700 text-xs font-semibold mt-1 bg-red-50/20 p-2 rounded-lg border border-red-100">{aiCoachFeedback.weaknesses || "Time management and formulas review needed."}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase">{lang === 'hi' ? 'कमजोर विषयों की पहचान' : 'Weakness Detection'}</h4>
                      <p className="text-slate-700 text-sm font-semibold mt-1">{aiCoachFeedback.weakSubjectDetection}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase">{lang === 'hi' ? 'सुधार के सुझाव' : 'Actionable Advice'}</h4>
                      <p className="text-slate-700 text-sm font-medium mt-1 leading-relaxed">{aiCoachFeedback.improvementSuggestions}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase">{lang === 'hi' ? '3-दिवसीय अध्ययन योजना' : '3-Day Study Plan'}</h4>
                      <p className="text-slate-700 text-xs mt-1 bg-white/60 p-2.5 rounded-xl border border-indigo-50 font-semibold italic">{aiCoachFeedback.studyPlan}</p>
                    </div>
                    {aiCoachFeedback.recommendedQuizzes && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-650 uppercase">🎯 Recommended Revision Topics</h4>
                        <p className="text-slate-700 text-xs font-semibold mt-1 bg-indigo-50/30 p-2 rounded-lg border border-indigo-100">{aiCoachFeedback.recommendedQuizzes}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-white/80 backdrop-blur-sm border border-indigo-50 rounded-2xl p-5 flex flex-col justify-between items-center text-center">
                    <div>
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">{lang === 'hi' ? 'परीक्षा में चयन संभावना' : 'Selection Probability'}</p>
                      <p className="text-4xl font-black text-indigo-950 mt-2">{Math.round(aiCoachFeedback.selectionProbabilityScore)}%</p>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500 rounded-full" 
                          style={{ width: `${aiCoachFeedback.selectionProbabilityScore}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-450 mt-2 font-medium">
                        {aiCoachFeedback.selectionProbabilityScore >= 70 
                          ? (lang === 'hi' ? '👍 शानदार तैयारी! कटऑफ क्लियर होने की उच्च संभावना।' : '👍 On track to clear cutoffs!')
                          : (lang === 'hi' ? '⚠️ थोड़ा और अभ्यास चाहिए।' : '⚠️ Needs focus to clear cutoffs')}
                      </p>
                    </div>

                    {aiCoachFeedback.recommendedQuizId && (
                      <button
                        onClick={() => navigate(`/quiz/${aiCoachFeedback.recommendedQuizId}`)}
                        className="w-full mt-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center space-x-1.5"
                      >
                        <span>{lang === 'hi' ? 'सुझाया गया अगला क्विज़' : 'Recommended Next Quiz'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 4: EXAM CATEGORIES */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
                  <Compass className="w-5 h-5 text-indigo-600" />
                  <span>Choose Your Target Exam</span>
                </h2>
                <Link to="/quizzes" className="text-xs font-bold text-primary-600 hover:underline">
                  Browse All 10+ Exams
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {examCategories.map((exam) => (
                  <div
                    key={exam.name}
                    onClick={() => navigate('/quizzes')}
                    className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all hover:scale-[1.02] cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${exam.color} text-white flex items-center justify-center font-bold text-xs shadow-sm`}>
                        {exam.name.slice(0,2)}
                      </div>
                      <h4 className="font-extrabold text-slate-900 mt-3 group-hover:text-primary-650 transition-colors text-sm">
                        {exam.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                        {exam.questions} Qs &bull; {exam.mocks} Tests
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 mb-1">
                        <span>PREPARATION PROGRESS</span>
                        <span>{exam.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${exam.color} rounded-full`}
                          style={{ width: `${exam.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 5: RECOMMENDED MOCK TESTS */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <span>High-Yield Practice Mocks</span>
                </h2>
                <Link to="/quizzes" className="text-xs font-bold text-primary-600 hover:underline">
                  Explore Full Catalog &rarr;
                </Link>
              </div>

              <div className="space-y-4">
                {quizzes.map((quiz) => {
                  const estScore = quiz.questionCount * quiz.positiveMarks * 0.75; // Mock estimation logic
                  return (
                    <div
                      key={quiz.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.005] flex flex-col sm:flex-row justify-between sm:items-center gap-4 relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-650"></div>
                      
                      <div className="pl-2">
                        <div className="flex items-center space-x-2.5">
                          <span className="px-2 py-0.5 rounded bg-primary-50 text-primary-750 font-bold text-[10px] border border-primary-100">
                            {quiz.categoryName}
                          </span>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                            quiz.difficulty === 'EASY' ? 'bg-emerald-50 text-emerald-700' :
                            quiz.difficulty === 'MEDIUM' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {quiz.difficulty}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-slate-950 text-base mt-2">{quiz.title}</h4>
                        <p className="text-xs text-slate-455 mt-1 line-clamp-1">
                          {quiz.description || "Fully timed mock mirroring latest blueprints."}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 sm:border-l sm:border-slate-100 sm:pl-6 shrink-0">
                        <div className="text-left sm:text-right text-xs text-slate-500">
                          <p className="font-bold">{quiz.questionCount} Questions &bull; {quiz.durationMinutes} Mins</p>
                          <div className="flex flex-col sm:items-end text-[10px] mt-1 text-slate-400 font-medium">
                            <span>Attempts: <span className="font-semibold text-slate-700">12,450+ students</span></span>
                            <span>Estimated Score: <span className="font-bold text-slate-800">{Math.round(estScore)} Pts</span></span>
                          </div>
                        </div>
                        
                        <Link
                          to={`/quiz/${quiz.id}`}
                          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-xs shadow-sm hover:shadow shadow-primary-100 transition-all flex items-center space-x-1.5"
                        >
                          <span>Solve Now</span>
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 6: PERFORMANCE ANALYTICS */}
            <div className="bg-white border border-slate-205 rounded-3xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Diagnostic Analytics Center</h3>
                  <p className="text-xs text-slate-400">Review detailed progression charts tracking points and accuracy.</p>
                </div>
                
                {/* Switcher Tab Controls */}
                <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-150 shrink-0 self-start sm:self-auto text-xs">
                  <button
                    onClick={() => setActiveChartTab('weekly')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      activeChartTab === 'weekly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Weekly
                  </button>
                  <button
                    onClick={() => setActiveChartTab('monthly')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      activeChartTab === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setActiveChartTab('accuracy')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      activeChartTab === 'accuracy' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Accuracy
                  </button>
                  <button
                    onClick={() => setActiveChartTab('category')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      activeChartTab === 'category' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Category Performance
                  </button>
                </div>
              </div>

              {/* Chart container */}
              <div className="h-64">
                {activeChartTab === 'weekly' && (
                  weeklyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyData}>
                        <defs>
                          <linearGradient id="colorWeekly" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="Score" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorWeekly)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">No scores submitted this week.</div>
                  )
                )}

                {activeChartTab === 'monthly' && (
                  monthlyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="AvgScore" fill="#0EA5E9" radius={[4, 4, 0, 0]} barSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">No records for monthly charts.</div>
                  )
                )}

                {activeChartTab === 'accuracy' && (
                  accuracyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={accuracyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="Accuracy" stroke="#22C55E" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">No test result entries.</div>
                  )
                )}

                {activeChartTab === 'category' && (
                  categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="Attempts" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm">No category records. Try solving a mock quiz!</div>
                  )
                )}
              </div>
            </div>

            {/* SECTION 10: WEAK & STRONG SUBJECT DIAGNOSTICS */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center space-x-2">
                <Target className="w-5 h-5 text-primary-650" />
                <span>Diagnostics: Subject Performance Analysis</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Strong Subjects */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-4 flex items-center space-x-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                    <span>Strong Chapters (Above 70% Accuracy)</span>
                  </h4>
                  
                  <div className="space-y-4">
                    {strongChapters.map((topic) => (
                      <div key={topic.name}>
                        <div className="flex justify-between text-xs text-slate-655 font-bold mb-1">
                          <span>{topic.name}</span>
                          <span className="text-emerald-700">{topic.accuracy}% Avg Accuracy</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${topic.accuracy}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weak Subjects */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-red-500 mb-4 flex items-center space-x-1">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    <span>Weak Chapters (Needs practice)</span>
                  </h4>

                  <div className="space-y-4">
                    {weakChapters.map((topic) => (
                      <div key={topic.name}>
                        <div className="flex justify-between text-xs text-slate-655 font-bold mb-1">
                          <span>{topic.name}</span>
                          <span className="text-red-650">{topic.accuracy}% Avg Accuracy</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${topic.accuracy}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: SIDEBAR WIDGETS (SPAN 1) */}
          <div className="space-y-8">
            
            {/* STREAK & FREEZE MANAGER */}
            <div className="bg-white border border-slate-205 rounded-3xl p-6 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-sm pb-3 border-b border-slate-100 mb-4 flex items-center space-x-2">
                <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
                <span>{lang === 'hi' ? 'Streak और शील्ड स्टेशन' : 'Streak & Freeze Station'}</span>
              </h3>
              
              <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                    <Flame className="w-6 h-6 text-amber-500 fill-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-800">{analytics?.dailyStreak || 0} {lang === 'hi' ? 'दिन' : 'Days'}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'hi' ? 'सक्रिय Streak' : 'Active Streak'}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-black text-indigo-950">🛡️ {streakFreezeCount}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'hi' ? 'फ्रीज शील्ड' : 'Streak Freezes'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  onClick={buyFreeze}
                  disabled={actionLoading}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-200 transition-all active:scale-95 disabled:opacity-50"
                >
                  {lang === 'hi' ? 'शील्ड खरीदें 🛡️' : 'Get Freeze 🛡️'}
                </button>
                <button
                  onClick={recoverStreak}
                  disabled={actionLoading || streakFreezeCount === 0}
                  className="py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-50"
                >
                  {lang === 'hi' ? 'Streak बचाएं' : 'Recover Streak'}
                </button>
              </div>
            </div>

            {/* SECTION 9: NOTIFICATIONS PANEL */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-primary-600 shrink-0" />
                  <span>Updates & Notifications</span>
                </h3>
                <span className="flex h-2 w-2 rounded-full bg-primary-650 animate-ping"></span>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="w-2 h-2 rounded-full bg-primary-600 shrink-0 mt-1.5"></span>
                  <div>
                    <p className="font-bold text-slate-800">New Mock Test Added</p>
                    <p className="text-slate-450 mt-0.5">Attempt UPSC CSAT Mock Test 12 now.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5"></span>
                  <div>
                    <p className="font-bold text-slate-800">SSC CGL Quiz Updated</p>
                    <p className="text-slate-450 mt-0.5">Revision sheet for General Science is now online.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5"></span>
                  <div>
                    <p className="font-bold text-slate-800">Current Affairs Available</p>
                    <p className="text-slate-450 mt-0.5">Attempt Current Affairs Weekly Quiz - June sheet.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 7: LEADERBOARD WIDGET */}
            <div className="bg-white border border-slate-205 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
                  <Award className="w-4 h-4 text-indigo-650 shrink-0" />
                  <span>State Rankings</span>
                </h3>
                <Link to="/leaderboard" className="text-[10px] font-bold text-primary-650 hover:underline">
                  Full Board
                </Link>
              </div>

              {/* Sub-tab Toggle */}
              <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-150 text-[10px] font-bold mb-4">
                <button
                  onClick={() => setLeaderboardTab('top')}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    leaderboardTab === 'top' ? 'bg-white text-slate-950 shadow-sm border border-slate-100' : 'text-slate-500'
                  }`}
                >
                  Top 5 Rankers
                </button>
                <button
                  onClick={() => setLeaderboardTab('nearby')}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    leaderboardTab === 'nearby' ? 'bg-white text-slate-950 shadow-sm border border-slate-100' : 'text-slate-500'
                  }`}
                >
                  Nearby Competitors
                </button>
              </div>

              <div className="space-y-3.5">
                {(leaderboardTab === 'top' ? leaderboard : (competitionStats?.nearbyCompetitors || [])).map((entry: any, index: number) => {
                  const isSelf = user?.username === entry.username;
                  return (
                    <div
                      key={entry.username}
                      className={`flex justify-between items-center p-2.5 rounded-xl transition-all ${
                        isSelf ? 'bg-primary-50 border border-primary-100/50' : 'hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`w-6 h-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 ${
                          isSelf ? 'bg-primary-600 text-white' :
                          index === 0 && leaderboardTab === 'top' ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 && leaderboardTab === 'top' ? 'bg-slate-100 text-slate-700' :
                          index === 2 && leaderboardTab === 'top' ? 'bg-orange-55 text-orange-700' : 'bg-slate-50 text-slate-500'
                        }`}>
                          {entry.rankPosition}
                        </span>
                        <div>
                          <p className={`text-xs font-bold ${isSelf ? 'text-primary-850' : 'text-slate-800'}`}>
                            {entry.fullName}
                          </p>
                          <p className="text-[10px] text-slate-400">@{entry.username}</p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">
                        {Math.round(entry.score)} Pts
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 8: CURRENT AFFAIRS SECTION */}
            <div className="bg-white border border-slate-205 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Current Affairs Digest</span>
                </h3>
                <Link to="/state-current-affairs" className="text-[10px] font-bold text-primary-650 hover:underline">
                  View All
                </Link>
              </div>

              {currentAffairsList.length > 0 ? (
                <div className="space-y-4">
                  {/* Revision Card */}
                  <div className="p-4 border border-indigo-50 bg-gradient-to-br from-white to-slate-50/50 rounded-2xl relative shadow-sm min-h-[140px] flex flex-col justify-between">
                    <span className="absolute top-3 right-3 text-[9px] font-extrabold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full uppercase">
                      Card {currentAffairsIdx + 1} of {currentAffairsList.length}
                    </span>
                    <div>
                      <p className="font-extrabold text-slate-905 text-xs pr-16">{currentAffairsList[currentAffairsIdx].title}</p>
                      <p className="text-slate-600 text-xs mt-2.5 leading-relaxed line-clamp-4">{currentAffairsList[currentAffairsIdx].content}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 mt-3 block font-bold">
                      {new Date(currentAffairsList[currentAffairsIdx].publishedDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </span>
                  </div>
                  
                  {/* Navigation controls */}
                  <div className="flex justify-between items-center text-xs font-bold">
                    <button
                      disabled={currentAffairsIdx === 0}
                      onClick={() => setCurrentAffairsIdx(p => p - 1)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 rounded-lg transition-all"
                    >
                      &larr; Prev Card
                    </button>
                    <button
                      disabled={currentAffairsIdx === currentAffairsList.length - 1}
                      onClick={() => setCurrentAffairsIdx(p => p + 1)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 rounded-lg transition-all"
                    >
                      Next Card &rarr;
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-center py-4 text-xs font-medium">No recent current affairs found for {stateName}.</p>
              )}

              {/* Weekly Challenge Banner */}
              <div className="mt-4 p-4 bg-emerald-50/60 border border-emerald-100 rounded-2xl flex flex-col justify-between gap-3 text-xs">
                <div>
                  <p className="font-extrabold text-emerald-900 flex items-center space-x-1">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Weekly Current Affairs Challenge</span>
                  </p>
                  <p className="text-slate-600 text-[10px] mt-1">Test your weekly retention with a quick timed mock and earn double points!</p>
                </div>
                <Link
                  to={`/quiz/${caQuizId}`}
                  className="w-full text-center py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px] transition-colors"
                >
                  Start Weekly Challenge
                </Link>
              </div>
            </div>

            {/* SECTION 11: RECENT ACTIVITIES */}
            <div className="bg-white border border-slate-205 rounded-3xl p-6 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-sm pb-3 border-b border-slate-100 mb-4 flex items-center space-x-2">
                <BookMarked className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Recent Activities</span>
              </h3>

              <div className="space-y-4">
                {recentAttempts.length > 0 ? (
                  recentAttempts.map((result) => (
                    <div
                      key={result.id}
                      className="p-3 border border-slate-150 rounded-xl hover:bg-slate-50/50 transition-colors flex flex-col justify-between"
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-900 text-xs line-clamp-1 max-w-[150px]">
                          {result.quizTitle}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {new Date(result.submissionDate).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-500 font-semibold">
                        <span>Score: <strong className="text-slate-800">{result.score}</strong></span>
                        <span>Accuracy: <strong className="text-slate-800">{Math.round(result.accuracy)}%</strong></span>
                        <Link to={`/result/${result.id}`} className="text-primary-650 hover:underline">
                          Analysis
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    No attempts reported. Attempt your first mock test today!
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
};

export default StudentDashboard;
