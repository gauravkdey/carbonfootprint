"use client";

import { useEffect, useState } from "react";
import { Activity } from "@/types";
import { EMISSION_FACTORS, getFactorsByCategory, calculateEmission } from "@/lib/emission-factors";
import { Calendar, Trash2, PlusCircle, Filter, Sparkles, RefreshCw, AlertCircle } from "lucide-react";

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [category, setCategory] = useState<"TRANSPORT" | "ENERGY" | "FOOD" | "WASTE" | "OTHER">("TRANSPORT");
  const [subCategory, setSubCategory] = useState("car_petrol");
  const [value, setValue] = useState<number | "">("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filter states
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const res = await fetch("/api/activities");
      if (!res.ok) throw new Error("Failed to load activities");
      
      const data = await res.json();
      setActivities(data);
    } catch (err) {
      console.error(err);
      setError("Unable to sync activities with local database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const handleCategoryChange = (cat: typeof category) => {
    setCategory(cat);
    const subCats = getFactorsByCategory(cat);
    if (subCats.length > 0) {
      setSubCategory(subCats[0].subCategory);
    }
  };

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value || isNaN(Number(value)) || Number(value) <= 0) {
      alert("Please enter a valid positive quantity");
      return;
    }

    setSubmitting(true);
    try {
      const selectedFactor = EMISSION_FACTORS.find(f => f.subCategory === subCategory);
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subCategory,
          value: Number(value),
          unit: selectedFactor?.unit || "km",
          date,
          notes: notes.trim() || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to save activity");

      const savedActivity = await res.json();
      setActivities((prev) => [savedActivity, ...prev]);
      
      // Reset inputs
      setValue("");
      setNotes("");
    } catch (err) {
      console.error(err);
      alert("Failed to save activity entry");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteActivity = async (id: string) => {
    try {
      const res = await fetch(`/api/activities?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete activity");

      setActivities((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete activity entry");
    }
  };

  const currentUnit = EMISSION_FACTORS.find(f => f.subCategory === subCategory)?.unit || "";

  // Filter activities
  const filteredActivities = activities.filter((act) => {
    if (filterCategory !== "ALL" && act.category !== filterCategory) return false;
    return true;
  });

  const totalFilteredEmission = filteredActivities.reduce((sum, act) => sum + act.emission, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Activity Log
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Record, audit, and analyze individual carbon-emitting daily activities.
          </p>
        </div>
        <button
          onClick={fetchActivities}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[var(--muted)] transition-colors cursor-pointer border border-[var(--border)]/30 text-[var(--muted-foreground)]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Log
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Logging Form Card */}
        <div className="lg:col-span-5">
          <div className="glass rounded-3xl p-6 space-y-5">
            <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
              <PlusCircle className="w-4.5 h-4.5 text-[var(--primary)]" />
              Log Daily Activity
            </h3>

            <form onSubmit={handleLogActivity} className="space-y-4">
              {/* Category selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as typeof category)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
                >
                  <option value="TRANSPORT" className="bg-[var(--card)]">Transportation</option>
                  <option value="ENERGY" className="bg-[var(--card)]">Home Utilities</option>
                  <option value="FOOD" className="bg-[var(--card)]">Diet & Dining</option>
                  <option value="WASTE" className="bg-[var(--card)]">Waste disposal</option>
                </select>
              </div>

              {/* Sub-category selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Activity Type
                </label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
                >
                  {getFactorsByCategory(category).map((f) => (
                    <option key={f.id} value={f.subCategory} className="bg-[var(--card)]">
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity Value */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--muted-foreground)] flex justify-between">
                  <span>Quantity</span>
                  <span className="text-[var(--primary)] font-bold">{currentUnit}</span>
                </label>
                <input
                  type="number"
                  required
                  placeholder={`Amount in ${currentUnit}`}
                  value={value}
                  onChange={(e) => setValue(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                  min="0.01"
                  step="any"
                />
              </div>

              {/* Date */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  placeholder="E.g., Commute to office, weekly grocery trip"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                {submitting ? "Logging Activity..." : "Log Activity Entry"}
              </button>
            </form>
          </div>
        </div>

        {/* List Feed Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass rounded-3xl p-6 min-h-[500px] flex flex-col justify-between">
            <div>
              {/* Filter controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--border)]/40 pb-4 mb-4 gap-3">
                <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <Filter className="w-4 h-4 text-teal-400" />
                  Logged Ledger ({filteredActivities.length})
                </h3>
                
                <div className="flex gap-2">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--muted)] text-xs font-semibold focus:outline-none border border-[var(--border)]/30 cursor-pointer"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="TRANSPORT">Transport</option>
                    <option value="ENERGY">Energy</option>
                    <option value="FOOD">Food</option>
                    <option value="WASTE">Waste</option>
                  </select>
                </div>
              </div>

              {/* Items feed */}
              {loading ? (
                <div className="space-y-3 py-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-16 bg-[var(--muted)]/50 animate-pulse rounded-xl" />
                  ))}
                </div>
              ) : filteredActivities.length === 0 ? (
                <div className="text-center py-16 text-[var(--muted-foreground)]">
                  <p className="text-sm font-medium">No activity records found</p>
                  <p className="text-xs opacity-70 mt-1">
                    Try changing your category filters or log a new entry.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {filteredActivities.map((act) => {
                    const dateStr = new Date(act.date).toLocaleDateString("default", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });

                    return (
                      <div
                        key={act.id}
                        className="flex items-center justify-between p-4 rounded-2xl bg-[var(--muted)]/30 hover:bg-[var(--muted)]/50 transition-colors border border-[var(--border)]/20 group"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold">
                              {act.subCategory.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--muted)] font-semibold text-[var(--muted-foreground)] uppercase">
                              {act.category}
                            </span>
                          </div>
                          {act.notes && (
                            <p className="text-xs text-[var(--muted-foreground)] mt-1">{act.notes}</p>
                          )}
                          <div className="flex items-center gap-2 text-[10px] text-[var(--muted-foreground)] mt-1.5">
                            <Calendar className="w-3 h-3" />
                            <span>{dateStr}</span>
                            <span>•</span>
                            <span>{act.value} {act.unit}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-sm font-extrabold text-[var(--foreground)]">
                            {act.emission.toFixed(1)} kg
                          </span>
                          <button
                            onClick={() => handleDeleteActivity(act.id)}
                            className="p-2 rounded-xl text-[var(--muted-foreground)] hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sum stats summary */}
            {filteredActivities.length > 0 && (
              <div className="pt-4 border-t border-[var(--border)]/40 flex justify-between items-center text-sm mt-4">
                <span className="font-semibold text-[var(--muted-foreground)]">Filtered Emissions Sum</span>
                <span className="font-extrabold text-[var(--primary)] text-lg">
                  {totalFilteredEmission.toFixed(1)} kg CO₂e
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
