import { AppLayout } from "@/components/AppLayout";
import { SensorCard } from "@/components/SensorCard";
import { useSensorData } from "@/hooks/useSensorData";
import { Thermometer, Droplets, Wind, Eye, AlertTriangle, Clock } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { cn } from "@/lib/utils";

const Dashboard = () => {
  const { currentReading, history, alerts } = useSensorData(3000);

  const chartData = history.slice(-20).map((r, i) => ({
    name: i.toString(),
    temp: +r.temperature.toFixed(1),
    ph: +r.ph.toFixed(2),
    do: +r.dissolvedOxygen.toFixed(1),
    turb: +r.turbidity.toFixed(1),
  }));

  return (
    <AppLayout title="Dashboard" alertCount={alerts.length}>
      <div className="space-y-6 max-w-7xl">
        {/* Sensor Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SensorCard title="Temperature" value={currentReading.temperature} unit="°C" param="temperature" icon={Thermometer} />
          <SensorCard title="pH Level" value={currentReading.ph} unit="" param="ph" icon={Droplets} />
          <SensorCard title="Dissolved Oxygen" value={currentReading.dissolvedOxygen} unit="mg/L" param="dissolvedOxygen" icon={Wind} />
          <SensorCard title="Turbidity" value={currentReading.turbidity} unit="NTU" param="turbidity" icon={Eye} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Temperature & pH Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(195, 80%, 40%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(195, 80%, 40%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 70%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 70%)" />
                <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(210, 20%, 90%)", fontSize: 12 }} />
                <Area type="monotone" dataKey="temp" stroke="hsl(195, 80%, 40%)" fill="url(#tempGrad)" strokeWidth={2} name="Temp (°C)" />
                <Line type="monotone" dataKey="ph" stroke="hsl(165, 60%, 45%)" strokeWidth={2} dot={false} name="pH" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">DO & Turbidity Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="doGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 70%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 70%)" />
                <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(210, 20%, 90%)", fontSize: 12 }} />
                <Area type="monotone" dataKey="do" stroke="hsl(152, 60%, 42%)" fill="url(#doGrad)" strokeWidth={2} name="DO (mg/L)" />
                <Line type="monotone" dataKey="turb" stroke="hsl(38, 92%, 50%)" strokeWidth={2} dot={false} name="Turbidity (NTU)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts */}
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <h3 className="text-sm font-semibold text-foreground">Recent Alerts</h3>
            <span className="text-xs text-muted-foreground">({alerts.length})</span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">All parameters are within safe range ✓</p>
            ) : (
              alerts.slice(0, 10).map((alert) => (
                <div
                  key={alert.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg text-sm transition-all animate-fade-in",
                    alert.severity === "critical" ? "bg-critical/8 border border-critical/20" : "bg-warning/8 border border-warning/20"
                  )}
                >
                  <div className={cn("w-2 h-2 rounded-full shrink-0", alert.severity === "critical" ? "bg-critical animate-pulse" : "bg-warning")} />
                  <span className="flex-1 text-foreground">{alert.message}</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {alert.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
