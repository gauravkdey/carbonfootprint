"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface EmissionChartProps {
  data: Array<{ date: string; emission: number }>;
}

export default function EmissionChart({ data }: EmissionChartProps) {
  if (data.length === 0) {
    return (
      <div className="glass rounded-2xl p-6 h-80 flex flex-col items-center justify-center text-center">
        <p className="text-sm text-[var(--muted-foreground)]">
          No emissions data for this period yet.
        </p>
        <p className="text-xs text-[var(--muted-foreground)] opacity-70 mt-1">
          Start logging activities to see your carbon trend line!
        </p>
      </div>
    );
  }

  // Format dates for display
  const formattedData = data.map((d) => {
    const dateObj = new Date(d.date);
    return {
      ...d,
      displayDate: dateObj.toLocaleDateString("default", {
        month: "short",
        day: "numeric",
      }),
    };
  });

  return (
    <div className="glass rounded-2xl p-6 h-[340px] flex flex-col justify-between">
      <div>
        <h3 className="text-base font-bold tracking-tight">Emission Trend</h3>
        <p className="text-xs text-[var(--muted-foreground)]">
          Daily CO₂e emissions in kg
        </p>
      </div>

      <div className="h-[250px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={formattedData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorEmission" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(152 76% 46%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(152 76% 46%)" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="hsl(160 15% 16% / 0.4)"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="displayDate"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(160 10% 55%)", fontSize: 10 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(160 10% 55%)", fontSize: 10 }}
              dx={-5}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(160 15% 8%)",
                borderColor: "hsl(160 15% 16%)",
                borderRadius: "12px",
                boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
              }}
              labelStyle={{ color: "hsl(160 10% 55%)", fontSize: "11px", fontWeight: "bold" }}
              itemStyle={{ color: "hsl(160 10% 95%)", fontSize: "13px" }}
              formatter={(value: any) => [`${Number(value).toFixed(1)} kg CO₂e`, "Emission"]}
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
  );
}
