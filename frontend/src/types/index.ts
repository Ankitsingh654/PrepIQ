export interface User {
  id?: number;
  username: string;
  email: string;
  fullName: string;
  role: 'STUDENT' | 'ADMIN';
  dailyStreak: number;
  stateId?: number;
  stateName?: string;
  districtId?: number;
  districtName?: string;
  targetExam?: string;
  onboardingCompleted?: boolean;
  dailyTargetQuestions?: number;
  streakFreezeCount?: number;
  createdAt?: string;
  emailVerified?: boolean;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  username: string;
  email: string;
  fullName: string;
  role: 'STUDENT' | 'ADMIN';
  dailyStreak: number;
  stateId?: number;
  stateName?: string;
  districtId?: number;
  districtName?: string;
  targetExam?: string;
  onboardingCompleted?: boolean;
  dailyTargetQuestions?: number;
  streakFreezeCount?: number;
  emailVerified?: boolean;
}

export interface State {
  id: number;
  name: string;
  code: string;
}

export interface District {
  id: number;
  name: string;
  state?: State;
}

export interface CurrentAffairs {
  id: number;
  title: string;
  content: string;
  isStateSpecific: boolean;
  state?: State;
  publishedDate: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  slug: string;
  isStateSpecific?: boolean;
  stateId?: number;
  stateName?: string;
}

export interface Quiz {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  durationMinutes: number;
  positiveMarks: number;
  negativeMarks: number;
  questionCount: number;
  isStateSpecific?: boolean;
  stateId?: number;
  stateName?: string;
  questions?: Question[];
}

export interface Question {
  id: number;
  quizId?: number;
  categoryId: number;
  categoryName: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  status?: 'DRAFT' | 'UNDER_REVIEW' | 'PUBLISHED';
}

export interface ResultSubmission {
  quizId: number;
  answers: Record<number, string>; // questionId -> selectedOption
  timeTakenSeconds: number;
}

export interface ResultResponse {
  id: number;
  quizId: number;
  quizTitle: string;
  categoryName: string;
  score: number;
  accuracy: number;
  correctAnswers: number;
  wrongAnswers: number;
  timeTakenSeconds: number;
  submissionDate: string;
  totalQuestions: number;
  positiveMarks: number;
  negativeMarks: number;
  questionEvaluations?: Record<number, boolean>;
}

export interface LeaderboardEntry {
  rankPosition: number;
  username: string;
  fullName: string;
  score: number;
  accuracy?: number;
  rankingType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';
  mockTestsCount?: number;
}

export interface UserAnalytics {
  accuracyPercentage: number;
  totalQuizzesAttempted: number;
  totalQuestionsAttempted: number;
  dailyStreak: number;
  strongTopics: string[];
  weakTopics: string[];
  weeklyProgress: Record<string, number>;
  monthlyProgress: Record<string, number>;
  categoryWiseQuizzes: Record<string, number>;
  nationalRank?: number;
  stateRank?: number;
  districtRank?: number;
  stateName?: string;
  districtName?: string;
  examReadiness?: Record<string, number>;
  categoryAccuracies?: Record<string, number>;
  achievements?: Achievement[];
  questionsAttemptedToday?: number;
  dailyTargetQuestions?: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockCriteria: string;
  progress: string;
}

export interface CompetitionStats {
  districtRank: number;
  stateRank: number;
  districtPointsToNext: number;
  statePointsToNext: number;
  nearbyCompetitors: LeaderboardEntry[];
}

export interface DashboardStats {
  totalUsers: number;
  totalQuizzes: number;
  totalQuestions: number;
  totalResults: number;
  recentSubmissions: ResultResponse[];
  recentUsers: User[];
  draftQuestions?: number;
  reviewQuestions?: number;
  publishedQuestions?: number;
}
