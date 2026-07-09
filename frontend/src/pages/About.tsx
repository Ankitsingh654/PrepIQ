import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ShieldCheck, Target, Award, Compass } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Smart Preparation for Government Exams
          </h1>

          <p className="mt-4 text-xl text-slate-600">
            PrepIQ helps aspirants prepare for SSC, Railway, Banking, UPSC, BPSC,
            CTET and Teacher exams through personalized practice, mock tests and
            performance analytics.
          </p>
        </div>

        {/* Why PrepIQ Exists + Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">
              Why PrepIQ Exists
            </h2>

            <p className="text-slate-600 leading-relaxed">
              Every year, millions of students prepare for competitive exams.
              Many work hard but struggle to identify where they are losing
              marks and what needs improvement.
            </p>

            <p className="text-slate-600 leading-relaxed">
              PrepIQ helps students understand their strengths and weaknesses
              through mock tests, performance analytics, rankings and
              personalized learning insights.
            </p>
          </div>

          <div className="bg-gradient-to-tr from-primary-600 to-indigo-600 p-8 rounded-2xl text-white shadow-xl">
            <h3 className="text-2xl font-bold mb-4">
              Platform Stats
            </h3>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-3xl font-extrabold">45,000+</p>
                <p className="text-sm text-primary-100">Questions</p>
              </div>

              <div>
                <p className="text-3xl font-extrabold">850+</p>
                <p className="text-sm text-primary-100">Mock Tests</p>
              </div>

              <div>
                <p className="text-3xl font-extrabold">8+</p>
                <p className="text-sm text-primary-100">Exam Categories</p>
              </div>

              <div>
                <p className="text-3xl font-extrabold">24x7</p>
                <p className="text-sm text-primary-100">Learning Access</p>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="p-6 bg-white border border-slate-200 rounded-xl text-center">
            <Target className="w-10 h-10 text-primary-600 mx-auto mb-4" />
            <h4 className="font-bold text-slate-900 mb-2">
              Personalized Learning
            </h4>
            <p className="text-sm text-slate-600">
              Content and recommendations based on your target exam.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-xl text-center">
            <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
            <h4 className="font-bold text-slate-900 mb-2">
              Trusted Content
            </h4>
            <p className="text-sm text-slate-600">
              Carefully curated questions, explanations and practice material.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-xl text-center">
            <Award className="w-10 h-10 text-amber-600 mx-auto mb-4" />
            <h4 className="font-bold text-slate-900 mb-2">
              Rankings & Competition
            </h4>
            <p className="text-sm text-slate-600">
              Compare your performance with other aspirants across exams.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-xl text-center">
            <Compass className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
            <h4 className="font-bold text-slate-900 mb-2">
              Performance Analytics
            </h4>
            <p className="text-sm text-slate-600">
              Track accuracy, speed, strengths and improvement areas.
            </p>
          </div>
        </div>

        {/* Mission */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">
            Our Mission
          </h2>

          <p className="max-w-3xl mx-auto text-slate-600 leading-relaxed">
            To make quality government exam preparation affordable,
            accessible and effective for every student, regardless of
            location or background.
          </p>
        </div>

        {/* Vision */}
        <div className="mt-12 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">
            Our Vision
          </h2>

          <p className="max-w-3xl mx-auto text-slate-600 leading-relaxed">
            To become India's most trusted personalized exam preparation
            platform for government job aspirants.
          </p>
        </div>

        {/* CTA */}
        <div className="mt-20 bg-gradient-to-r from-primary-600 to-indigo-600 rounded-2xl p-10 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">
            Practice Smart. Track Progress. Crack Your Dream Exam.
          </h2>

          <p className="text-primary-100">
            Join thousands of aspirants preparing smarter with PrepIQ.
          </p>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default About;