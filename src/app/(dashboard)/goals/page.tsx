"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Target, Trophy, Calendar, Plus, Trash, CheckCircle2, Lock, PlusCircle, Check } from "lucide-react";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  targetEmission: number;
  currentEmission: number;
  category: "TRANSPORT" | "ENERGY" | "FOOD" | "WASTE" | "OTHER" | null;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "CANCELLED";
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";
  earned: boolean;
  earnedAt: string | null;
}

const TIER_COLORS = {
  BRONZE: "border-amber-700/60 bg-amber-500/5 text-amber-300",
  SILVER: "border-slate-400/60 bg-slate-400/5 text-slate-300",
  GOLD: "border-yellow-500/60 bg-yellow-500/5 text-yellow-300",
  PLATINUM: "border-sky-400/60 bg-sky-400/5 text-sky-300",
};

export default function GoalsPage() {
  const [activeTab, setActiveTab] = useState<"goals" | "badges">("goals");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetEmission, setTargetEmission] = useState<number | "">("");
  const [category, setCategory] = useState<string>("ALL");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [goalsRes, badgesRes] = await Promise.all([
        fetch("/api/goals"),
        fetch("/api/badges"),
      ]);

      if (!goalsRes.ok || !badgesRes.ok) throw new Error("Failed to load goals or badges");

      const goalsData = await goalsRes.json();
      const badgesData = await badgesRes.json();

      setGoals(goalsData);
      setBadges(badgesData);
    } catch (err) {
      console.error(err);
      setError("Unable to sync goals and achievements with database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetEmission || Number(targetEmission) <= 0) {
      alert("Please fill in a valid title and target emission");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          targetEmission: Number(targetEmission),
          category: category === "ALL" ? undefined : category,
          startDate,
          endDate,
        }),
      });

      if (!res.ok) throw new Error("Failed to create goal");

      const newGoal = await res.json();
      setGoals((prev) => [newGoal, ...prev]);
      
      // Reset form
      setTitle("");
      setDescription("");
      setTargetEmission("");
      setShowAddGoal(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save goal");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update goal");

      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, status: newStatus as any } : g))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update goal status");
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete goal");

      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete goal");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 bg-[var(--muted)] animate-pulse rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-40 glass rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-3xl p-8 max-w-xl mx-auto mt-12 border-red-500/20 text-center flex flex-col items-center gap-4 animate-scale-in">
        <AlertCircle className="w-12 h-12 text-red-400" />
        <h2 className="text-xl font-bold">Sync Error</h2>
        <p className="text-sm text-[var(--muted-foreground)]">{error}</p>
        <button
          onClick={fetchData}
          className="px-5 py-2.5 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] cursor-pointer"
        >
          Retry Sync
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Goals & Achievements
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Establish carbon targets and review your sustainability badges.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex p-1 rounded-xl bg-[var(--muted)]/80 w-fit self-start md:self-auto border border-[var(--border)]/30">
          <button
            onClick={() => setActiveTab("goals")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "goals"
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <Target className="w-4 h-4" />
            My Goals
          </button>
          <button
            onClick={() => setActiveTab("badges")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "badges"
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <Trophy className="w-4 h-4" />
            Achievements
          </button>
        </div>
      </div>

      {activeTab === "goals" ? (
        <div className="space-y-6">
          {/* New Goal Control */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowAddGoal(!showAddGoal)}
              className="px-4 py-2.5 rounded-xl gradient-primary text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              {showAddGoal ? "Cancel" : "Create New Goal"}
            </button>
          </div>

          {/* Goal creation Form */}
          {showAddGoal && (
            <div className="glass rounded-3xl p-6 max-w-xl mx-auto border-[var(--primary)]/20 animate-slide-up">
              <h3 className="text-sm font-bold tracking-tight mb-4 flex items-center gap-1.5">
                <PlusCircle className="w-4.5 h-4.5 text-[var(--primary)]" />
                Define Emission Reduction Goal
              </h3>
              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Goal Title</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., June Transit Reduction"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Description (optional)</label>
                  <input
                    type="text"
                    placeholder="E.g., Try to reduce car commutes by walking or taking the bus."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Target Emission (kg CO₂e)</label>
                    <input
                      type="number"
                      required
                      placeholder="E.g., 200"
                      value={targetEmission}
                      onChange={(e) => setTargetEmission(e.target.value === "" ? "" : Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                      min="1"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Category Limit</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="TRANSPORT">Transport only</option>
                      <option value="ENERGY">Energy only</option>
                      <option value="FOOD">Food only</option>
                      <option value="WASTE">Waste only</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Start Date</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">End Date</label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  Create Goal Target
                </button>
              </form>
            </div>
          )}

          {/* Goals Feed */}
          {goals.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center max-w-lg mx-auto">
              <Target className="w-12 h-12 text-[var(--muted-foreground)] opacity-60 mx-auto mb-4" />
              <h3 className="text-lg font-bold">No carbon reduction goals</h3>
              <p className="text-xs text-[var(--muted-foreground)] max-w-xs mx-auto mt-1 leading-normal">
                Establish targets to restrict energy, waste, or transport carbon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {goals.map((goal) => {
                const percent = Math.min((goal.currentEmission / goal.targetEmission) * 100, 100);
                const isOver = goal.currentEmission > goal.targetEmission;
                const formattedEnd = new Date(goal.endDate).toLocaleDateString("default", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });

                return (
                  <div
                    key={goal.id}
                    className={`glass rounded-3xl p-6 border flex flex-col justify-between card-hover min-h-48 ${
                      goal.status === "COMPLETED"
                        ? "border-emerald-500/20 bg-emerald-500/[0.01]"
                        : isOver
                        ? "border-red-500/20"
                        : "border-[var(--border)]/40"
                    }`}
                  >
                    <div>
                      {/* Top bar */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-extrabold text-base">{goal.title}</h4>
                          {goal.description && (
                            <p className="text-xs text-[var(--muted-foreground)] mt-1">{goal.description}</p>
                          )}
                        </div>

                        {/* Category tag */}
                        <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)] uppercase">
                          {goal.category || "General"}
                        </span>
                      </div>

                      {/* Middle progress */}
                      <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-[var(--muted-foreground)]">Emitted vs Target Limit</span>
                          <span className={isOver ? "text-red-400 font-bold" : "text-[var(--primary)] font-bold"}>
                            {goal.currentEmission.toFixed(1)} / {goal.targetEmission} kg
                          </span>
                        </div>

                        {/* Progress bar container */}
                        <div className="h-2 w-full rounded-full bg-[var(--muted)] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 rounded-full ${
                              isOver ? "bg-red-400" : "gradient-primary"
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom date and actions */}
                    <div className="flex items-center justify-between border-t border-[var(--border)]/30 pt-4 mt-4">
                      <div className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Deadline: {formattedEnd}</span>
                      </div>

                      <div className="flex gap-2">
                        {goal.status === "ACTIVE" && (
                          <button
                            onClick={() => handleUpdateStatus(goal.id, "COMPLETED")}
                            className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                            title="Complete Goal"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                          title="Delete Goal"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Achievements / Badges view */
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`border rounded-3xl p-6 flex flex-col items-center text-center justify-between min-h-[190px] relative transition-all ${
                  badge.earned
                    ? `${TIER_COLORS[badge.tier]} shadow-[0_0_15px_rgba(20,184,166,0.03)] border`
                    : "border-[var(--border)]/30 bg-[var(--muted)]/10 opacity-40"
                }`}
              >
                {/* Lock icon overlay for unearned */}
                {!badge.earned && (
                  <div className="absolute top-3 right-3 text-[var(--muted-foreground)]">
                    <Lock className="w-4 h-4 opacity-40" />
                  </div>
                )}

                {/* Big emoji icon */}
                <div className={`text-4xl my-3 ${badge.earned ? "scale-100 animate-float" : "scale-90"}`}>
                  {badge.icon}
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm">{badge.name}</h4>
                  <p className="text-[10px] text-[var(--muted-foreground)] leading-normal px-2">
                    {badge.description}
                  </p>
                </div>

                {/* Tier tag */}
                <span className="text-[8px] font-extrabold tracking-wider uppercase mt-4 px-2 py-0.5 rounded bg-black/30 border border-current/20">
                  {badge.tier}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
