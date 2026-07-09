import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { ResultResponse, Quiz, Question } from '../types';
import { Award, CheckCircle, XCircle, Clock, Percent, AlertCircle, BookMarked, Home, ChevronRight, HelpCircle, Loader2, Sparkles } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const QuizResult: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<ResultResponse | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [bookmarks, setBookmarks] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [aiCoachFeedback, setAiCoachFeedback] = useState<any | null>(null);

  useEffect(() => {
    const fetchResultAndQuiz = async () => {
      try {
        const resultRes = await api.get(`/results/${id}`);
        setResult(resultRes.data);
        
        // Fetch quiz questions
        const quizRes = await api.get(`/quizzes/${resultRes.data.quizId}`);
        setQuiz(quizRes.data);

        // Fetch user's bookmarks
        const bookmarksRes = await api.get('/questions/bookmarks');
        const bookmarkedList: Question[] = bookmarksRes.data || [];
        const bookmarkMap: Record<number, boolean> = {};
        bookmarkedList.forEach(q => {
          bookmarkMap[q.id] = true;
        });
        setBookmarks(bookmarkMap);

        // Fetch AI coach feedback
        try {
          const coachRes = await api.get(`/results/${id}/ai-coach`);
          setAiCoachFeedback(coachRes.data);
        } catch (err) {
          console.error("Failed to load AI Coach feedback", err);
        }

      } catch (e) {
        console.error("Failed to load result summary", e);
      } finally {
        setLoading(false);
      }
    };
    fetchResultAndQuiz();
  }, [id]);

  const handleToggleBookmark = async (questionId: number) => {
    try {
      const response = await api.post(`/questions/${questionId}/bookmark`);
      setBookmarks((prev) => ({
        ...prev,
        [questionId]: response.data
      }));
    } catch (e) {
      console.error("Failed to toggle bookmark", e);
    }
  };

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

  if (!result || !quiz) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold">Result Details Not Found</h2>
          <p className="text-slate-500 text-sm mt-1">Unable to load details for this quiz attempt.</p>
          <Link to="/dashboard" className="mt-6 px-4 py-2 bg-primary-600 text-white rounded-lg font-bold text-sm">
            Go to Dashboard
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const totalQuestions = quiz.questions?.length || 0;
  const skippedCount = totalQuestions - (result.correctAnswers + result.wrongAnswers);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Banner Card */}
        <div className="bg-white border border-slate-205 rounded-2xl p-6 sm:p-8 shadow-sm mb-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-primary-50 rounded-2xl text-primary-600 hidden sm:block shrink-0">
              <Award className="w-10 h-10" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Mock Test Result</span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{result.quizTitle}</h1>
              <p className="text-xs text-slate-450 mt-1">Submitted on: {new Date(result.submissionDate).toLocaleString()}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to="/dashboard"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-sm transition-colors flex items-center space-x-1.5"
            >
              <Home className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/quizzes"
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg text-sm transition-all flex items-center space-x-1.5"
            >
              <span>Practice More</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Aggregated stats metrics */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
            <p className="text-sm font-semibold text-slate-400 uppercase">Score</p>
            <p className={`text-2xl font-black mt-2 ${result.score >= 0 ? 'text-primary-600' : 'text-red-655'}`}>
              {result.score} Pts
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
            <div className="flex items-center justify-center space-x-1 text-slate-400">
              <Percent className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase">Accuracy</span>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{Math.round(result.accuracy)}%</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
            <div className="flex items-center justify-center space-x-1 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase">Correct</span>
            </div>
            <p className="text-2xl font-black text-emerald-600 mt-2">{result.correctAnswers}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
            <div className="flex items-center justify-center space-x-1 text-red-500">
              <XCircle className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase">Wrong</span>
            </div>
            <p className="text-2xl font-black text-red-500 mt-2">{result.wrongAnswers}</p>
          </div>
          <div className="bg-white border border-slate-205 rounded-xl p-5 shadow-sm text-center col-span-2 md:col-span-1">
            <div className="flex items-center justify-center space-x-1 text-slate-400">
              <Clock className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase">Time Taken</span>
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{formatTime(result.timeTakenSeconds)}</p>
          </div>
        </div>

        {/* Visual Charts & Performance Analysis */}
        {(() => {
          const totalQ = quiz.questions?.length || 0;
          const corr = result.correctAnswers;
          const wrg = result.wrongAnswers;
          const skp = totalQ - (corr + wrg);

          const chartData = [
            { name: 'Correct', value: corr, color: '#22C55E' },
            { name: 'Incorrect', value: wrg, color: '#EF4444' },
            { name: 'Skipped', value: skp, color: '#94A3B8' }
          ];

          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Analysis Text */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm md:col-span-2 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Performance Analysis</h3>
                  <p className="text-sm text-slate-655 leading-relaxed">
                    {result.accuracy >= 80 
                      ? "Outstanding speed and accuracy! Your command of this subject is excellent. Focus on maintaining this level through periodic revision tests."
                      : result.accuracy >= 50 
                      ? "Good attempt! You have a solid grasp of core concepts, but there is room to improve. Review the incorrect answers and note down explanations."
                      : "Need improvement. We recommend revisiting the study material for these chapters, attempting chapter-wise practice tests, and reviewing step-by-step solutions."}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-semibold">
                  <span>Exam Category: <strong className="text-slate-800">{result.categoryName}</strong></span>
                  <span>Speed Index: <strong className="text-slate-800">{totalQ > 0 ? Math.round((result.timeTakenSeconds / totalQ) * 10) / 10 : 0}s / Q</strong></span>
                </div>
              </div>

              {/* Donut Chart Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center">
                <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-2 self-start">Accuracy Breakdown</h4>
                <div className="w-full h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} Questions`, 'Count']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Custom Legend */}
                <div className="flex gap-4 text-xs font-bold mt-2">
                  <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-[#22C55E] rounded-full"></span><span>Correct ({corr})</span></span>
                  <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-[#EF4444] rounded-full"></span><span>Wrong ({wrg})</span></span>
                  <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-[#94A3B8] rounded-full"></span><span>Skipped ({skp})</span></span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* AI Performance Coach Feedback */}
        {aiCoachFeedback && (
          <div className="bg-gradient-to-br from-indigo-50 via-white to-blue-50/50 border border-indigo-100 rounded-2xl p-6 shadow-sm mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full filter blur-xl"></div>
            
            <div className="flex items-center space-x-2.5 mb-4 border-b border-indigo-100/50 pb-3">
              <Sparkles className="w-5 h-5 text-indigo-650 animate-pulse" />
              <h3 className="text-lg font-black bg-gradient-to-r from-indigo-900 to-primary-755 bg-clip-text text-transparent">
                🧠 PrepIQ AI Performance Coach Corner
              </h3>
              <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-850 font-bold text-[9px] uppercase tracking-wider">
                Personalized Quiz Diagnostics
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-emerald-605 uppercase flex items-center space-x-1">
                    <span>💡 Your Strengths</span>
                  </h4>
                  <p className="text-slate-700 text-xs font-semibold mt-1 bg-emerald-50/20 p-2.5 rounded-xl border border-emerald-100/40">
                    {aiCoachFeedback.strengths || "Strong conceptual foundation on the tested chapters."}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-red-500 uppercase flex items-center space-x-1">
                    <span>⚠️ Areas for Improvement</span>
                  </h4>
                  <p className="text-slate-700 text-xs font-semibold mt-1 bg-red-50/20 p-2.5 rounded-xl border border-red-100/40">
                    {aiCoachFeedback.weaknesses || "Time management, calculation speed, and formulas review needed."}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase">🔍 Topic Weakness Analysis</h4>
                  <p className="text-slate-700 text-xs font-medium mt-1 leading-relaxed">{aiCoachFeedback.topicWiseWeakness}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase">📋 Actions & Study Strategy</h4>
                  <p className="text-slate-700 text-xs font-medium mt-1 leading-relaxed">{aiCoachFeedback.improvementSuggestions}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-indigo-100/50 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="md:col-span-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase">📅 3-Day Actionable Study Plan</h4>
                <p className="text-slate-700 text-xs mt-1 bg-white/60 p-2.5 rounded-xl border border-indigo-50 font-semibold italic">
                  {aiCoachFeedback.studyPlan}
                </p>
              </div>
              
              <div className="bg-white/80 border border-indigo-50 rounded-xl p-3.5 flex flex-col justify-between items-center text-center">
                <span className="text-[9px] text-slate-400 font-extrabold uppercase">Next Revision Goal</span>
                <p className="text-[10px] font-bold text-slate-700 mt-1.5 leading-snug">
                  {aiCoachFeedback.recommendedQuizzes || "Practice basic quantitative aptitudes"}
                </p>
                
                {aiCoachFeedback.recommendedQuizId && (
                  <Link
                    to={`/quiz/${aiCoachFeedback.recommendedQuizId}`}
                    className="w-full mt-3 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-lg text-[10px] transition-colors inline-block text-center"
                  >
                    Attempt Suggested Quiz
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Detailed Question Review List */}
        <h2 className="text-xl font-bold text-slate-900 mb-6">Detailed Solutions & Review</h2>
        <div className="space-y-6">
          {quiz.questions?.map((q, idx) => {
            // Find user's answer (we can map evaluations)
            const evaluation = result.questionEvaluations ? result.questionEvaluations[q.id] : null;
            const isCorrect = evaluation === true;
            
            // Check if student skipped or got wrong
            const hasEvaluation = result.questionEvaluations && result.questionEvaluations[q.id] !== undefined;

            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                {/* Header */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="w-7 h-7 rounded-lg bg-slate-100 font-bold text-xs flex items-center justify-center text-slate-650">
                      Q{idx + 1}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded ${
                      evaluation === true ? 'bg-emerald-50 text-emerald-700' :
                      evaluation === false ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {evaluation === true ? 'Correct' : evaluation === false ? 'Incorrect' : 'Skipped / Unattempted'}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => handleToggleBookmark(q.id)}
                    className={`p-2 rounded-lg transition-all flex items-center space-x-1.5 text-xs font-semibold ${
                      bookmarks[q.id] ? 'text-primary-600 bg-primary-50' : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <BookMarked className="w-4 h-4" />
                    <span>{bookmarks[q.id] ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                {/* Question */}
                <p className="font-bold text-slate-900 leading-relaxed mb-5 whitespace-pre-wrap">{q.questionText}</p>

                {/* Options Review Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-sm">
                  {[
                    { label: 'A', text: q.optionA },
                    { label: 'B', text: q.optionB },
                    { label: 'C', text: q.optionC },
                    { label: 'D', text: q.optionD }
                  ].map((opt) => {
                    const isCorrectAnswer = q.correctAnswer === opt.label;
                    
                    // Style check
                    let wrapperClass = 'border-slate-150 text-slate-750 bg-slate-50/20';
                    if (isCorrectAnswer) {
                      wrapperClass = 'border-emerald-500 bg-emerald-50/20 text-emerald-950 font-semibold';
                    }

                    return (
                      <div key={opt.label} className={`p-3 rounded-lg border flex items-center space-x-3 ${wrapperClass}`}>
                        <span className={`w-6 h-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 ${
                          isCorrectAnswer
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {opt.label}
                        </span>
                        <span>{opt.text}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Drawer / Card */}
                {q.explanation && (
                  <div className="mt-4 p-4 bg-primary-50/30 border border-primary-50 rounded-lg text-xs leading-relaxed text-slate-700">
                    <p className="font-bold text-primary-900 mb-1 flex items-center space-x-1">
                      <HelpCircle className="w-4 h-4 shrink-0 text-primary-600" />
                      <span>Step-by-Step Explanation:</span>
                    </p>
                    <p className="whitespace-pre-line text-slate-650">{q.explanation}</p>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default QuizResult;
