export interface SensorReading {
  temperature: number;
  ph: number;
  dissolvedOxygen: number;
  turbidity: number;
  timestamp: Date;
}

export interface Alert {
  id: string;
  type: "water" | "fish";
  severity: "warning" | "critical";
  message: string;
  timestamp: Date;
  parameter?: string;
  value?: number;
}

export type SensorStatus = "safe" | "warning" | "critical";

export function getSensorStatus(param: string, value: number): SensorStatus {
  switch (param) {
    case "temperature":
      if (value > 32) return "critical";
      if (value > 30 || value < 20) return "warning";
      return "safe";
    case "ph":
      if (value < 6 || value > 8) return "critical";
      if (value < 6.5 || value > 7.5) return "warning";
      return "safe";
    case "dissolvedOxygen":
      if (value < 5) return "critical";
      if (value < 6) return "warning";
      return "safe";
    case "turbidity":
      if (value > 50) return "critical";
      if (value > 30) return "warning";
      return "safe";
    default:
      return "safe";
  }
}

export function generateSensorReading(): SensorReading {
  return {
    temperature: 24 + Math.random() * 12, // 24-36
    ph: 5.5 + Math.random() * 3.5, // 5.5-9
    dissolvedOxygen: 3 + Math.random() * 7, // 3-10
    turbidity: 5 + Math.random() * 55, // 5-60
    timestamp: new Date(),
  };
}

export function generateHistoricalData(days: number): { time: string; temperature: number; ph: number; dissolvedOxygen: number; turbidity: number }[] {
  const data = [];
  const now = new Date();
  const points = days <= 1 ? 24 : days <= 7 ? days * 4 : days;
  for (let i = points; i >= 0; i--) {
    const d = new Date(now.getTime() - i * (days <= 1 ? 3600000 : days <= 7 ? 6 * 3600000 : 86400000));
    data.push({
      time: days <= 1 ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString([], { month: "short", day: "numeric" }),
      temperature: 25 + Math.sin(i * 0.3) * 3 + Math.random() * 2,
      ph: 7 + Math.sin(i * 0.5) * 0.8 + Math.random() * 0.3,
      dissolvedOxygen: 7 + Math.cos(i * 0.4) * 1.5 + Math.random() * 0.5,
      turbidity: 20 + Math.sin(i * 0.2) * 10 + Math.random() * 5,
    });
  }
  return data;
}

export function checkAlerts(reading: SensorReading): Alert[] {
  const alerts: Alert[] = [];
  const check = (param: string, value: number, unit: string) => {
    const status = getSensorStatus(param, value);
    if (status !== "safe") {
      alerts.push({
        id: `${param}-${Date.now()}`,
        type: "water",
        severity: status,
        message: `${param.replace(/([A-Z])/g, " $1").trim()} is ${status}: ${value.toFixed(1)}${unit}`,
        timestamp: new Date(),
        parameter: param,
        value,
      });
    }
  };
  check("temperature", reading.temperature, "°C");
  check("ph", reading.ph, "");
  check("dissolvedOxygen", reading.dissolvedOxygen, " mg/L");
  check("turbidity", reading.turbidity, " NTU");
  return alerts;
}
