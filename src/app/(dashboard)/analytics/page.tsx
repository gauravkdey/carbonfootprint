"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";
import { AlertCircle, BarChart3, PieChart, TrendingUp, Sparkles, RefreshCw } from "lucide-react";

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

const COLORS = {
  TRANSPORT: "#60a5fa", // blue
  ENERGY: "#fbbf24", // amber
  FOOD: "#34d399", // emerald
  WASTE: "#c084fc", // purple
  OTHER: "#2dd4bf", // teal
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/analytics?period=${period}`);
      if (!res.ok) throw new Error("Failed to load analytics");

      const analyticsData = await res.json();
      setData(analyticsData);
    } catch (err) {
      console.error(err);
      setError("Unable to sync analytics with database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-6 w-32 bg-[var(--muted)] animate-pulse rounded-lg" />
          <div className="h-10 w-24 bg-[var(--muted)] animate-pulse rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-[300px] glass rounded-2xl animate-pulse" />
          <div className="h-[300px] glass rounded-2xl animate-pulse" />
        </div>
        <div className="h-[340px] glass rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass rounded-3xl p-8 max-w-xl mx-auto mt-12 border-red-500/20 text-center flex flex-col items-center gap-4 animate-scale-in">
        <AlertCircle className="w-12 h-12 text-red-400" />
        <h2 className="text-xl font-bold">Sync Error</h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          {error || "Could not retrieve analytics."}
        </p>
        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Sync
        </button>
      </div>
    );
  }

  // Format category breakdown for Pie Chart
  const pieData = Object.entries(data.categoryBreakdown).map(([name, value]) => ({
    name,
    value,
  }));

  // Format daily trend data for Area Chart
  const areaData = data.dailyTrend.map((d) => {
    const dateObj = new Date(d.date);
    return {
      ...d,
      displayDate: dateObj.toLocaleDateString("default", {
        month: "short",
        day: "numeric",
      }),
    };
  });

  const hasData = data.totalActivities > 0;

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Detailed Analytics
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Review detailed graphs, category splits, and monthly carbon comparisons.
          </p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-4 py-2 rounded-xl bg-[var(--muted)]/80 text-sm font-semibold border border-[var(--border)]/30 focus:outline-none cursor-pointer"
        >
          <option value="week">Past Week</option>
          <option value="month">Current Month</option>
          <option value="year">Current Year</option>
        </select>
      </div>

      {!hasData ? (
        <div className="glass rounded-3xl p-12 text-center max-w-xl mx-auto mt-12 flex flex-col items-center gap-4">
          <BarChart3 className="w-12 h-12 text-[var(--muted-foreground)] opacity-60" />
          <h3 className="text-lg font-bold">No activity history</h3>
          <p className="text-sm text-[var(--muted-foreground)] max-w-sm">
            To view analytics and carbon trends, please log your activities first.
          </p>
          <a
            href="/activities"
            className="px-5 py-2.5 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity"
          >
            Log First Activity
          </a>
        </div>
      ) : (
        <>
          {/* Main Visual charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Breakdown Donut */}
            <div className="glass rounded-3xl p-6 flex flex-col justify-between h-[340px]">
              <div>
                <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  Category Breakdown
                </h3>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Total CO₂e emissions by classification
                </p>
              </div>

              <div className="h-[200px] w-full mt-4 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[entry.name as keyof typeof COLORS] || "#2dd4bf"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "hsl(160 15% 8%)",
                        borderColor: "hsl(160 15% 16%)",
                        borderRadius: "10px",
                      }}
                      itemStyle={{ color: "#fff", fontSize: "12px" }}
                      formatter={(val: any) => [`${Number(val).toFixed(1)} kg`, "CO₂e"]}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => (
                        <span className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">
                          {value}
                        </span>
                      )}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Comparison Bar */}
            <div className="glass rounded-3xl p-6 flex flex-col justify-between h-[340px]">
              <div>
                <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-teal-400" />
                  Monthly Footprint Comparison
                </h3>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Emissions in kg CO₂e for the last 6 months
                </p>
              </div>

              <div className="h-[220px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="hsl(160 15% 16% / 0.4)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "hsl(160 10% 55%)", fontSize: 10 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "hsl(160 10% 55%)", fontSize: 10 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(160 15% 8%)",
                        borderColor: "hsl(160 15% 16%)",
                        borderRadius: "10px",
                      }}
                      itemStyle={{ color: "#fff", fontSize: "12px" }}
                      formatter={(val: any) => [`${Number(val).toFixed(1)} kg`, "Emissions"]}
                    />
                    <Bar dataKey="emission" fill="hsl(168 60% 40%)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Daily Trend Line */}
          <div className="glass rounded-3xl p-6 h-[340px] flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[var(--primary)]" />
                Daily Emission Ledger
              </h3>
              <p className="text-xs text-[var(--muted-foreground)]">
                Footprint log trend over the selected period
              </p>
            </div>

            <div className="h-[250px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEmission" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152 76% 46%)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(152 76% 46%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="hsl(160 15% 16% / 0.4)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="displayDate"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(160 10% 55%)", fontSize: 10 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(160 10% 55%)", fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(160 15% 8%)",
                      borderColor: "hsl(160 15% 16%)",
                      borderRadius: "10px",
                    }}
                    itemStyle={{ color: "#fff", fontSize: "12px" }}
                    formatter={(val: any) => [`${Number(val).toFixed(1)} kg`, "Emissions"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="emission"
                    stroke="hsl(152 76% 46%)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorEmission)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Carbon Coach Insights Block */}
          <div className="glass rounded-3xl p-6 relative overflow-hidden border border-[var(--primary)]/10">
            <div className="absolute inset-0 bg-[var(--primary)]/[0.02]" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex gap-4">
                <div className="p-3 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] h-fit">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[var(--foreground)]">
                    Want personalized advice to reduce these numbers?
                  </h4>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1 max-w-xl leading-relaxed">
                    Our AI Sustainability Coach scans your emissions trends and compiles customized
                    reduction steps to help you cut carbon where it matters most.
                  </p>
                </div>
              </div>
              <a
                href="/recommendations"
                className="px-5 py-3 rounded-xl gradient-primary text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 w-full md:w-auto flex-shrink-0 cursor-pointer shadow-md"
              >
                Open AI Sustainability Tips
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
