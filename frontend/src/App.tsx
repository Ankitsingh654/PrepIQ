import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import VerifyEmail from './pages/VerifyEmail';
import About from './pages/About';
import Contact from './pages/Contact';
import { OfflineProvider } from './context/OfflineContext';
import { Toaster, toast } from 'react-hot-toast';

// Override default alert
(window as any).alert = (msg: string) => toast(msg);

// Student pages
import StudentDashboard from './pages/StudentDashboard';
import QuizListing from './pages/QuizListing';
import QuizDetails from './pages/QuizDetails';
import QuizAttempt from './pages/QuizAttempt';
import QuizResult from './pages/QuizResult';
import Analytics from './pages/Analytics';
import Leaderboard from './pages/Leaderboard';
import Bookmarks from './pages/Bookmarks';
import Profile from './pages/Profile';
import StateDashboard from './pages/StateDashboard';
import DistrictDashboard from './pages/DistrictDashboard';
import StateCurrentAffairs from './pages/StateCurrentAffairs';
import SubscriptionPlans from './pages/SubscriptionPlans';
import ProfileSetupWizard from './pages/ProfileSetupWizard';
import WelcomeScreen from './pages/WelcomeScreen';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import CategoryManagement from './pages/CategoryManagement';
import QuizManagement from './pages/QuizManagement';
import QuestionManagement from './pages/QuestionManagement';
import AiQuestionGenerator from './pages/AiQuestionGenerator';
import UserManagement from './pages/UserManagement';

const App: React.FC = () => (
  <OfflineProvider>
    <>
      <Toaster
        toastOptions={{
          style: {
            borderRadius: '8px',
            background: '#333',
            color: '#fff',
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* Student Portal */}
        <Route element={<ProtectedRoute allowedRoles={["STUDENT", "ADMIN"]} />}>
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/quizzes" element={<QuizListing />} />
          <Route path="/quiz/:id" element={<QuizDetails />} />
          <Route path="/quiz-attempt/:id" element={<QuizAttempt />} />
          <Route path="/result/:id" element={<QuizResult />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/state-dashboard" element={<StateDashboard />} />
          <Route path="/district-dashboard" element={<DistrictDashboard />} />
          <Route path="/state-current-affairs" element={<StateCurrentAffairs />} />
          <Route path="/subscriptions" element={<SubscriptionPlans />} />
          <Route path="/onboarding" element={<ProfileSetupWizard />} />
          <Route path="/welcome" element={<WelcomeScreen />} />
        </Route>

        {/* Admin Portal */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/categories" element={<CategoryManagement />} />
          <Route path="/admin/quizzes" element={<QuizManagement />} />
          <Route path="/admin/questions" element={<QuestionManagement />} />
          <Route path="/admin/ai-generate" element={<AiQuestionGenerator />} />
          <Route path="/admin/users" element={<UserManagement />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  </OfflineProvider>
);

export default App;
