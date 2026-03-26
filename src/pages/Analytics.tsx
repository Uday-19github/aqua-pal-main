import { AppLayout } from "@/components/AppLayout";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { cn } from "@/lib/utils";

const periods = [
  { label: "Daily", days: 1 },
  { label: "Weekly", days: 7 },
  { label: "Monthly", days: 30 },
];

const Analytics = () => {
  const [activePeriod, setActivePeriod] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const historyData = await api.getSensorHistory(periods[activePeriod].days);
        setData(historyData);
      } catch (error) {
        console.error("Failed to fetch sensor history:", error);
        // Fallback to local data will be handled by generating local data
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activePeriod]);

  const metrics = [
    { key: "temperature", label: "Temperature (°C)", color: "hsl(195, 80%, 40%)" },
    { key: "ph", label: "pH Level", color: "hsl(165, 60%, 45%)" },
    { key: "dissolvedOxygen", label: "Dissolved Oxygen (mg/L)", color: "hsl(152, 60%, 42%)" },
    { key: "turbidity", label: "Turbidity (NTU)", color: "hsl(38, 92%, 50%)" },
  ];

  return (
    <AppLayout title="Historical Analytics">
      <div className="space-y-6 max-w-7xl">
        {/* Period Filter */}
        <div className="flex gap-2">
          {periods.map((p, i) => (
            <button
              key={p.label}
              onClick={() => setActivePeriod(i)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                i === activePeriod
                  ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}

        {!loading && data.length > 0 && (
          <>
            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {metrics.map((metric) => (
                <div key={metric.key} className="glass-card rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-4">{metric.label}</h3>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
                      <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="hsl(210, 15%, 70%)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 70%)" />
                      <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(210, 20%, 90%)", fontSize: 12 }} />
                      <Line type="monotone" dataKey={metric.key} stroke={metric.color} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>

            {/* Combined */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">All Parameters</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="hsl(210, 15%, 70%)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 70%)" />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(210, 20%, 90%)", fontSize: 12 }} />
                  <Legend />
                  {metrics.map((m) => (
                    <Line key={m.key} type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={2} dot={false} name={m.label} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default Analytics;
