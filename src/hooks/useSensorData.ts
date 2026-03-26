import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/lib/api";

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

function generateSensorReading(): SensorReading {
  return {
    temperature: 24 + Math.random() * 12, // 24-36
    ph: 5.5 + Math.random() * 3.5, // 5.5-9
    dissolvedOxygen: 3 + Math.random() * 7, // 3-10
    turbidity: 5 + Math.random() * 55, // 5-60
    timestamp: new Date(),
  };
}

function checkAlerts(reading: SensorReading): Alert[] {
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

export function useSensorData(intervalMs = 4000) {
  const [currentReading, setCurrentReading] = useState<SensorReading>(generateSensorReading());
  const [history, setHistory] = useState<SensorReading[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isUsingApi, setIsUsingApi] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const updateFromApi = useCallback(async () => {
    try {
      const data = await api.simulateSensor();
      const reading: SensorReading = {
        ...data.reading,
        timestamp: new Date(data.reading.timestamp),
      };
      setCurrentReading(reading);
      setHistory((prev) => [...prev.slice(-59), reading]);
      const newAlerts = checkAlerts(reading);
      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev].slice(0, 50));
      }
      setIsUsingApi(true);
    } catch (error) {
      console.error("Failed to fetch from API, using fallback:", error);
      // Fallback to local dummy data if API fails
      const reading = generateSensorReading();
      setCurrentReading(reading);
      setHistory((prev) => [...prev.slice(-59), reading]);
      const newAlerts = checkAlerts(reading);
      if (newAlerts.length > 0) {
        setAlerts((prev) => [...newAlerts, ...prev].slice(0, 50));
      }
    }
  }, []);

  const updateLocal = useCallback(() => {
    const reading = generateSensorReading();
    setCurrentReading(reading);
    setHistory((prev) => [...prev.slice(-59), reading]);
    const newAlerts = checkAlerts(reading);
    if (newAlerts.length > 0) {
      setAlerts((prev) => [...newAlerts, ...prev].slice(0, 50));
    }
  }, []);

  useEffect(() => {
    // Initial history
    const init: SensorReading[] = [];
    for (let i = 0; i < 20; i++) init.push(generateSensorReading());
    setHistory(init);

    // Try API first, fallback to local
    updateFromApi().then(() => {
      intervalRef.current = setInterval(() => updateFromApi(), intervalMs);
    }).catch(() => {
      intervalRef.current = setInterval(updateLocal, intervalMs);
    });

    return () => clearInterval(intervalRef.current);
  }, [updateFromApi, updateLocal, intervalMs]);

  const clearAlerts = useCallback(() => setAlerts([]), []);

  return { currentReading, history, alerts, clearAlerts, isUsingApi };
}
