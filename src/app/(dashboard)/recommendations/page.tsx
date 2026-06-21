"use client";

import { useEffect, useState } from "react";
import { Sparkles, Check, Trash2, AlertCircle, RefreshCcw, Leaf, Zap, HelpCircle } from "lucide-react";

interface Recommendation {
  id: string;
  content: string;
  category: "TRANSPORT" | "ENERGY" | "FOOD" | "WASTE" | "OTHER";
  impact: "LOW" | "MEDIUM" | "HIGH";
  status: "NEW" | "VIEWED" | "APPLIED" | "DISMISSED";
  createdAt: string;
}

const IMPACT_STYLES = {
  HIGH: "border-red-500/20 bg-red-500/5 text-red-400",
  MEDIUM: "border-amber-500/20 bg-amber-500/5 text-amber-400",
  LOW: "border-emerald-500/20 bg-emerald-500/5 text-emerald-400",
};

const CATEGORY_ICONS = {
  TRANSPORT: "🚗",
  ENERGY: "⚡",
  FOOD: "🍎",
  WASTE: "♻️",
  OTHER: "🌱",
};

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const res = await fetch("/api/ai/recommendations");
      if (!res.ok) throw new Error("Failed to load recommendations");
      
      const data = await res.json();
      // Filter out dismissed recommendations
      setRecommendations(data.filter((r: Recommendation) => r.status !== "DISMISSED"));
    } catch (err) {
      console.error(err);
      setError("Unable to sync AI recommendations with local database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleGenerateRecommendations = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/recommendations", {
        method: "POST",
      });

      if (!res.ok) throw new Error("Failed to generate recommendations");

      const newRecs = await res.json();
      setRecommendations(newRecs);
    } catch (err) {
      console.error(err);
      setError("AI generation failed. Please configure GEMINI_API_KEY.");
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: "APPLIED" | "DISMISSED") => {
    try {
      const res = await fetch(`/api/ai/recommendations?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update recommendation");

      if (newStatus === "DISMISSED") {
        setRecommendations((prev) => prev.filter((r) => r.id !== id));
      } else {
        setRecommendations((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
        );
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    }
  };

  // Filter recommendations
  const filteredRecs = recommendations.filter((r) => {
    if (filterCategory !== "ALL" && r.category !== filterCategory) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            AI Sustainability Tips
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Custom carbon abatement insights compiled by Gemini AI from your activities.
          </p>
        </div>

        <button
          onClick={handleGenerateRecommendations}
          disabled={generating || loading}
          className="px-4 py-2.5 rounded-xl gradient-primary text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
        >
          <Sparkles className={`w-4 h-4 ${generating ? "animate-spin" : ""}`} />
          {generating ? "AI Coaching..." : "Generate Custom Tips"}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs">{error}</span>
        </div>
      )}

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {["ALL", "TRANSPORT", "ENERGY", "FOOD", "WASTE"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex-shrink-0 ${
              filterCategory === cat
                ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--foreground)]"
                : "border-[var(--border)]/40 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
            }`}
          >
            {cat === "ALL" ? "All Categories" : cat.charAt(0) + cat.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {generating && (
        <div className="glass rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 border border-[var(--primary)]/20 shadow-lg">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-[var(--primary)] animate-spin" />
            <Sparkles className="w-6 h-6 text-[var(--primary)] absolute top-5 left-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-extrabold text-base">Gemini Coach is Analyzing...</h4>
            <p className="text-xs text-[var(--muted-foreground)] max-w-sm mt-1 leading-normal">
              Evaluating your monthly utilities, commutes, diet and waste logs to formulate targeted
              carbon reduction advice.
            </p>
          </div>
        </div>
      )}

      {!generating && (
        <>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-44 bg-[var(--muted)]/50 animate-pulse rounded-3xl" />
              ))}
            </div>
          ) : filteredRecs.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center max-w-lg mx-auto">
              <Sparkles className="w-12 h-12 text-[var(--muted-foreground)] opacity-60 mx-auto mb-4" />
              <h3 className="text-lg font-bold">No suggestions yet</h3>
              <p className="text-xs text-[var(--muted-foreground)] max-w-xs mx-auto mt-1 leading-normal">
                Click "Generate Custom Tips" above to invoke the Gemini AI coach.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredRecs.map((rec) => {
                const isApplied = rec.status === "APPLIED";

                return (
                  <div
                    key={rec.id}
                    className={`glass rounded-3xl p-6 border flex flex-col justify-between card-hover min-h-48 transition-all duration-300 relative ${
                      isApplied ? "border-emerald-500/20 bg-emerald-500/[0.01] opacity-75" : "border-[var(--border)]/40"
                    }`}
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{CATEGORY_ICONS[rec.category] || "🌱"}</span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted-foreground)]">
                            {rec.category}
                          </span>
                        </div>

                        <span
                          className={`text-[8px] font-extrabold px-2 py-0.5 rounded border uppercase ${
                            IMPACT_STYLES[rec.impact]
                          }`}
                        >
                          {rec.impact} IMPACT
                        </span>
                      </div>

                      {/* Explanation */}
                      <p className="text-xs font-semibold leading-relaxed mt-4 text-[var(--foreground)]">
                        {rec.content}
                      </p>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-2 border-t border-[var(--border)]/30 pt-4 mt-6">
                      {isApplied ? (
                        <div className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                          <Check className="w-4 h-4" />
                          <span>Goal Applied</span>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(rec.id, "DISMISSED")}
                            className="px-3.5 py-2 rounded-xl hover:bg-red-500/10 text-red-400 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Dismiss
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(rec.id, "APPLIED")}
                            className="px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Apply Tip
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
