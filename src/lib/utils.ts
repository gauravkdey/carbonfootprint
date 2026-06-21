import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEmission(kgCO2: number): string {
  if (kgCO2 >= 1000) {
    return `${(kgCO2 / 1000).toFixed(2)} t CO₂e`;
  }
  return `${kgCO2.toFixed(1)} kg CO₂e`;
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toFixed(1);
}

export function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    TRANSPORT: "#3b82f6",
    ENERGY: "#f59e0b",
    FOOD: "#10b981",
    WASTE: "#8b5cf6",
    OTHER: "#6b7280",
  };
  return colors[category] || colors.OTHER;
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    TRANSPORT: "🚗",
    ENERGY: "⚡",
    FOOD: "🍽️",
    WASTE: "🗑️",
    OTHER: "📦",
  };
  return icons[category] || icons.OTHER;
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    TRANSPORT: "Transportation",
    ENERGY: "Energy",
    FOOD: "Food & Diet",
    WASTE: "Waste",
    OTHER: "Other",
  };
  return labels[category] || "Other";
}

export function getBadgeTierColor(tier: string): string {
  const colors: Record<string, string> = {
    BRONZE: "#CD7F32",
    SILVER: "#C0C0C0",
    GOLD: "#FFD700",
    PLATINUM: "#E5E4E2",
  };
  return colors[tier] || colors.BRONZE;
}
