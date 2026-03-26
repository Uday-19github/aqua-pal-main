import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';

const router = Router();

// Generate random sensor reading (dummy data)
function generateSensorReading() {
  return {
    temperature: 24 + Math.random() * 12, // 24-36
    ph: 5.5 + Math.random() * 3.5, // 5.5-9
    dissolvedOxygen: 3 + Math.random() * 7, // 3-10
    turbidity: 5 + Math.random() * 55, // 5-60
    timestamp: new Date()
  };
}

// Get sensor status based on parameters
function getSensorStatus(param: string, value: number): string {
  switch (param) {
    case 'temperature':
      if (value > 32) return 'critical';
      if (value > 30 || value < 20) return 'warning';
      return 'safe';
    case 'ph':
      if (value < 6 || value > 8) return 'critical';
      if (value < 6.5 || value > 7.5) return 'warning';
      return 'safe';
    case 'dissolvedOxygen':
      if (value < 5) return 'critical';
      if (value < 6) return 'warning';
      return 'safe';
    case 'turbidity':
      if (value > 50) return 'critical';
      if (value > 30) return 'warning';
      return 'safe';
    default:
      return 'safe';
  }
}

// Check for alerts based on reading
function checkAlerts(reading: any) {
  const alerts: any[] = [];
  const params = [
    { key: 'temperature', value: reading.temperature, unit: '°C' },
    { key: 'ph', value: reading.ph, unit: '' },
    { key: 'dissolvedOxygen', value: reading.dissolvedOxygen, unit: ' mg/L' },
    { key: 'turbidity', value: reading.turbidity, unit: ' NTU' }
  ];

  for (const param of params) {
    const status = getSensorStatus(param.key, param.value);
    if (status !== 'safe') {
      alerts.push({
        id: uuidv4(),
        type: 'water',
        severity: status,
        message: `${param.key.replace(/([A-Z])/g, ' $1').trim()} is ${status}: ${param.value.toFixed(1)}${param.unit}`,
        timestamp: new Date(),
        parameter: param.key,
        value: param.value
      });
    }
  }
  return alerts;
}

// Get current sensor reading
router.get('/current', (req: Request, res: Response) => {
  const reading = generateSensorReading();
  res.json(reading);
});

// Get historical sensor data
router.get('/history', (req: Request, res: Response) => {
  const { days = '1' } = req.query;
  const daysNum = parseInt(days as string);
  
  const data = [];
  const now = new Date();
  const points = daysNum <= 1 ? 24 : daysNum <= 7 ? daysNum * 4 : daysNum;
  
  for (let i = points; i >= 0; i--) {
    const d = new Date(now.getTime() - i * (daysNum <= 1 ? 3600000 : daysNum <= 7 ? 6 * 3600000 : 86400000));
    data.push({
      time: daysNum <= 1 
        ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      temperature: 25 + Math.sin(i * 0.3) * 3 + Math.random() * 2,
      ph: 7 + Math.sin(i * 0.5) * 0.8 + Math.random() * 0.3,
      dissolvedOxygen: 7 + Math.cos(i * 0.4) * 1.5 + Math.random() * 0.5,
      turbidity: 20 + Math.sin(i * 0.2) * 10 + Math.random() * 5
    });
  }
  
  res.json(data);
});

// Get alerts
router.get('/alerts', (req: Request, res: Response) => {
  // Generate current reading and check for alerts
  const reading = generateSensorReading();
  const alerts = checkAlerts(reading);
  res.json(alerts);
});

// Simulate sensor update (for real-time data)
router.post('/simulate', (req: Request, res: Response) => {
  const reading = generateSensorReading();
  const alerts = checkAlerts(reading);
  
  res.json({
    reading,
    alerts
  });
});

export default router;
