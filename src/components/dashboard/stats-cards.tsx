"use client";

import { Leaf, Flame, Target, Trophy, ArrowDownRight, ArrowUpRight } from "lucide-react";

interface StatsCardsProps {
  stats: {
    weeklyEmission: number;
    weeklyChange: number;
    monthlyEmission: number;
    streakDays: number;
    activeGoals: number;
    badgesEarned: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const isReduction = stats.weeklyChange <= 0;

  const cards = [
    {
      title: "Weekly Footprint",
      value: `${stats.weeklyEmission.toFixed(1)} kg`,
      suffix: "CO₂e",
      icon: Leaf,
      iconClass: "text-emerald-400 bg-emerald-500/10",
      change: stats.weeklyChange !== 0 ? {
        text: `${Math.abs(stats.weeklyChange).toFixed(1)}%`,
        isDown: isReduction,
        label: "vs last week",
      } : null,
    },
    {
      title: "Monthly Footprint",
      value: `${stats.monthlyEmission.toFixed(1)} kg`,
      suffix: "CO₂e",
      icon: Leaf,
      iconClass: "text-teal-400 bg-teal-500/10",
      change: {
        text: "~25.0 kg/day",
        isDown: true,
        label: "avg daily rate",
      },
    },
    {
      title: "Logging Streak",
      value: `${stats.streakDays} day${stats.streakDays === 1 ? "" : "s"}`,
      suffix: "current",
      icon: Flame,
      iconClass: "text-amber-500 bg-amber-500/10 animate-pulse",
      change: {
        text: "Keep it up!",
        isDown: false,
        label: "Log daily activities",
      },
    },
    {
      title: "Reduction Goals",
      value: `${stats.activeGoals}`,
      suffix: "active",
      icon: Target,
      iconClass: "text-blue-400 bg-blue-500/10",
      change: {
        text: "Track progress",
        isDown: false,
        label: "Stay carbon wise",
      },
    },
    {
      title: "Earned Achievements",
      value: `${stats.badgesEarned}`,
      suffix: "badges",
      icon: Trophy,
      iconClass: "text-yellow-500 bg-yellow-500/10",
      change: {
        text: "View badge grid",
        isDown: false,
        label: "Unlock platinum",
      },
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;

        return (
          <div
            key={i}
            className="glass rounded-2xl p-5 flex flex-col justify-between card-hover relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl ${card.iconClass}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold tracking-tight">
                  {card.value}
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">
                  {card.suffix}
                </span>
              </div>

              {card.change && (
                <div className="flex items-center gap-1 mt-2">
                  {card.change.text.includes("%") ? (
                    <span
                      className={`inline-flex items-center text-xs font-semibold ${
                        card.change.isDown ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {card.change.isDown ? (
                        <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                      )}
                      {card.change.text}
                    </span>
                  ) : (
                    <span className="text-xs text-[var(--muted-foreground)]">
                      {card.change.text}
                    </span>
                  )}
                  <span className="text-[10px] text-[var(--muted-foreground)] opacity-70">
                    {card.change.label}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
