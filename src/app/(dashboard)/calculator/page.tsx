"use client";

import { useState } from "react";
import { EMISSION_FACTORS, getFactorsByCategory, calculateEmission } from "@/lib/emission-factors";
import { Leaf, Bus, Home, Utensils, Trash2, Plus, Trash, AlertCircle, CheckCircle, PieChart } from "lucide-react";
import { ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Tooltip, Legend } from "recharts";

interface CalculatorEntry {
  category: "TRANSPORT" | "ENERGY" | "FOOD" | "WASTE" | "OTHER";
  subCategory: string;
  value: number;
  unit: string;
  emission: number;
}

const COLORS = {
  TRANSPORT: "#60a5fa", // blue
  ENERGY: "#fbbf24", // amber
  FOOD: "#34d399", // emerald
  WASTE: "#c084fc", // purple
  OTHER: "#2dd4bf", // teal
};

export default function CalculatorPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"TRANSPORT" | "ENERGY" | "FOOD" | "WASTE" | "OTHER">("TRANSPORT");
  const [subCategory, setSubCategory] = useState("car_petrol");
  const [value, setValue] = useState<number | "">("");
  const [entries, setEntries] = useState<CalculatorEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const factors = getFactorsByCategory(category);

  // Auto select subcategory when category changes
  const handleCategoryChange = (cat: typeof category) => {
    setCategory(cat);
    const subCats = getFactorsByCategory(cat);
    if (subCats.length > 0) {
      setSubCategory(subCats[0].subCategory);
    }
  };

  const handleAddEntry = () => {
    if (!value || isNaN(Number(value)) || Number(value) <= 0) {
      alert("Please enter a valid positive value");
      return;
    }

    try {
      const result = calculateEmission(category, subCategory, Number(value));
      const newEntry: CalculatorEntry = {
        category,
        subCategory,
        value: Number(value),
        unit: result.unit,
        emission: result.emission,
      };

      setEntries((prev) => [...prev, newEntry]);
      setValue("");
    } catch (err) {
      console.error(err);
      alert("Failed to calculate emission factor");
    }
  };

  const handleRemoveEntry = (index: number) => {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  };

  const totalEmission = entries.reduce((sum, entry) => sum + entry.emission, 0);

  // Group entries for the chart
  const chartData = Object.entries(
    entries.reduce((acc, entry) => {
      acc[entry.category] = (acc[entry.category] || 0) + entry.emission;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const handleSaveCalculation = async () => {
    if (!title.trim()) {
      alert("Please enter a title for this assessment (e.g. June Footprint)");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/calculator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          entries: entries.map((e) => ({
            category: e.category,
            subCategory: e.subCategory,
            value: e.value,
            unit: e.unit,
          })),
        }),
      });

      if (!res.ok) throw new Error("Failed to save calculation");

      setSuccess(true);
      setEntries([]);
      setTitle("");
    } catch (err) {
      console.error(err);
      setError("Failed to save carbon footprint calculation. Check your database connection.");
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    return (
      <div className="glass rounded-3xl p-8 max-w-xl mx-auto mt-12 border-emerald-500/20 text-center flex flex-col items-center gap-6 animate-scale-in">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-3xl">
          🎉
        </div>
        <h2 className="text-2xl font-bold">Calculation Saved Successfully!</h2>
        <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
          Your carbon footprint assessment has been stored in your environmental ledger.
          Go to the Dashboard to see your updated carbon analytics.
        </p>
        <div className="flex gap-4">
          <button
            onClick={() => setSuccess(false)}
            className="px-5 py-2.5 rounded-xl bg-[var(--muted)] text-sm font-semibold hover:bg-[var(--muted)]/80 transition-all cursor-pointer"
          >
            Calculate Again
          </button>
          <a
            href="/dashboard"
            className="px-5 py-2.5 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-all flex items-center gap-1.5"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Carbon Assessment
        </h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          Estimate your carbon footprint footprint by adding monthly usage metrics.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Entry Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass rounded-3xl p-6 space-y-5">
            <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[var(--primary)]" />
              Add Footprint Item
            </h3>

            {/* Category Selector Grid */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: "TRANSPORT", label: "Transport", icon: Bus },
                { name: "ENERGY", label: "Energy", icon: Home },
                { name: "FOOD", label: "Food", icon: Utensils },
                { name: "WASTE", label: "Waste", icon: Trash2 },
              ].map((cat) => {
                const Icon = cat.icon;
                const active = category === cat.name;

                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => handleCategoryChange(cat.name as typeof category)}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--foreground)]"
                        : "border-[var(--border)]/40 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SubCategory Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--muted-foreground)]">
                Usage Type
              </label>
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors cursor-pointer"
              >
                {factors.map((f) => (
                  <option key={f.id} value={f.subCategory} className="bg-[var(--card)]">
                    {f.label} (~{f.factor} kg/unit)
                  </option>
                ))}
              </select>
            </div>

            {/* Value input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--muted-foreground)] flex justify-between">
                <span>Value</span>
                <span className="text-[var(--primary)]">
                  {factors.find((f) => f.subCategory === subCategory)?.unit || ""}
                </span>
              </label>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder={`Enter amount in ${factors.find((f) => f.subCategory === subCategory)?.unit || ""}`}
                className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                min="0.1"
                step="any"
              />
            </div>

            <button
              onClick={handleAddEntry}
              className="w-full py-3 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              Add to Assessment
            </button>
          </div>
        </div>

        {/* Ledger and Breakdown Chart */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass rounded-3xl p-6 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border)]/40 pb-4 mb-4">
                <h3 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-teal-400" />
                  Assessment Ledger
                </h3>
                <span className="text-sm font-extrabold text-[var(--primary)]">
                  {totalEmission.toFixed(1)} kg CO₂e
                </span>
              </div>

              {entries.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-12 text-[var(--muted-foreground)] gap-2">
                  <AlertCircle className="w-8 h-8 opacity-65" />
                  <p className="text-sm font-medium">Your assessment is empty</p>
                  <p className="text-xs max-w-[280px]">
                    Use the form on the left to add utilities, commutes, or food items.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {entries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-[var(--muted)]/40 border border-[var(--border)]/20"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: COLORS[entry.category] }}
                        />
                        <div>
                          <p className="text-xs font-bold">
                            {entry.subCategory.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}
                          </p>
                          <p className="text-[10px] text-[var(--muted-foreground)]">
                            {entry.value} {entry.unit}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-extrabold">{entry.emission.toFixed(1)} kg</span>
                        <button
                          onClick={() => handleRemoveEntry(idx)}
                          className="text-[var(--muted-foreground)] hover:text-red-400 p-1 transition-colors cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {entries.length > 0 && (
              <div className="mt-6 pt-6 border-t border-[var(--border)]/40 space-y-5">
                {/* Donut breakdown chart */}
                <div className="h-40 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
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
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>

                {/* Title & Save Trigger */}
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="E.g., Monthly Assessment - June 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[var(--background)] border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
                  />
                  <button
                    onClick={handleSaveCalculation}
                    disabled={saving}
                    className="w-full py-3 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    {saving ? "Saving Assessment..." : "Save Footprint Assessment"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
