import express from 'express';
import cors from 'cors';
import path from 'path';
import { initDatabase } from './database';
import authRoutes from './routes/auth';
import sensorRoutes from './routes/sensors';
import fishRoutes from './routes/fish';
import subsidyRoutes from './routes/subsidies';
import settingsRoutes from './routes/settings';
import chatbotRoutes from './routes/chatbot';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded video files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Initialize Database
initDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/fish', fishRoutes);
app.use('/api/subsidies', subsidyRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/chatbot', chatbotRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`AquaPal Backend running on port ${PORT}`);
});
