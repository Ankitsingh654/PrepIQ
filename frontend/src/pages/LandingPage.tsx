import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, Award, Zap, BarChart3,
  BookMarked, Shield, Users, Target, Flame, Sparkles,
  Clock, Compass, HelpCircle, Star, Search, ChevronRight, BookOpen
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { label: 'Questions Available', value: '45,000+', color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Mock Test Series', value: '850+', color: 'text-sky-500', bg: 'bg-sky-50' },
    { label: 'Active Aspirants', value: '25,000+', color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Daily Practice Selections', value: '10,000+', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ];

  const categories = [
    { name: 'SSC CGL', slug: 'ssc-cgl', questions: '15,000+ Qs', tests: '145 Mocks', desc: 'Staff Selection Commission - Combined Graduate Level', badge: 'Popular' },
    { name: 'SSC CHSL', slug: 'ssc-chsl', questions: '10,000+ Qs', tests: '95 Mocks', desc: 'SSC Combined Higher Secondary Level (10+2)', badge: '' },
    { name: 'Railway NTPC', slug: 'railway-ntpc', questions: '12,000+ Qs', tests: '80 Mocks', desc: 'RRB Non-Technical Popular Categories', badge: 'High Vacancies' },
    { name: 'Banking PO', slug: 'banking-po', questions: '18,000+ Qs', tests: '120 Mocks', desc: 'SBI PO & IBPS Probationary Officer Exams', badge: 'New Syllabus' },
    { name: 'Banking Clerk', slug: 'banking-clerk', questions: '14,000+ Qs', tests: '85 Mocks', desc: 'SBI Clerk & IBPS Common Recruitment Process', badge: '' },
    { name: 'UPSC CSE', slug: 'upsc', questions: '20,000+ Qs', tests: '210 Mocks', desc: 'Union Public Service Commission - Civil Services', badge: 'IAS/IPS' },
    { name: 'BPSC', slug: 'bpsc', questions: '8,000+ Qs', tests: '60 Mocks', desc: 'Bihar Public Service Commission State Services', badge: '' },
    { name: 'Current Affairs', slug: 'current-affairs', questions: '5,000+ Qs', tests: '50 Mocks', desc: 'Daily GK & Current Affairs Mock Sheets', badge: 'Daily Updated' }
  ];

  const featuredMocks = [
    { title: 'SSC CGL 2026 Tier-I Premium Mock', category: 'SSC CGL', questions: 100, duration: 60, marks: 200, difficulty: 'MEDIUM', attempts: '14,240 attempts' },
    { title: 'SBI PO 2026 Prelims Diagnostic Test', category: 'Banking PO', questions: 100, duration: 60, marks: 100, difficulty: 'HARD', attempts: '9,810 attempts' },
    { title: 'UPSC Prelims Paper-I (GS) Master Test', category: 'UPSC CSE', questions: 100, duration: 120, marks: 200, difficulty: 'HARD', attempts: '5,490 attempts' }
  ];

  const testimonials = [
    { name: 'Anish Sharma', role: 'Cracked SSC CGL (All India Rank 45)', text: "PrepIQ's diagnostic engine pinpointed exactly where I was making calculation mistakes in Quantitative Aptitude. The daily streaks and category-wise charts kept me accountable. Highly recommended!", avatar: 'A' },
    { name: 'Priya Patel', role: 'Selected as SBI PO (Batch of 2025)', text: "The accuracy graphs and detailed explanations are better than any major platform I used. Simulating negative marking helped me master precision on exam day.", avatar: 'P' },
    { name: 'Rajesh Kumar', role: 'Selected in RRB NTPC', text: "Daily current affairs quizzes are free and extremely relevant. I solved 50+ mocks on PrepIQ which perfectly matched the actual test interface.", avatar: 'R' }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/quizzes?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/quizzes');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white border-b border-indigo-900/30">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/10 rounded-full filter blur-3xl translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-sky-600/10 rounded-full filter blur-3xl -translate-x-24 translate-y-24"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-primary-500/15 border border-primary-500/35 text-primary-350 text-xs font-semibold uppercase tracking-wider"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary-400" />
              <span>Premium Exam Preparation Suite</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]"
            >
              Crack SSC, Railway, Banking & UPSC <br />
              with <span className="bg-gradient-to-r from-primary-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">Smart Practice</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-slate-300 text-base sm:text-lg max-w-2xl font-medium leading-relaxed"
            >
              Practice daily, track performance, and improve your rank. Access simulated test series, micro-accuracy diagnostic tools, and national benchmark scores.
            </motion.p>

            {/* Search Bar */}
            <motion.form
              onSubmit={handleSearchSubmit}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="w-full max-w-xl flex bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/15 focus-within:border-primary-500 transition-all shadow-xl"
            >
              <div className="relative flex-grow flex items-center pl-3">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for SSC CGL, Banking, Current Affairs..."
                  className="w-full bg-transparent border-0 text-white placeholder-slate-400 text-sm focus:ring-0 focus:outline-none pl-2.5 pr-2"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-xs transition-colors flex items-center space-x-1.5 shadow-md shadow-primary-950/50"
              >
                <span>Search</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <Link
                to="/register"
                className="px-6 py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-900/35 transition-all hover:scale-105 inline-flex items-center space-x-2 text-sm"
              >
                <span>Start Free Practice</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl border border-white/20 transition-all text-sm inline-flex items-center space-x-2"
              >
                <span>Attempt Daily Quiz</span>
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
              </Link>
            </motion.div>
          </div>

          {/* Hero Illustration Cards */}
          <div className="lg:col-span-5 relative flex flex-col items-center">
            {/* Main Premium Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 shadow-2xl w-full max-w-sm relative"
            >
              <div className="absolute -top-3 -right-3 px-3 py-1 bg-amber-500 rounded-full text-slate-900 font-extrabold text-[10px] uppercase tracking-wider flex items-center space-x-1">
                <Flame className="w-3.5 h-3.5 fill-slate-900" />
                <span>HOT</span>
              </div>

              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-[10px] uppercase">
                    Free Quiz Challenge
                  </span>
                  <h4 className="font-extrabold text-lg text-white mt-1.5">Daily Current Affairs Quiz</h4>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs text-slate-350">
                  <span className="flex items-center space-x-1.5">
                    <BookOpen className="w-4 h-4 text-primary-400" />
                    <span>10 Questions</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <Clock className="w-4 h-4 text-sky-400" />
                    <span>5 Mins Limit</span>
                  </span>
                </div>

                <div className="w-full h-[1px] bg-white/10"></div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-xs text-slate-300">Earn double streak points</span>
                  </div>
                  <span className="text-xs font-bold text-emerald-400">Streak Active</span>
                </div>

                <Link
                  to="/login"
                  className="w-full py-3 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center space-x-2"
                >
                  <span>Solve Free Mock Now</span>
                  <ChevronRight className="w-4 h-4 text-slate-900" />
                </Link>
              </div>
            </motion.div>

            {/* Float Badge */}
            <div className="absolute -left-10 bottom-6 bg-slate-900 border border-slate-700/60 rounded-2xl p-4 shadow-xl flex items-center space-x-3 hidden md:flex">
              <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-white">94.8%</p>
                <p className="text-[9px] text-slate-400 font-semibold uppercase">Average accuracy target</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Aggregate Stats Section */}
      <section className="py-10 bg-white border-b border-slate-200 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 rounded-2xl transition-colors hover:bg-slate-50/50">
                <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl font-bold flex items-center justify-center`}>
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 leading-none">{stat.value}</h3>
                  <p className="text-xs text-slate-450 font-bold uppercase mt-1.5">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Exam Categories Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-3 py-1 rounded-full">
            All Exams Covered
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
            Target Exams & Free Test Series
          </h2>
          <p className="text-slate-500 font-medium text-sm sm:text-base">
            Select your target category to access diagnostic questions curated by academic experts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <div
              key={idx}
              onClick={() => navigate('/login')}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all hover:scale-[1.02] cursor-pointer flex flex-col justify-between group relative overflow-hidden"
            >
              {cat.badge && (
                <span className="absolute top-3 right-3 text-[9px] font-bold text-primary-650 bg-primary-50 px-2 py-0.5 rounded-full uppercase border border-primary-100">
                  {cat.badge}
                </span>
              )}

              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow-md">
                  {cat.name.slice(0, 2)}
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-900 group-hover:text-primary-650 transition-colors text-base">
                    {cat.name}
                  </h4>
                  <p className="text-xs text-slate-450 mt-1 line-clamp-2">
                    {cat.desc}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[10px] font-bold text-slate-400 uppercase">
                  <span>{cat.questions} &bull; {cat.tests}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary-600 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Mock Tests */}
      <section className="py-20 bg-slate-100/50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                High-Yield Practice Mocks
              </span>
              <h2 className="text-3xl font-black text-slate-900 mt-3">Recommended Mock Exams</h2>
              <p className="text-slate-500 font-medium text-xs sm:text-sm mt-1">
                Start practice with trending mocks covering latest actual blueprints.
              </p>
            </div>
            <Link
              to="/login"
              className="px-5 py-2.5 bg-white border border-slate-200 hover:border-slate-350 text-slate-700 font-bold rounded-xl text-xs transition-all shrink-0 shadow-sm"
            >
              Explore Full Catalog &rarr;
            </Link>
          </div>

          <div className="space-y-4">
            {featuredMocks.map((mock, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all hover:scale-[1.005] flex flex-col sm:flex-row justify-between sm:items-center gap-4 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-600"></div>

                <div className="pl-2">
                  <div className="flex items-center space-x-2.5">
                    <span className="px-2 py-0.5 rounded bg-primary-50 text-primary-750 font-bold text-[10px] border border-primary-100">
                      {mock.category}
                    </span>
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${mock.difficulty === 'EASY' ? 'bg-emerald-50 text-emerald-700' :
                      mock.difficulty === 'MEDIUM' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                      }`}>
                      {mock.difficulty}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-slate-950 text-base mt-2">{mock.title}</h4>
                  <p className="text-xs text-slate-455 mt-1">
                    Standard full-syllabus mock test matching negative marks constraints.
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 sm:border-l sm:border-slate-100 sm:pl-6 shrink-0">
                  <div className="text-left sm:text-right text-xs text-slate-500">
                    <p className="font-bold">{mock.questions} Questions &bull; {mock.duration} Mins</p>
                    <div className="flex flex-col sm:items-end text-[10px] mt-1 text-slate-450 font-medium">
                      <span>Attempts: <span className="font-semibold text-slate-700">{mock.attempts}</span></span>
                      <span>Maximum Marks: <span className="font-bold text-slate-805">{mock.marks} Pts</span></span>
                    </div>
                  </div>

                  <Link
                    to="/login"
                    className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all"
                  >
                    Attempt Mock
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Unique Platform Features */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-650 bg-indigo-50 px-3 py-1 rounded-full">
              Engineered For Results
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
              A Prep Desk Built for Complete Subject Mastery
            </h2>
            <p className="text-slate-550 font-medium text-sm sm:text-base leading-relaxed">
              We focus on data-driven preparation. Rather than making you solve thousands of random questions, our diagnostic engine highlights exact chapter weaknesses.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start space-x-3.5">
                <div className="p-1 bg-emerald-100 text-emerald-600 rounded-lg shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Vetted Step-by-Step Explanations</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Every single question contains a thorough explanation to help you understand conceptual mistakes immediately.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="p-1 bg-emerald-100 text-emerald-600 rounded-lg shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Save/Bookmark Doubtful Doubts</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Instantly bookmark difficult items during mock tests to review them separately before heading to the examination hall.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="p-1 bg-emerald-100 text-emerald-600 rounded-lg shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Simulated Exam Rules</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Standard countdown timer, question palette selectors, and negative/positive marking rules configured dynamically.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-tr from-indigo-50 via-sky-50/50 to-slate-50 rounded-3xl p-8 border border-slate-200/60 shadow-inner flex flex-col justify-center space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest">Speed & Accuracy Progress</h4>
                <BarChart3 className="w-4 h-4 text-primary-600" />
              </div>
              <div className="flex items-end justify-between h-20 gap-3 pt-2">
                <div className="w-full bg-slate-100 rounded-lg h-[40%] transition-all hover:bg-primary-500"></div>
                <div className="w-full bg-slate-100 rounded-lg h-[65%] transition-all hover:bg-primary-500"></div>
                <div className="w-full bg-slate-100 rounded-lg h-[55%] transition-all hover:bg-primary-500"></div>
                <div className="w-full bg-primary-600 rounded-lg h-[85%]"></div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
                  <Flame className="w-6 h-6 fill-amber-400" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">7 Days Practice Streak</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Solve quizzes daily to keep the fire alive!</p>
                </div>
              </div>
              <span className="text-xs font-black text-amber-800 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full">Active</span>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full filter blur-3xl -translate-x-1/2 -translate-y-1/2"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-400 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
              Aspirants Feedback
            </span>
            <h2 className="text-3xl sm:text-4xl font-black mt-3">
              Success Stories from Real Users
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm flex flex-col justify-between hover:border-white/20 transition-all hover:scale-[1.01]">
                <p className="text-slate-300 italic text-sm leading-relaxed mb-6">
                  "{t.text}"
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-primary-600 text-white font-extrabold text-xs flex items-center justify-center border border-white/10 shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">{t.name}</h4>
                    <p className="text-[10px] text-slate-400 font-semibold">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Conversion Banner */}
      <section className="bg-gradient-to-r from-primary-650 to-indigo-650 text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black">
            Ready to Ace Your Upcoming Exam?
          </h2>
          <p className="text-primary-100 max-w-2xl mx-auto font-medium text-sm sm:text-base">
            Create your free account today to attempt full syllabus tests, track speed benchmarks, and join thousands of successful aspirants.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-4 bg-white text-slate-900 font-bold rounded-xl shadow-lg transition-all hover:scale-105 text-sm"
            >
              Register for Free Now
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 bg-primary-700 text-white font-bold rounded-xl border border-primary-500 hover:bg-primary-750 transition-all text-sm"
            >
              Sign In to Your Desk
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
