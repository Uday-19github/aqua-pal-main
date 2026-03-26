import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'aquapal-secret-key-2024';

// Middleware to authenticate
const authenticate = (req: Request, res: Response, next: Function) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    (req as any).userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Get user settings
router.get('/', authenticate, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  
  let settings = db.prepare('SELECT * FROM settings WHERE userId = ?').get(userId);
  
  if (!settings) {
    // Create default settings
    const settingsId = uuidv4();
    db.prepare(`
      INSERT INTO settings (id, userId)
      VALUES (?, ?)
    `).run(settingsId, userId);
    
    settings = db.prepare('SELECT * FROM settings WHERE userId = ?').get(userId);
  }
  
  res.json(settings);
});

// Update user settings
router.put('/', authenticate, (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { 
    farmName, 
    location, 
    phone,
    waterQualityAlerts, 
    fishBehaviorAlerts, 
    emailNotifications, 
    smsNotifications, 
    maxTemperature, 
    minPh, 
    maxPh, 
    minDo 
  } = req.body;

  // Update user profile
  if (farmName || location || phone) {
    db.prepare(`
      UPDATE users SET farmName = COALESCE(?, farmName), location = COALESCE(?, location), phone = COALESCE(?, phone)
      WHERE id = ?
    `).run(farmName, location, phone, userId);
  }

  // Update settings
  const existingSettings = db.prepare('SELECT * FROM settings WHERE userId = ?').get(userId);
  
  if (existingSettings) {
    db.prepare(`
      UPDATE settings SET 
        waterQualityAlerts = COALESCE(?, waterQualityAlerts),
        fishBehaviorAlerts = COALESCE(?, fishBehaviorAlerts),
        emailNotifications = COALESCE(?, emailNotifications),
        smsNotifications = COALESCE(?, smsNotifications),
        maxTemperature = COALESCE(?, maxTemperature),
        minPh = COALESCE(?, minPh),
        maxPh = COALESCE(?, maxPh),
        minDo = COALESCE(?, minDo)
      WHERE userId = ?
    `).run(
      waterQualityAlerts ?? null,
      fishBehaviorAlerts ?? null,
      emailNotifications ?? null,
      smsNotifications ?? null,
      maxTemperature ?? null,
      minPh ?? null,
      maxPh ?? null,
      minDo ?? null,
      userId
    );
  }

  const updatedSettings = db.prepare('SELECT * FROM settings WHERE userId = ?').get(userId);
  const updatedUser = db.prepare('SELECT id, email, farmName, location, phone FROM users WHERE id = ?').get(userId);

  res.json({ 
    ...updatedUser,
    ...updatedSettings 
  });
});

export default router;
