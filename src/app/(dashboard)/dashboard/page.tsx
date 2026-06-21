"use client";

import { useEffect, useState } from "react";
import StatsCards from "@/components/dashboard/stats-cards";
import EmissionChart from "@/components/dashboard/emission-chart";
import RecentActivities from "@/components/dashboard/recent-activities";
import QuickActions from "@/components/dashboard/quick-actions";
import { Activity } from "@/types";
import { AlertTriangle, Sparkles, RefreshCw } from "lucide-react";
import Link from "next/link";

interface AnalyticsData {
  totalEmissions: number;
  categoryBreakdown: Record<string, number>;
  dailyTrend: Array<{ date: string; emission: number }>;
  monthlyComparison: Array<{ month: string; emission: number }>;
  streakDays: number;
  totalActivities: number;
  weeklyEmission: number;
  weeklyChange: number;
  monthlyEmission: number;
  activeGoals: number;
  badgesEarned: number;
}

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch analytics and recent activities in parallel
      const [analyticsRes, activitiesRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/activities?limit=10"),
      ]);

      if (!analyticsRes.ok || !activitiesRes.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const analyticsData = await analyticsRes.json();
      const activitiesData = await activitiesRes.json();

      setAnalytics(analyticsData);
      setActivities(activitiesData);
    } catch (err) {
      console.error(err);
      setError("Unable to sync dashboard with database. Check database connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteActivity = async (id: string) => {
    try {
      const res = await fetch(`/api/activities?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete activity");

      // Optimistic delete from UI state
      setActivities((prev) => prev.filter((a) => a.id !== id));
      
      // Refresh analytics in background to reflect deletion
      const analyticsRes = await fetch("/api/analytics");
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete activity");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-6 w-48 bg-[var(--muted)] animate-pulse rounded-lg" />
            <div className="h-4 w-64 bg-[var(--muted)] animate-pulse rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 glass rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[340px] glass rounded-2xl animate-pulse" />
          <div className="h-[340px] glass rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-3xl p-8 max-w-xl mx-auto mt-12 border-red-500/20 text-center flex flex-col items-center gap-4">
        <AlertTriangle className="w-12 h-12 text-red-400" />
        <h2 className="text-xl font-bold">Sync Error</h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          {error}
        </p>
        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Sync
        </button>
      </div>
    );
  }

  // Fallback default stats if db is empty or failed
  const defaultStats = analytics || {
    weeklyEmission: 0,
    weeklyChange: 0,
    monthlyEmission: 0,
    streakDays: 0,
    activeGoals: 0,
    badgesEarned: 0,
    dailyTrend: [],
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Welcome back!
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Here is your carbon footprint breakdown and carbon reduction journey.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[var(--muted)] transition-colors cursor-pointer border border-[var(--border)]/30 text-[var(--muted-foreground)] hover:text-[var(--foreground)] w-fit"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Sync Data
        </button>
      </div>

      {/* Quick Stats Grid */}
      <StatsCards stats={defaultStats} />

      {/* Charts & Table Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <EmissionChart data={defaultStats.dailyTrend || []} />
        </div>
        <div>
          <RecentActivities
            activities={activities}
            onDeleteActivity={handleDeleteActivity}
          />
        </div>
      </div>

      {/* Quick Actions Shortcuts */}
      <QuickActions />
    </div>
  );
}
