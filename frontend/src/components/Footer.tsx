import React from 'react';
import { GraduationCap } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-white">
              <GraduationCap className="h-6 w-6 text-primary-500" />
              <span className="text-xl font-bold">PrepIQ</span>
            </div>
            <p className="text-sm">
              Prepare Smart. Rank Higher. The ultimate preparation platform for cracking government exams.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Features</h3>
            <ul className="space-y-2 text-sm">
              <li>Category Quizzes</li>
              <li>Realtime Timer</li>
              <li>Streak Tracking</li>
              <li>Global Leaderboard</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Exams Covered</h3>
            <ul className="space-y-2 text-sm">
              <li>SSC & Railway</li>
              <li>Banking Exams</li>
              <li>UPSC & PCS</li>
              <li>Defence & Police</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Security Information</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-slate-850 text-center text-xs">
          &copy; {new Date().getFullYear()} PrepIQ. All rights reserved. Made for aspirants nationwide.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
