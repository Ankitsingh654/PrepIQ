import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { Quiz, Category, State } from '../types';
import { useAuthStore } from '../store/authStore';
import { Search, SlidersHorizontal, BookOpen, Clock, AlertCircle, Loader2, Landmark } from 'lucide-react';

const QuizListing: React.FC = () => {
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedState, setSelectedState] = useState<string>(
    user?.stateId ? user.stateId.toString() : 'national'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  useEffect(() => {
    const fetchQuizzesAndCategories = async () => {
      setLoading(true);
      try {
        const stateParam = selectedState === 'national' ? undefined : Number(selectedState);
        const [categoriesRes, quizzesRes] = await Promise.all([
          api.get('/categories', { params: { stateId: stateParam } }),
          api.get('/quizzes', { params: { stateId: stateParam } })
        ]);
        setCategories(categoriesRes.data);
        setQuizzes(quizzesRes.data);
      } catch (e) {
        console.error("Failed to load quizzes", e);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzesAndCategories();
  }, [selectedState]);

  if (loading && quizzes.length === 0) {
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

  // Filter quizzes
  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesCategory = selectedCategory === 'all' || quiz.categoryId.toString() === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || quiz.difficulty === selectedDifficulty.toUpperCase();
    const matchesSearch = quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (quiz.description && quiz.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesDifficulty && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Explore Available Quizzes</h1>
          <p className="mt-2 text-slate-600 text-sm">
            Select an exam category or search specifically for the test you want to attempt.
          </p>
        </div>

        {/* Filter controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Search bar */}
          <div className="md:col-span-4 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search quiz title, exam name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700"
            />
          </div>

          {/* State Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700 bg-white"
            >
              <option value="national">National Exams Only</option>
              {states.map((s) => (
                <option key={s.id} value={s.id.toString()}>
                  {s.name} Exams
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700 bg-white"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id.toString()}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-slate-700 bg-white"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Quiz Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
          </div>
        ) : filteredQuizzes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="px-2.5 py-1 bg-slate-55 rounded text-primary-800 font-semibold text-xs border border-primary-100 flex items-center space-x-1">
                      {quiz.isStateSpecific && quiz.stateName ? (
                        <>
                          <Landmark className="w-3.5 h-3.5 text-indigo-500 mr-1" />
                          <span>{quiz.stateName} &bull; {quiz.categoryName}</span>
                        </>
                      ) : (
                        <span>{quiz.categoryName}</span>
                      )}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                      quiz.difficulty === 'EASY' ? 'bg-emerald-50 text-emerald-700' :
                      quiz.difficulty === 'MEDIUM' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {quiz.difficulty}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-900 mt-4 line-clamp-1">{quiz.title}</h3>
                  <p className="text-slate-500 text-sm mt-1.5 line-clamp-2 h-10">
                    {quiz.description || "Simulate real exam conditions with positive and negative marking rules."}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-4 mb-5 text-slate-500 text-xs">
                    <div className="flex items-center space-x-1.5">
                      <BookOpen className="w-4 h-4 text-slate-400" />
                      <span>{quiz.questionCount} Questions</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{quiz.durationMinutes} Minutes</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span>+{quiz.positiveMarks} Correct</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                      <span>-{quiz.negativeMarks} Penalty</span>
                    </div>
                  </div>

                  <Link
                    to={`/quiz/${quiz.id}`}
                    className="block w-full text-center py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-colors text-sm shadow-sm"
                  >
                    Attempt Mock Test
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-lg mx-auto shadow-sm">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">No quizzes match your filters</h3>
            <p className="text-slate-500 text-sm mt-1.5">
              Try adjusting your category selection, changing the difficulty, or searching for other keywords.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedDifficulty('all');
                setSearchQuery('');
                setSelectedState(user?.stateId ? user.stateId.toString() : 'national');
              }}
              className="mt-5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-sm transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default QuizListing;
