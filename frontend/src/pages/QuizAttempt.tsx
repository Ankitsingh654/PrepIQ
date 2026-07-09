import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { Quiz, Question } from '../types';
import { Clock, BookMarked, ChevronLeft, ChevronRight, CheckCircle2, RotateCcw, HelpCircle, Loader2 } from 'lucide-react';

const QuizAttempt: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // States
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({}); // questionId -> selectedOption
  const [bookmarks, setBookmarks] = useState<Record<number, boolean>>({}); // questionId -> boolean
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({}); // questionId -> boolean
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load Quiz & Questions
  useEffect(() => {
    const fetchQuizAndQuestions = async () => {
      try {
        const response = await api.get(`/quizzes/${id}`);
        setQuiz(response.data);
        const questionsList: Question[] = response.data.questions || [];
        setQuestions(questionsList);
        setTimeLeft(response.data.durationMinutes * 60);

        // Fetch user's existing bookmarks to initialize bookmarks state
        const bookmarksRes = await api.get('/questions/bookmarks');
        const bookmarkedList: Question[] = bookmarksRes.data || [];
        const bookmarkMap: Record<number, boolean> = {};
        bookmarkedList.forEach(q => {
          bookmarkMap[q.id] = true;
        });
        setBookmarks(bookmarkMap);

      } catch (e: any) {
        console.error(e);
        if (e.response && e.response.data && e.response.data.message && e.response.data.message.includes('PREMIUM_REQUIRED')) {
          alert("Premium Plan Required: This mock exam is premium-only. Redirecting to subscription plans.");
          navigate('/subscriptions');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchQuizAndQuestions();
  }, [id]);

  // Countdown timer logic
  useEffect(() => {
    if (timeLeft > 0 && !loading && quiz) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            autoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, loading, quiz]);

  const autoSubmit = () => {
    // Timer expired, submit immediately
    handleSubmit(true);
  };

  const handleOptionSelect = (option: string) => {
    const currentQuestion = questions[currentIdx];
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: option
    }));
  };

  const handleClearResponse = () => {
    const currentQuestion = questions[currentIdx];
    setAnswers((prev) => {
      const updated = { ...prev };
      delete updated[currentQuestion.id];
      return updated;
    });
  };

  const handleToggleBookmark = async () => {
    const currentQuestion = questions[currentIdx];
    try {
      // API call to toggle bookmark in DB
      const response = await api.post(`/questions/${currentQuestion.id}/bookmark`);
      setBookmarks((prev) => ({
        ...prev,
        [currentQuestion.id]: response.data // true/false returned by API
      }));
    } catch (e) {
      console.error("Failed to toggle bookmark", e);
    }
  };

  const handleToggleMarkReview = () => {
    const currentQuestion = questions[currentIdx];
    setMarkedForReview((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id]
    }));
  };

  const handleSubmit = async (forced = false) => {
    if (submitting) return;
    setSubmitting(true);

    // Calculate time taken
    const totalDurationSeconds = quiz ? quiz.durationMinutes * 60 : 0;
    const timeTaken = totalDurationSeconds - timeLeft;

    // Build payload structure
    const payload = {
      quizId: Number(id),
      answers: answers,
      timeTakenSeconds: timeTaken
    };

    try {
      const response = await api.post('/results/submit', payload);
      // Redirect to Result Details page
      navigate(`/result/${response.data.id}`);
    } catch (e) {
      console.error("Submission failed", e);
      alert("Submission failed. Please check connection and try again.");
      setSubmitting(false);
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

  if (!quiz || questions.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
          <HelpCircle className="w-12 h-12 text-slate-355 mb-4" />
          <h2 className="text-xl font-bold">No Questions in Quiz</h2>
          <p className="text-slate-500 text-sm mt-1">This quiz does not contain any questions yet.</p>
          <button onClick={() => navigate('/quizzes')} className="mt-6 px-4 py-2 bg-primary-600 text-white rounded-lg font-bold text-sm">
            Back to Quizzes
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const isSelected = (opt: string) => answers[currentQuestion.id] === opt;

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="flex flex-col min-h-screen bg-slate-55">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Question Pane */}
        <div className="flex-grow flex flex-col justify-between bg-white border border-slate-205 rounded-2xl shadow-sm p-6 sm:p-8">
          <div>
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="ml-3 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {currentQuestion.difficulty}
                </span>
              </div>
              <button
                onClick={handleToggleBookmark}
                className={`p-2 rounded-lg transition-all flex items-center space-x-1.5 text-xs font-bold ${
                  bookmarks[currentQuestion.id]
                    ? 'text-primary-600 bg-primary-50 hover:bg-primary-100'
                    : 'text-slate-450 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <BookMarked className="w-4 h-4" />
                <span>{bookmarks[currentQuestion.id] ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
            </div>

            {/* Question Text */}
            <div className="mb-8">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed whitespace-pre-wrap">
                {currentQuestion.questionText}
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-4">
              {[
                { label: 'A', text: currentQuestion.optionA },
                { label: 'B', text: currentQuestion.optionB },
                { label: 'C', text: currentQuestion.optionC },
                { label: 'D', text: currentQuestion.optionD }
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => handleOptionSelect(opt.label)}
                  className={`w-full text-left p-4 rounded-xl border transition-all text-sm sm:text-base flex items-center space-x-4 ${
                    isSelected(opt.label)
                      ? 'border-primary-600 bg-primary-50/40 text-primary-900 font-semibold shadow-sm'
                      : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50/50 text-slate-700'
                  }`}
                >
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                    isSelected(opt.label)
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {opt.label}
                  </span>
                  <span>{opt.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Nav Actions */}
          <div className="mt-12 pt-6 border-t border-slate-100 flex flex-wrap gap-4 justify-between items-center">
            <div className="flex space-x-2">
              <button
                onClick={handleClearResponse}
                disabled={!answers[currentQuestion.id]}
                className="px-4 py-2 border border-slate-200 text-slate-650 hover:bg-slate-50 rounded-lg text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Clear Response
              </button>
              <button
                onClick={handleToggleMarkReview}
                className={`px-4 py-2 border rounded-lg text-xs font-semibold transition-all ${
                  markedForReview[currentQuestion.id]
                    ? 'border-amber-500 bg-amber-50 text-amber-700 font-bold'
                    : 'border-slate-200 text-slate-650 hover:bg-slate-50'
                }`}
              >
                {markedForReview[currentQuestion.id] ? 'Marked for Review' : 'Mark for Review'}
              </button>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-lg disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </button>
              
              {currentIdx === questions.length - 1 ? (
                <button
                  onClick={() => setShowSubmitModal(true)}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-sm transition-colors shadow-sm"
                >
                  Submit Exam
                </button>
              ) : (
                <button
                  onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                  className="p-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Palette Pane */}
        <div className="w-full lg:w-80 bg-white border border-slate-205 rounded-2xl shadow-sm p-6 shrink-0 flex flex-col justify-between">
          <div>
            {/* Timer Box */}
            <div className={`p-4 rounded-xl border flex items-center justify-between mb-6 ${
              timeLeft < 120 ? 'bg-red-50 border-red-100 text-red-700 animate-pulse' : 'bg-slate-50 border-slate-100 text-slate-700'
            }`}>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 shrink-0" />
                <span className="text-xs font-semibold uppercase tracking-wider">Remaining Time</span>
              </div>
              <span className="text-xl font-mono font-black">{formatTime(timeLeft)}</span>
            </div>

            {/* Score Schemes info */}
            <div className="mb-6 grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-400">
              <div className="p-2 border border-slate-100 rounded-lg bg-slate-50/50">
                Correct: <span className="text-emerald-600">+{quiz.positiveMarks}</span>
              </div>
              <div className="p-2 border border-slate-100 rounded-lg bg-slate-50/50">
                Penalty: <span className="text-red-500">-{quiz.negativeMarks}</span>
              </div>
            </div>

            {/* Questions Grid */}
            <h3 className="font-bold text-slate-900 text-sm mb-4">Question Palette</h3>
            
            <div className="grid grid-cols-5 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAns = !!answers[q.id];
                const isMarked = !!markedForReview[q.id];
                
                // Styling based on status
                let btnStyle = 'bg-slate-100 text-slate-650 hover:bg-slate-200 border-transparent';
                if (isAns && isMarked) {
                  btnStyle = 'bg-purple-600 text-white border-transparent';
                } else if (isAns) {
                  btnStyle = 'bg-emerald-600 text-white border-transparent';
                } else if (isMarked) {
                  btnStyle = 'bg-amber-500 text-white border-transparent';
                }
                
                if (isCurrent) {
                  btnStyle += ' ring-2 ring-primary-500 ring-offset-2';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 w-9 text-xs font-bold rounded-lg border transition-all flex items-center justify-center ${btnStyle}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            
            {/* Palette legend */}
            <div className="mt-6 space-y-2 text-xs border-t border-slate-100 pt-4">
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-600 block"></span>
                <span className="text-slate-500 font-medium">Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-amber-500 block"></span>
                <span className="text-slate-500 font-medium">Marked for Review</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-purple-600 block"></span>
                <span className="text-slate-500 font-medium">Answered & Marked Review</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-250 block"></span>
                <span className="text-slate-500 font-medium">Not Answered</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="w-full mt-8 py-3 bg-slate-900 hover:bg-slate-805 text-white font-bold rounded-lg text-sm transition-colors shadow-sm"
          >
            Submit Entire Exam
          </button>
        </div>

      </main>

      {/* Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-bold text-slate-900">Submit Mock Test?</h3>
            <p className="text-slate-500 text-sm mt-2">
              You have answered <span className="font-bold text-slate-900">{answeredCount}</span> out of <span className="font-bold text-slate-900">{questions.length}</span> questions.
              <br />Are you sure you want to finish and view results?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold rounded-lg text-sm"
              >
                Go Back
              </button>
              <button
                onClick={() => {
                  setShowSubmitModal(false);
                  handleSubmit();
                }}
                disabled={submitting}
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg text-sm transition-all disabled:opacity-40"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default QuizAttempt;
