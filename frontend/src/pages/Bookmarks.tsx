import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { Question } from '../types';
import { BookMarked, Trash2, HelpCircle, AlertCircle, Loader2 } from 'lucide-react';

const Bookmarks: React.FC = () => {
  const [bookmarks, setBookmarks] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    try {
      const response = await api.get('/questions/bookmarks');
      setBookmarks(response.data);
    } catch (e) {
      console.error("Failed to fetch bookmarks", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemove = async (questionId: number) => {
    try {
      await api.post(`/questions/${questionId}/bookmark`);
      // Update state local list
      setBookmarks((prev) => prev.filter(q => q.id !== questionId));
    } catch (e) {
      console.error("Failed to delete bookmark", e);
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

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center space-x-2">
            <BookMarked className="w-8 h-8 text-primary-600 shrink-0" />
            <span>Bookmarked Doubtful Questions</span>
          </h1>
          <p className="mt-2 text-slate-655 text-sm">
            Review the questions you bookmarked during practice mock tests. Re-study explanations to clarify doubts.
          </p>
        </div>

        {/* Bookmarked Questions List */}
        {bookmarks.length > 0 ? (
          <div className="space-y-6">
            {bookmarks.map((q, idx) => (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                
                {/* Topic Header */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-1 bg-slate-50 text-slate-700 font-bold rounded text-xs">
                      {q.categoryName}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      Difficulty: {q.difficulty}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemove(q.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-650 hover:bg-red-50 transition-all flex items-center space-x-1 text-xs font-bold"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Question */}
                <p className="font-bold text-slate-900 leading-relaxed mb-5 whitespace-pre-wrap">
                  {q.questionText}
                </p>

                {/* Option grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-sm">
                  {[
                    { label: 'A', text: q.optionA },
                    { label: 'B', text: q.optionB },
                    { label: 'C', text: q.optionC },
                    { label: 'D', text: q.optionD }
                  ].map((opt) => {
                    const isCorrectAnswer = q.correctAnswer === opt.label;
                    return (
                      <div
                        key={opt.label}
                        className={`p-3 rounded-lg border flex items-center space-x-3 ${
                          isCorrectAnswer
                            ? 'border-emerald-500 bg-emerald-50/20 text-emerald-950 font-semibold'
                            : 'border-slate-150 text-slate-700 bg-slate-50/10'
                        }`}
                      >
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

                {/* Explanation */}
                {q.explanation && (
                  <div className="mt-4 p-4 bg-primary-50/30 border border-primary-50 rounded-lg text-xs leading-relaxed text-slate-700">
                    <p className="font-bold text-primary-900 mb-1 flex items-center space-x-1">
                      <HelpCircle className="w-4 h-4 text-primary-600 shrink-0" />
                      <span>Step-by-Step Explanation:</span>
                    </p>
                    <p className="whitespace-pre-line text-slate-650">{q.explanation}</p>
                  </div>
                )}

              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-205 rounded-xl p-12 text-center max-w-md mx-auto shadow-sm">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 font-sans">No bookmarked questions</h3>
            <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
              When reviewing your test solutions, click 'Save' on any question to bookmark it here for later revisions.
            </p>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default Bookmarks;
