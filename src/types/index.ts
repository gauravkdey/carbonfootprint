export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  category: string;
  subCategory: string;
  value: number;
  unit: string;
  emission: number;
  date: string;
  notes?: string | null;
  createdAt: string;
}

export interface CalculationResult {
  id: string;
  title: string;
  totalEmission: number;
  breakdown: Record<string, number>;
  inputs: Record<string, unknown>;
  createdAt: string;
}

export interface GoalEntry {
  id: string;
  title: string;
  description?: string | null;
  targetEmission: number;
  currentEmission: number;
  category?: string | null;
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
}

export interface BadgeEntry {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: string;
  criteria: Record<string, unknown>;
  earnedAt?: string;
}

export interface RecommendationEntry {
  id: string;
  content: string;
  category: string;
  impact: string;
  status: string;
  createdAt: string;
}

export interface AnalyticsData {
  totalEmissions: number;
  categoryBreakdown: Record<string, number>;
  dailyTrend: Array<{
    date: string;
    emission: number;
  }>;
  monthlyComparison: Array<{
    month: string;
    emission: number;
  }>;
  streakDays: number;
  totalActivities: number;
}

export interface DashboardStats {
  weeklyEmission: number;
  monthlyEmission: number;
  yearlyEmission: number;
  streakDays: number;
  activeGoals: number;
  badgesEarned: number;
  weeklyChange: number;
  monthlyChange: number;
}

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: string;
}

export type Activity = ActivityEntry;
