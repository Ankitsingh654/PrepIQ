import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { DashboardStats } from '../types';
import {
  Users, HelpCircle, Layers, ClipboardCheck, ArrowRight,
  Loader2, FileText, CheckCircle, Clock
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/stats');
        setStats(response.data);
      } catch (e) {
        console.error("Failed to load admin stats", e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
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

  const chartData = [
    { name: 'Users', count: stats?.totalUsers || 0, color: '#3b82f6' },
    { name: 'Quizzes', count: stats?.totalQuizzes || 0, color: '#10b981' },
    { name: 'Questions', count: stats?.totalQuestions || 0, color: '#f59e0b' },
    { name: 'Submissions', count: stats?.totalResults || 0, color: '#8b5cf6' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Administrator Console</h1>
            <p className="mt-1.5 text-slate-655 text-sm">
              Manage category structures, mock quiz engines, question banks, and review student attempt statistics.
            </p>
          </div>

          {/* Quick Management Links */}
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/categories"
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 transition-all shadow-sm"
            >
              Categories
            </Link>
            <Link
              to="/admin/quizzes"
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 transition-all shadow-sm"
            >
              Quizzes
            </Link>
            <Link
              to="/admin/questions"
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 transition-all shadow-sm"
            >
              Questions
            </Link>
            <Link
              to="/admin/users"
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 transition-all shadow-sm"
            >
              Aspirants
            </Link>
            <Link
              to="/admin/testing-dashboard"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
            >
              Rank Seeding & Distribution
            </Link>
          </div>
        </div>

        {/* Aggregated Statistics Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-950">{stats?.totalUsers || 0}</p>
              <p className="text-sm text-slate-500 font-medium">Total Users</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-955">{stats?.totalQuizzes || 0}</p>
              <p className="text-sm text-slate-500 font-medium">Active Quizzes</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-955">{stats?.totalQuestions || 0}</p>
              <p className="text-sm text-slate-500 font-medium">Question Bank</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-955">{stats?.totalResults || 0}</p>
              <p className="text-sm text-slate-500 font-medium">Submissions</p>
            </div>
          </div>
        </div>

        {/* Charts & Diagnostics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Chart Panel */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Database Aggregates Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Question Workflow Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Question Workflow Pipeline</h3>
              <p className="text-slate-500 text-xs mb-6">
                Review questions tracking down details through draft and audit queues.
              </p>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                  <div className="flex items-center space-x-2.5">
                    <FileText className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-slate-700">Draft Questions</span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded text-xs font-black">{stats?.draftQuestions || 0}</span>
                </div>

                <div className="flex justify-between items-center p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                  <div className="flex items-center space-x-2.5">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span className="text-xs font-bold text-slate-700">Under Review</span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-orange-50 text-orange-700 rounded text-xs font-black">{stats?.reviewQuestions || 0}</span>
                </div>

                <div className="flex justify-between items-center p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                  <div className="flex items-center space-x-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-bold text-slate-700">Published Live</span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs font-black">{stats?.publishedQuestions || 0}</span>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 text-center mt-6">
              PrepIQ Administrator Panel &copy; {new Date().getFullYear()}
            </div>
          </div>
        </div>

        {/* Recent users and submissions lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Recent Quiz submissions */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900">Recent Quiz Submissions</h3>
              <Link to="/admin/questions" className="text-xs font-semibold text-primary-650 hover:underline">
                Manage Questions
              </Link>
            </div>

            <div className="space-y-4">
              {stats?.recentSubmissions && stats.recentSubmissions.length > 0 ? (
                stats.recentSubmissions.map((r, i) => (
                  <div key={`${r.id}-${i}`} className="flex justify-between items-center p-3.5 border border-slate-150 rounded-xl bg-slate-50/20">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{r.quizTitle}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Category: {r.categoryName} &bull; Accuracy: {Math.round(r.accuracy)}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">{r.score} Pts</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(r.submissionDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No mock test submissions reported yet.
                </div>
              )}
            </div>
          </div>

          {/* Recent registered users */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900">Recent Registrations</h3>
              <Link to="/admin/users" className="text-xs font-semibold text-primary-650 hover:underline">
                View All Users
              </Link>
            </div>

            <div className="space-y-4">
              {stats?.recentUsers && stats.recentUsers.length > 0 ? (
                stats.recentUsers.map((u, i) => (
                  <div key={`${u.username}-${i}`} className="flex justify-between items-center p-3.5 border border-slate-150 rounded-xl bg-slate-50/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-700 text-xs">
                        {u.fullName?.charAt(0) ?? ""}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{u.fullName}</h4>
                        <p className="text-xs text-slate-405">@{u.username} &bull; {u.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.role === 'ADMIN' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-750'
                        }`}>
                        {u.role}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1">Streak: {u.dailyStreak}d</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">
                  No registered users found.
                </div>
              )}
            </div>
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
};

export default AdminDashboard;
