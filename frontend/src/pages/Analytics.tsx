import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { UserAnalytics, ResultResponse } from '../types';
import { BarChart3, HelpCircle, Award, Percent, Flame, AlertCircle, Loader2, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';

const Analytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [results, setResults] = useState<ResultResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, resultsRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/results/my')
        ]);
        setAnalytics(analyticsRes.data);
        setResults(resultsRes.data);
      } catch (e) {
        console.error("Failed to load analytics details", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  // Formatting chart data
  const monthlyData = analytics?.monthlyProgress
    ? Object.entries(analytics.monthlyProgress).map(([week, score]) => ({ name: week, AvgScore: Math.round(score * 10) / 10 }))
    : [];

  const pieData = analytics?.categoryWiseQuizzes
    ? Object.entries(analytics.categoryWiseQuizzes).map(([cat, count]) => ({ name: cat, value: count }))
    : [];

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Your Diagnostic Reports</h1>
          <p className="mt-2 text-slate-600 text-sm">
            Review detailed metrics tracking your performance speed, accuracy distribution, and diagnostic patterns.
          </p>
        </div>

        {/* Aggregated Quick Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase">Average Accuracy</span>
            <div className="flex items-center space-x-2 mt-2">
              <Percent className="w-5 h-5 text-primary-600" />
              <p className="text-2xl font-black text-slate-950">
                {analytics?.accuracyPercentage ? `${Math.round(analytics.accuracyPercentage)}%` : '0%'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase">Mock Tests Solved</span>
            <div className="flex items-center space-x-2 mt-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <p className="text-2xl font-black text-slate-950">{analytics?.totalQuizzesAttempted || 0}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase">Questions Solved</span>
            <div className="flex items-center space-x-2 mt-2">
              <HelpCircle className="w-5 h-5 text-emerald-605" />
              <p className="text-2xl font-black text-slate-950">{analytics?.totalQuestionsAttempted || 0}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase">Daily Practice Streak</span>
            <div className="flex items-center space-x-2 mt-2">
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
              <p className="text-2xl font-black text-slate-950">{analytics?.dailyStreak || 0} Days</p>
            </div>
          </div>
        </div>

        {/* Diagnostic Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Monthly progress area chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Historical Progress (Monthly)</h3>
            <div className="h-64">
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="AvgScore" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAvg)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  Practice tests to build diagnostic history.
                </div>
              )}
            </div>
          </div>

          {/* Category Pie Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Attempt Categories Distribution</h3>
            <div className="h-64 flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-slate-450 text-sm">No exam category attempts recorded yet.</div>
              )}
            </div>
          </div>
        </div>

        {/* Chronological Improvement Trend & Subject-Wise Performance Table */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Chronological Improvement Trend */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>Chronological Accuracy Improvement Trend</span>
            </h3>
            <p className="text-xs text-slate-400 mb-6">Chronological accuracy trend shows how your performance has evolved across successive mock tests.</p>
            <div className="h-64">
              {results.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={results.slice().reverse().map((r, i) => ({ name: `Attempt ${i + 1}`, Accuracy: Math.round(r.accuracy) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} unit="%" />
                    <Tooltip />
                    <Line type="monotone" dataKey="Accuracy" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  Complete mock tests to visualize your improvement trend lines.
                </div>
              )}
            </div>
          </div>

          {/* Subject Wise Performance Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Subject Performance Index</h3>
            <p className="text-xs text-slate-400 mb-4">Detailed topic-wise accuracy breakdown.</p>
            <div className="overflow-y-auto max-h-64 space-y-3.5 pr-1">
              {analytics?.categoryAccuracies && Object.keys(analytics.categoryAccuracies).length > 0 ? (
                Object.entries(analytics.categoryAccuracies).map(([catName, accVal]) => {
                  const attempts = analytics.categoryWiseQuizzes?.[catName] || 0;
                  return (
                    <div key={catName} className="border border-slate-100 rounded-xl p-3 bg-slate-50/20">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-800">{catName}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                          accVal >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}>
                          {accVal >= 70 ? 'Mastered' : 'Needs Review'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-450 mt-1.5 font-semibold">
                        <span>Attempts: {attempts}</span>
                        <span className="text-slate-700 font-extrabold">{accVal}% Avg Acc</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-slate-450 text-xs py-8 text-center">No categories recorded. Attempt quizzes to generate data.</div>
              )}
            </div>
          </div>
        </div>

        {/* Diagnosis list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>Strong Exam Domains</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">Categories where you averaged 70%+ accuracy.</p>
            <div className="space-y-2">
              {analytics?.strongTopics && analytics.strongTopics.length > 0 ? (
                analytics.strongTopics.map((topic, i) => (
                  <div key={topic} className="flex justify-between items-center p-3 rounded-lg bg-emerald-50/45 border border-emerald-100/50">
                    <span className="text-sm font-semibold text-emerald-900">{topic}</span>
                    <span className="text-xs font-bold text-emerald-700">Excellent</span>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 text-sm py-4">Finish more mock tests to isolate strong areas.</div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              <span>Need Improvement Areas</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">Categories where accuracy fell below 70%.</p>
            <div className="space-y-2">
              {analytics?.weakTopics && analytics.weakTopics.length > 0 ? (
                analytics.weakTopics.map((topic, i) => (
                  <div key={topic} className="flex justify-between items-center p-3 rounded-lg bg-red-50/45 border border-red-100/50">
                    <span className="text-sm font-semibold text-red-900">{topic}</span>
                    <span className="text-xs font-bold text-red-650">Needs Practice</span>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 text-sm py-4">No weak areas identified yet. Excellent!</div>
              )}
            </div>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default Analytics;
