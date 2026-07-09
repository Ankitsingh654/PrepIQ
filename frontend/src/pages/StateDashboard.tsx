import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { LeaderboardEntry, State } from '../types';
import { useAuthStore } from '../store/authStore';
import { 
  Landmark, Award, Users, TrendingUp, Sparkles, 
  BookOpen, ChevronRight, Loader2, ArrowRight 
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Link } from 'react-router-dom';

const StateDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [states, setStates] = useState<State[]>([]);
  const [selectedStateId, setSelectedStateId] = useState<string>(
    user?.stateId ? user.stateId.toString() : ''
  );
  const [loading, setLoading] = useState(true);
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([]);

  // Fetch states
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await api.get('/states');
        setStates(response.data);
        if (!selectedStateId && response.data.length > 0) {
          setSelectedStateId(response.data[0].id.toString());
        }
      } catch (e) {
        console.error('Failed to load states', e);
      }
    };
    fetchStates();
  }, []);

  // Fetch rankings for selected state
  useEffect(() => {
    if (!selectedStateId) return;
    const fetchStateRankings = async () => {
      setLoading(true);
      try {
        const response = await api.get('/leaderboard', { 
          params: { type: 'ALL_TIME', stateId: Number(selectedStateId) } 
        });
        setRankings(response.data);
      } catch (e) {
        console.error('Failed to load state rankings', e);
      } finally {
        setLoading(false);
      }
    };
    fetchStateRankings();
  }, [selectedStateId]);

  const selectedStateObj = states.find(s => s.id.toString() === selectedStateId);

  // Statistics calculation
  const totalStudents = rankings.length;
  const highestScore = rankings.length > 0 ? Math.round(rankings[0].score) : 0;
  const averageScore = rankings.length > 0 
    ? Math.round(rankings.reduce((sum, r) => sum + r.score, 0) / rankings.length) 
    : 0;

  // Format top 5 score data for recharts bar chart
  const chartData = rankings.slice(0, 5).map(r => ({
    name: r.fullName.split(' ')[0],
    Score: Math.round(r.score)
  }));

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Block */}
        <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 flex items-center space-x-2.5">
              <Landmark className="w-8 h-8 text-primary-600" />
              <span>State Analytics Dashboard</span>
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Dive into regional preparation metrics, state-wise high scores, and performance highlights.
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
            <span className="text-xs text-slate-500 font-bold uppercase shrink-0">Current State:</span>
            <select
              value={selectedStateId}
              onChange={(e) => setSelectedStateId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-xs text-slate-700 bg-white font-semibold"
            >
              {states.map((s) => (
                <option key={s.id} value={s.id.toString()}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3 Grid Analytics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Active students card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center space-x-5">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-900">{totalStudents}</p>
              <p className="text-xs text-slate-400 font-bold uppercase mt-1">Registered Active Students</p>
            </div>
          </div>

          {/* Highest state score */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center space-x-5">
            <div className="p-4 bg-yellow-50 text-yellow-600 rounded-2xl shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-900">{highestScore} Pts</p>
              <p className="text-xs text-slate-400 font-bold uppercase mt-1">Highest State Score</p>
            </div>
          </div>

          {/* Average state score */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center space-x-5">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-900">{averageScore} Pts</p>
              <p className="text-xs text-slate-400 font-bold uppercase mt-1">Average Candidate Score</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT 2 COLUMNS: CHARTS & TOP PERFORMERS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Top 5 chart */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-950 mb-1 flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                <span>Top 5 Rankers Comparison ({selectedStateObj?.name || 'Selected State'})</span>
              </h3>
              <p className="text-xs text-slate-400 mb-6">Visual scores profile matching top performers.</p>

              {loading ? (
                <div className="h-64 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-primary-650 animate-spin" />
                </div>
              ) : chartData.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="Score" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
                  No mock attempts submitted in this state to compare.
                </div>
              )}
            </div>

            {/* List of state-specific top rankers */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6 pb-3 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-955 flex items-center space-x-2">
                  <Award className="w-5 h-5 text-primary-650" />
                  <span>State Rankers Board</span>
                </h3>
                <Link to="/leaderboard" className="text-xs font-bold text-primary-650 hover:underline">
                  Full Leaderboard
                </Link>
              </div>

              {loading ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-8 h-8 text-primary-650 animate-spin" />
                </div>
              ) : rankings.length > 0 ? (
                <div className="space-y-4">
                  {rankings.slice(0, 5).map((entry, index) => (
                    <div 
                      key={entry.username} 
                      className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3.5">
                        <span className={`w-8 h-8 rounded-lg font-extrabold text-xs flex items-center justify-center shadow-sm ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                          index === 1 ? 'bg-slate-100 text-slate-700 border border-slate-200' :
                          index === 2 ? 'bg-orange-55 text-orange-700 border border-orange-200' : 'bg-slate-50 text-slate-500'
                        }`}>
                          {index + 1}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-850">{entry.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-medium">@{entry.username}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-black text-slate-900">{Math.round(entry.score)} Pts</p>
                        <p className="text-[10px] text-emerald-600 font-bold uppercase mt-0.5">
                          {entry.accuracy ? `${Math.round(entry.accuracy)}% Accuracy` : '0% Accuracy'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-450 text-center py-12 text-sm">
                  No registered mock submissions recorded in this state.
                </p>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: STATE DETAILS & EXAMS */}
          <div className="space-y-8">
            
            {/* Info Box */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm text-xs">
              <h3 className="font-extrabold text-slate-950 text-sm pb-3 border-b border-slate-100 mb-4 flex items-center space-x-2">
                <Landmark className="w-4 h-4 text-primary-600" />
                <span>State Exam Information</span>
              </h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-slate-400 font-bold uppercase text-[9px]">STATE CODE</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {selectedStateObj?.code || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase text-[9px]">EXAM BOARD / PSC</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {selectedStateObj?.name === 'Bihar' ? 'BPSC (Bihar Public Service Commission)' :
                     selectedStateObj?.name === 'Uttar Pradesh' ? 'UPPSC (Uttar Pradesh Public Service Commission)' :
                     selectedStateObj?.name === 'Jharkhand' ? 'JPSC (Jharkhand Public Service Commission)' :
                     selectedStateObj?.name === 'Rajasthan' ? 'RPSC (Rajasthan Public Service Commission)' :
                     selectedStateObj?.name === 'Madhya Pradesh' ? 'MPPSC (Madhya Pradesh Public Service Commission)' :
                     selectedStateObj?.name === 'West Bengal' ? 'WBPSC (West Bengal Public Service Commission)' :
                     'State Exam Board'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase text-[9px]">POPULAR STATE MOCKS</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {selectedStateObj?.name || 'State'} Civil Services, Sub-Inspector, State Police Mocks
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Link Card to quizzes */}
            <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-3xl p-6 text-white shadow-md relative overflow-hidden flex flex-col justify-between h-48 border border-indigo-950">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full filter blur-xl"></div>
              <div>
                <BookOpen className="w-8 h-8 text-primary-400" />
                <h4 className="font-extrabold text-base mt-3 leading-snug">
                  Attempt State Specific Exams
                </h4>
                <p className="text-indigo-200 text-[10px] mt-1">
                  Filter by state categories to match targeted syllabus.
                </p>
              </div>

              <Link
                to="/quizzes"
                className="mt-4 py-2 px-4 bg-primary-650 hover:bg-primary-700 text-white font-bold rounded-xl text-xs inline-flex items-center space-x-1 w-fit shadow"
              >
                <span>Browse Quizzes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default StateDashboard;
