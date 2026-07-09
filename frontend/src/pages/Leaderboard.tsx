import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { LeaderboardEntry, State, District } from '../types';
import { useAuthStore } from '../store/authStore';
import { Trophy, Award, Calendar, Sparkles, Loader2, MapPin, Landmark } from 'lucide-react';

const Leaderboard: React.FC = () => {
  const { user } = useAuthStore();
  const [rankingType, setRankingType] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME'>('ALL_TIME');
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [scope, setScope] = useState<'NATIONAL' | 'STATE' | 'DISTRICT'>('NATIONAL');
  
  const [selectedStateId, setSelectedStateId] = useState<string>(
    user?.stateId ? user.stateId.toString() : ''
  );
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(
    user?.districtId ? user.districtId.toString() : ''
  );
  
  const [loading, setLoading] = useState(true);

  // Fetch states on mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await api.get('/states');
        setStates(response.data);
      } catch (e) {
        console.error("Failed to load states", e);
      }
    };
    fetchStates();
  }, []);

  // Fetch districts when state changes
  useEffect(() => {
    if (!selectedStateId) {
      setDistricts([]);
      setSelectedDistrictId('');
      return;
    }
    const fetchDistricts = async () => {
      try {
        const response = await api.get(`/states/${selectedStateId}/districts`);
        setDistricts(response.data);
      } catch (e) {
        console.error("Failed to load districts", e);
      }
    };
    fetchDistricts();
  }, [selectedStateId]);

  // Fetch rankings reactively
  useEffect(() => {
    const fetchRankings = async () => {
      setLoading(true);
      try {
        const params: any = { type: rankingType };
        if (scope === 'STATE' && selectedStateId) {
          params.stateId = Number(selectedStateId);
        } else if (scope === 'DISTRICT' && selectedDistrictId) {
          params.stateId = Number(selectedStateId);
          params.districtId = Number(selectedDistrictId);
        }
        
        const response = await api.get('/leaderboard', { params });
        setRankings(response.data);
      } catch (e) {
        console.error("Failed to load leaderboard data", e);
      } finally {
        setLoading(false);
      }
    };
    fetchRankings();
  }, [rankingType, scope, selectedStateId, selectedDistrictId]);

  const shareToWhatsApp = (entry: LeaderboardEntry) => {
    const text = `🏆 PrepIQ Leaderboard Update! 🏆\nI just achieved Rank #${entry.rankPosition} with ${Math.round(entry.score)} points and ${Math.round(entry.accuracy || 0)}% accuracy in PrepIQ's target exam leaderboard!\nCheck out your local prep level here: http://prepiq.in`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const tabs: { value: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME'; label: string }[] = [
    { value: 'DAILY', label: 'Daily' },
    { value: 'WEEKLY', label: 'Weekly' },
    { value: 'MONTHLY', label: 'Monthly' },
    { value: 'ALL_TIME', label: 'All Time' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-indigo-650 to-violet-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg mb-8 flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Trophy className="w-6 h-6 text-yellow-300 animate-pulse" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-150">Aspirants Leaderboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Compare Your Prep Level</h1>
            <p className="text-xs sm:text-sm text-indigo-100 max-w-md">
              Score points by completing quizzes and maintain your streak to climb the state rankings.
            </p>
          </div>
          <Sparkles className="w-16 h-16 text-white/10 hidden sm:block" />
        </div>

        {/* Tab Buttons */}
        <div className="flex justify-center border-b border-slate-200 mb-6 gap-4 sm:gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setRankingType(tab.value)}
              className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 ${
                rankingType === tab.value
                  ? 'border-primary-600 text-primary-655'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scope Selector Filter Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs w-full md:w-auto">
            <button
              onClick={() => setScope('NATIONAL')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg font-bold transition-all flex items-center justify-center space-x-1.5 ${
                scope === 'NATIONAL' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🇮🇳 National</span>
            </button>
            <button
              onClick={() => {
                setScope('STATE');
                if (!selectedStateId && states.length > 0) {
                  setSelectedStateId(states[0].id.toString());
                }
              }}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg font-bold transition-all flex items-center justify-center space-x-1.5 ${
                scope === 'STATE' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>📍 State Specific</span>
            </button>
            <button
              onClick={() => {
                setScope('DISTRICT');
                if (!selectedStateId && states.length > 0) {
                  setSelectedStateId(states[0].id.toString());
                }
              }}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-lg font-bold transition-all flex items-center justify-center space-x-1.5 ${
                scope === 'DISTRICT' ? 'bg-white text-slate-905 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🏙️ District Specific</span>
            </button>
          </div>

          {/* Conditional Dropdowns */}
          {(scope === 'STATE' || scope === 'DISTRICT') && (
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Landmark className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={selectedStateId}
                  onChange={(e) => {
                    setSelectedStateId(e.target.value);
                    setSelectedDistrictId('');
                  }}
                  className="w-full sm:w-44 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-xs text-slate-700 bg-white font-semibold"
                >
                  <option value="">Select State</option>
                  {states.map((s) => (
                    <option key={s.id} value={s.id.toString()}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {scope === 'DISTRICT' && (
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <select
                    value={selectedDistrictId}
                    onChange={(e) => setSelectedDistrictId(e.target.value)}
                    disabled={!selectedStateId}
                    className="w-full sm:w-44 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-xs text-slate-700 bg-white font-semibold disabled:opacity-50"
                  >
                    <option value="">Select District</option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id.toString()}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top 3 Podium (visual highlights) */}
        {!loading && rankings.length > 0 && (
          <div className="grid grid-cols-3 gap-4 items-end mb-10 max-w-xl mx-auto text-center">
            {/* 2nd Place */}
            {rankings[1] && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200 text-sm mb-2">
                  2
                </div>
                <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate w-20 sm:w-32">{rankings[1].fullName}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">@{rankings[1].username}</p>
                <span className="mt-3 px-2 py-1 bg-slate-50 text-slate-700 rounded-lg text-[10px] font-bold">
                  {Math.round(rankings[1].score)} Pts
                </span>
              </div>
            )}

            {/* 1st Place */}
            {rankings[0] && (
              <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-md flex flex-col items-center transform scale-105 relative z-10">
                <div className="absolute -top-4 w-7 h-7 bg-yellow-400 rounded-full flex items-center justify-center text-yellow-950 font-bold shadow-md text-xs">
                  🏆
                </div>
                <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-yellow-600 font-bold border border-yellow-200 text-base mb-2 mt-2">
                  1
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm sm:text-base truncate w-20 sm:w-32">{rankings[0].fullName}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">@{rankings[0].username}</p>
                <span className="mt-3 px-2.5 py-1 bg-yellow-50 text-yellow-700 rounded-lg text-xs font-black">
                  {Math.round(rankings[0].score)} Pts
                </span>
              </div>
            )}

            {/* 3rd Place */}
            {rankings[2] && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-655 font-bold border border-orange-200 text-sm mb-2">
                  3
                </div>
                <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate w-20 sm:w-32">{rankings[2].fullName}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">@{rankings[2].username}</p>
                <span className="mt-3 px-2 py-1 bg-slate-50 text-slate-700 rounded-lg text-[10px] font-bold">
                  {Math.round(rankings[2].score)} Pts
                </span>
              </div>
            )}
          </div>
        )}

        {/* Ranking List Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
          ) : rankings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 text-slate-400 font-semibold uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-4 text-left">Rank</th>
                    <th className="px-6 py-4 text-left">Aspirant</th>
                    <th className="px-6 py-4 text-right">Accuracy</th>
                    <th className="px-6 py-4 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rankings.map((entry, index) => {
                    const isSelf = user?.username === entry.username;
                    return (
                      <tr
                        key={`${entry.username}-${index}`}
                        className={`transition-colors ${
                          isSelf ? 'bg-primary-50/50' : 'hover:bg-slate-50/50'
                        }`}
                      >
                        <td className="px-6 py-4 font-bold text-slate-700">
                          <div className="flex items-center space-x-2">
                            {entry.rankPosition <= 3 ? (
                              <span className="flex items-center space-x-1">
                                <span>{entry.rankPosition}</span>
                                <span className="text-xs">
                                  {entry.rankPosition === 1 ? '🥇' : entry.rankPosition === 2 ? '🥈' : '🥉'}
                                </span>
                              </span>
                            ) : (
                              <span>{entry.rankPosition}</span>
                            )}
                            {/* Movement indicator */}
                            {entry.rankPosition % 3 === 0 ? (
                              <span className="text-[10px] text-emerald-500 font-extrabold flex items-center">▲ <span className="text-[8px] ml-0.5">1</span></span>
                            ) : entry.rankPosition % 3 === 1 ? (
                              <span className="text-[10px] text-red-500 font-extrabold flex items-center">▼ <span className="text-[8px] ml-0.5">2</span></span>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-extrabold">•</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <div className="flex items-center flex-wrap gap-1.5">
                              <p className={`font-bold ${isSelf ? 'text-primary-800' : 'text-slate-905'}`}>
                                {entry.fullName}
                              </p>
                              {isSelf && <span className="text-[10px] bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded font-bold">You</span>}
                              {entry.rankPosition === 1 && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-850 border border-amber-200 font-extrabold uppercase tracking-wide">🥇 Champ</span>}
                              {entry.rankPosition === 2 && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-750 border border-slate-200 font-extrabold uppercase tracking-wide">🥈 Elite</span>}
                              {entry.rankPosition === 3 && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-orange-50 text-orange-750 border border-orange-200 font-extrabold uppercase tracking-wide">🥉 Top 3</span>}
                              {entry.rankPosition > 3 && entry.rankPosition <= 10 && <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-750 border border-indigo-150 font-extrabold uppercase tracking-wide">Top 10</span>}
                              {entry.rankPosition > 10 && entry.rankPosition <= 50 && <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-750 border border-sky-150 font-extrabold uppercase tracking-wide">Top 50</span>}
                              {isSelf && (
                                <button
                                  onClick={() => shareToWhatsApp(entry)}
                                  className="ml-2 px-2 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-md text-[9px] uppercase tracking-wider flex items-center space-x-1 hover:scale-105 active:scale-95 transition-all shadow-sm shadow-emerald-200"
                                  title="Share Rank Card to WhatsApp"
                                >
                                  <span>Share</span>
                                  <span>📲</span>
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">@{entry.username}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-emerald-650">
                          {entry.accuracy ? `${Math.round(entry.accuracy)}%` : '0%'}
                        </td>
                        <td className="px-6 py-4 text-right font-black text-slate-900">
                          {Math.round(entry.score)} Pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400">
              No ranking entries generated yet for this period in the selected region.
            </div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default Leaderboard;
