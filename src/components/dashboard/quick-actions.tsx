"use client";

import Link from "next/link";
import { PlusCircle, Calculator, Sparkles, Goal } from "lucide-react";

export default function QuickActions() {
  const actions = [
    {
      title: "Log Daily Activity",
      description: "Record emissions from commute, electricity, food, etc.",
      href: "/activities",
      icon: PlusCircle,
      class: "hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 text-[var(--primary)]",
    },
    {
      title: "Carbon Assessment",
      description: "Take the comprehensive footprint calculator quiz.",
      href: "/calculator",
      icon: Calculator,
      class: "hover:border-blue-500 hover:bg-blue-500/5 text-blue-400",
    },
    {
      title: "AI Sustainability Coach",
      description: "Generate customized carbon reduction tips.",
      href: "/recommendations",
      icon: Sparkles,
      class: "hover:border-purple-500 hover:bg-purple-500/5 text-purple-400 animate-pulse-glow",
    },
    {
      title: "Set Reduction Goal",
      description: "Define targets to lower your carbon footprint.",
      href: "/goals",
      icon: Goal,
      class: "hover:border-amber-500 hover:bg-amber-500/5 text-amber-400",
    },
  ];

  return (
    <div className="glass rounded-2xl p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-base font-bold tracking-tight">Quick Actions</h3>
        <p className="text-xs text-[var(--muted-foreground)]">
          Fast-track your sustainability journey
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {actions.map((act, i) => {
          const Icon = act.icon;

          return (
            <Link
              key={i}
              href={act.href}
              className={`p-5 rounded-2xl bg-[var(--muted)]/40 border border-[var(--border)]/40 flex flex-col gap-3 transition-all card-hover ${act.class}`}
            >
              <div className="p-3 rounded-xl bg-[var(--background)] w-fit">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[var(--foreground)]">
                  {act.title}
                </h4>
                <p className="text-xs text-[var(--muted-foreground)] mt-1 leading-normal">
                  {act.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
