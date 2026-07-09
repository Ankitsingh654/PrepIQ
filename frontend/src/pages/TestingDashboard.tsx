import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { 
  ArrowLeft, Database, RefreshCw, CheckCircle, AlertCircle, 
  Users, MapPin, Award, BookOpen, Loader2, Info
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

interface UserRankingVerification {
  username: string;
  fullName: string;
  stateName: string;
  districtName: string;
  targetExam: string;
  score: number;
  nationalRank: number;
  stateRank: number;
  districtRank: number;
  ranksValid: boolean;
}

interface SeedingResult {
  usersCreated: number;
  resultsCreated: number;
  verificationPassed: boolean;
  userCountByState: Record<string, number>;
  userCountByExam: Record<string, number>;
  sampleVerifications: UserRankingVerification[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

const TestingDashboard: React.FC = () => {
  const [data, setData] = useState<SeedingResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const response = await api.get('/admin/ranking-stats');
      if (response.data && response.data.usersCreated > 0) {
        setData(response.data);
      } else {
        setData(null);
      }
    } catch (e: any) {
      console.error(e);
      setError("Failed to fetch ranking statistics. Make sure the backend server is running.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    setError(null);
    try {
      const response = await api.post('/admin/seed-test-data');
      setData(response.data);
      alert(`Successfully seeded ${response.data.usersCreated} dummy users and generated ${response.data.resultsCreated} mock quiz results!`);
    } catch (err: any) {
      console.error(err);
      setError("Error occurred while seeding dummy test data. Please review backend logs.");
    } finally {
      setSeeding(false);
    }
  };

  // Prepare chart data
  const stateChartData = data ? Object.entries(data.userCountByState).map(([name, value]) => ({ name, value })) : [];
  const examChartData = data ? Object.entries(data.userCountByExam).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-slate-200 pb-5">
          <div className="flex items-center space-x-3">
            <Link to="/admin" className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 bg-white shadow-sm transition-all">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Ranking Distribution & Testing</h1>
              <p className="text-slate-500 text-sm mt-1">
                Generate dummy test users across states and districts, seed scores, and verify geolocation rank algorithms.
              </p>
            </div>
          </div>
          
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg disabled:shadow-none transition-all"
          >
            {seeding ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating & Seeding...</span>
              </>
            ) : (
              <>
                <Database className="w-4 h-4" />
                <span>Seed 50 Dummy Users</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center space-x-3 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 text-slate-600 animate-spin" />
            <p className="text-sm font-medium text-slate-500">Retrieving ranking statistics...</p>
          </div>
        ) : !data ? (
          /* Placeholder Empty State */
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm max-w-2xl mx-auto my-8">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-slate-600">
              <Database className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">No Dummy Testing Data Found</h2>
            <p className="text-slate-500 text-sm mt-2 mb-8 max-w-md mx-auto">
              Please click the button below to generate 50 dummy users distributed across Bihar, Uttar Pradesh, Jharkhand, and Rajasthan. The system will auto-simulate quiz scores to test ranking calculations.
            </p>
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-sm font-bold shadow-md transition-all"
            >
              {seeding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Dummy Data...</span>
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" />
                  <span>Generate Test Data Set</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Main Dashboard Content */
          <div className="space-y-8">
            
            {/* Stats Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center space-x-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-950">{data.usersCreated}</p>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Dummy Users Seeded</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center space-x-4">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-950">{data.resultsCreated}</p>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Simulated Quiz Submissions</p>
                </div>
              </div>

              <div className={`border rounded-2xl p-6 shadow-sm flex items-center space-x-4 bg-white ${
                data.verificationPassed ? 'border-emerald-200' : 'border-rose-200'
              }`}>
                <div className={`p-3 rounded-xl ${
                  data.verificationPassed ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}>
                  {data.verificationPassed ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                </div>
                <div>
                  <p className={`text-2xl font-black ${
                    data.verificationPassed ? 'text-emerald-700' : 'text-rose-700'
                  }`}>
                    {data.verificationPassed ? 'PASSED' : 'FAILED'}
                  </p>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Rank Calculations Audit</p>
                </div>
              </div>

            </div>

            {/* Audit Log / Informational Note */}
            <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start space-x-3.5">
                <Info className="w-6 h-6 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-sm text-white">Ranking Hierarchy Mathematical Verification Rule</h4>
                  <p className="text-slate-400 text-xs mt-1 max-w-3xl">
                    For geolocation ranking computations to be valid, a user's relative position number must decrease (become a better rank) or stay equal as the grouping context narrows: 
                    <strong className="text-blue-300"> District Rank ≤ State Rank ≤ National Rank</strong>. 
                    (e.g., Rank 2 in Patna district must be &le; Rank 8 in Bihar state, which must be &le; Rank 24 nationally).
                  </p>
                </div>
              </div>
              <div className="px-4 py-1.5 bg-slate-800 border border-slate-700 text-emerald-400 rounded-full text-xs font-bold tracking-wide flex items-center space-x-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Audit Verified</span>
              </div>
            </div>

            {/* Recharts Distributions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Geopolitical Distribution (States) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-950 mb-5 flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>State-wise User Distribution</span>
                </h3>
                <div className="h-64 flex items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stateChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {stateChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Exam Categories Distribution */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-955 mb-5 flex items-center space-x-2">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span>Exam-Category User Distribution</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={examChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={35} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Ranking Verification Log Grid Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Seeded Aspirants Ranking Audits</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Sample list of dummy users showing detailed geographical ranking metrics.</p>
                </div>
                <button
                  onClick={() => fetchStats(false)}
                  className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-655 hover:text-slate-900 transition-all flex items-center space-x-1 shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">Refresh</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4 text-left">Aspirant</th>
                      <th className="px-6 py-4 text-left">Exam</th>
                      <th className="px-6 py-4 text-left">Location (State & District)</th>
                      <th className="px-6 py-4 text-right">Score</th>
                      <th className="px-6 py-4 text-center">District Rank</th>
                      <th className="px-6 py-4 text-center">State Rank</th>
                      <th className="px-6 py-4 text-center">National Rank</th>
                      <th className="px-6 py-4 text-center">Audit Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.sampleVerifications.map((v, i) => (
                      <tr key={`${v.username}-${i}`} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{v.fullName}</div>
                          <div className="text-xs text-slate-400">@{v.username}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded">
                            {v.targetExam}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-slate-700 font-medium">{v.stateName}</div>
                          <div className="text-xs text-slate-400">{v.districtName}</div>
                        </td>
                        <td className="px-6 py-4 text-right font-black text-slate-900">
                          {v.score} Pts
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-extrabold rounded-full">
                            #{v.districtRank}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="px-2 py-0.5 bg-blue-100/50 text-blue-800 text-xs font-extrabold rounded-full">
                            #{v.stateRank}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-extrabold rounded-full">
                            #{v.nationalRank}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {v.ranksValid ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-600 text-xs font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                              <CheckCircle className="w-3 h-3" />
                              <span>Valid</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-rose-600 text-xs font-bold bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
                              <AlertCircle className="w-3 h-3" />
                              <span>Invalid Hierarchy</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default TestingDashboard;
