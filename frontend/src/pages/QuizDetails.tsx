import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { Quiz } from '../types';
import { Clock, HelpCircle, AlertTriangle, Play, ChevronLeft, ArrowRight, Loader2 } from 'lucide-react';

const QuizDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await api.get(`/quizzes/${id}`);
        setQuiz(response.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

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

  if (!quiz) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold">Quiz Not Found</h2>
          <p className="text-slate-500 text-sm mt-1">The mock test you requested does not exist or was deleted.</p>
          <Link to="/quizzes" className="mt-6 px-4 py-2 bg-primary-600 text-white rounded-lg font-bold text-sm">
            Back to Quiz List
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const totalPossibleScore = quiz.questionCount * quiz.positiveMarks;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back Link */}
        <Link to="/quizzes" className="inline-flex items-center space-x-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 mb-6">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Quizzes</span>
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {/* Header */}
          <div className="border-b border-slate-100 pb-6 mb-6">
            <span className="px-2.5 py-1 bg-primary-50 text-primary-750 font-bold rounded text-xs">
              {quiz.categoryName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">{quiz.title}</h1>
            <p className="mt-2 text-slate-500 text-sm">
              {quiz.description || "Take this mock exam under simulated real-world rules to benchmark your preparations."}
            </p>
          </div>

          {/* Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-8">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Duration</p>
              <div className="flex items-center space-x-1.5 mt-1">
                <Clock className="w-4 h-4 text-primary-600" />
                <span className="text-lg font-bold text-slate-900">{quiz.durationMinutes} Minutes</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Questions Count</p>
              <div className="flex items-center space-x-1.5 mt-1">
                <HelpCircle className="w-4 h-4 text-primary-600" />
                <span className="text-lg font-bold text-slate-900">{quiz.questionCount} Questions</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl col-span-2 sm:col-span-1">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Maximum Marks</p>
              <div className="flex items-center space-x-1.5 mt-1">
                <span className="w-4 h-4 rounded-full bg-primary-100 text-primary-700 font-bold text-[10px] flex items-center justify-center">M</span>
                <span className="text-lg font-bold text-slate-900">{totalPossibleScore} Marks</span>
              </div>
            </div>
          </div>

          {/* Test Guidelines */}
          <div className="bg-slate-50 border border-slate-150 rounded-xl p-5 mb-8">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center space-x-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Exam Instructions & Guidelines:</span>
            </h3>
            <ul className="text-xs text-slate-650 space-y-2 list-disc list-inside">
              <li>Each correct response awards <span className="font-bold text-emerald-700">+{quiz.positiveMarks}</span> marks.</li>
              <li>Incorrect responses will result in a penalty of <span className="font-bold text-red-700">-{quiz.negativeMarks}</span> marks.</li>
              <li>Questions left unattempted will carry no marks penalty.</li>
              <li>Once you click 'Start Exam', the countdown timer will begin immediately.</li>
              <li>The test will auto-submit when the duration timer reaches zero.</li>
              <li>Do not close the tab or reload the window during the test. Your current attempt progress will be lost.</li>
            </ul>
          </div>

          {/* Agreement Checkbox */}
          <div className="mb-8">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 mt-0.5"
              />
              <span className="text-sm font-medium text-slate-650 select-none">
                I have read and understood the rules and guidelines listed above. I am ready to start my exam.
              </span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4 border-t border-slate-100 pt-6">
            <Link
              to="/quizzes"
              className="px-6 py-3 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold rounded-lg text-sm transition-all"
            >
              Cancel
            </Link>
            <button
              onClick={() => navigate(`/quiz-attempt/${quiz.id}`)}
              disabled={!agreed}
              className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg text-sm shadow-md shadow-primary-100 transition-all inline-flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
            >
              <span>Start Exam</span>
              <Play className="w-4 h-4 fill-white" />
            </button>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default QuizDetails;
