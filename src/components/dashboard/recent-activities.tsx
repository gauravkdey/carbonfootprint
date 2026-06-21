"use client";

import { Activity } from "@/types";
import { Bus, Home, Utensils, Trash2, Calendar, Smile, AlertCircle } from "lucide-react";
import Link from "next/link";

interface RecentActivitiesProps {
  activities: Activity[];
  onDeleteActivity?: (id: string) => Promise<void>;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "TRANSPORT":
      return { icon: Bus, class: "text-blue-400 bg-blue-500/10" };
    case "ENERGY":
      return { icon: Home, class: "text-amber-400 bg-amber-500/10" };
    case "FOOD":
      return { icon: Utensils, class: "text-emerald-400 bg-emerald-500/10" };
    case "WASTE":
      return { icon: Trash2, class: "text-purple-400 bg-purple-500/10" };
    default:
      return { icon: Smile, class: "text-teal-400 bg-teal-500/10" };
  }
};

export default function RecentActivities({
  activities,
  onDeleteActivity,
}: RecentActivitiesProps) {
  if (activities.length === 0) {
    return (
      <div className="glass rounded-2xl p-6 flex flex-col items-center justify-center text-center h-[280px]">
        <AlertCircle className="w-8 h-8 text-[var(--muted-foreground)] opacity-60 mb-3" />
        <p className="text-sm font-semibold">No recent activities logged</p>
        <p className="text-xs text-[var(--muted-foreground)] max-w-[200px] mt-1 leading-normal">
          Start building your footprint ledger by logging activities.
        </p>
        <Link
          href="/activities"
          className="mt-4 px-4 py-2 rounded-xl gradient-primary text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity"
        >
          Log Activity
        </Link>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 flex flex-col justify-between h-[340px]">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold tracking-tight">Recent Log Entries</h3>
          <p className="text-xs text-[var(--muted-foreground)]">
            Your latest logged activities
          </p>
        </div>
        <Link
          href="/activities"
          className="text-xs font-semibold text-[var(--primary)] hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1 mt-4 scrollbar-thin">
        {activities.map((activity) => {
          const config = getCategoryIcon(activity.category);
          const Icon = config.icon;
          const dateStr = new Date(activity.date).toLocaleDateString("default", {
            month: "short",
            day: "numeric",
          });

          return (
            <div
              key={activity.id}
              className="flex items-center justify-between p-3 rounded-xl bg-[var(--muted)]/50 hover:bg-[var(--muted)] transition-colors border border-[var(--border)]/30 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2.5 rounded-xl flex-shrink-0 ${config.class}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">
                    {activity.subCategory.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}
                  </p>
                  <p className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    <span>{dateStr}</span>
                    <span>•</span>
                    <span>{activity.value} {activity.unit}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-extrabold text-[var(--foreground)] tabular-nums">
                  {activity.emission.toFixed(1)} kg
                </span>
                {onDeleteActivity && (
                  <button
                    onClick={() => onDeleteActivity(activity.id)}
                    className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
