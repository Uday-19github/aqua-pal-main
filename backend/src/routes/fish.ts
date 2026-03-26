import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Configure multer for video uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/videos');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + uuidv4();
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only video files are allowed.'));
    }
  }
});

// In-memory storage for uploaded videos (in production, use a database)
interface VideoRecord {
  id: string;
  filename: string;
  originalName: string;
  path: string;
  duration: number;
  uploadedAt: Date;
  status: 'processing' | 'completed' | 'failed';
  detections: DetectionRecord[];
}

interface DetectionRecord {
  id: string;
  status: string;
  label: string;
  confidence: number;
  timestamp: Date;
}

const videos: VideoRecord[] = [];

// Generate random fish detection (dummy data)
function generateDetection(): DetectionRecord {
  const rand = Math.random();
  const status = rand > 0.7 ? 'abnormal' : rand > 0.9 ? 'disease' : 'normal';
  
  const statusLabels: Record<string, { text: string; className: string }> = {
    normal: { text: 'Normal Behavior', className: 'normal' },
    abnormal: { text: 'Abnormal Movement', className: 'abnormal' },
    disease: { text: 'Possible Disease/Stress', className: 'disease' }
  };
  
  return {
    id: uuidv4(),
    status,
    label: statusLabels[status].text,
    confidence: 70 + Math.random() * 28,
    timestamp: new Date()
  };
}

// Get fish detections
router.get('/detections', (req: Request, res: Response) => {
  const limitParam = req.query.limit as string || '20';
  const limitNum = parseInt(limitParam);
  
  const detections = Array.from({ length: limitNum }, () => generateDetection())
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  res.json(detections);
});

// Get latest detection
router.get('/latest', (req: Request, res: Response) => {
  res.json(generateDetection());
});

// Simulate new detection
router.post('/simulate', (req: Request, res: Response) => {
  res.json(generateDetection());
});

// Get detection summary
router.get('/summary', (req: Request, res: Response) => {
  const detections = Array.from({ length: 20 }, () => generateDetection());
  
  const summary = {
    normal: detections.filter(d => d.status === 'normal').length,
    abnormal: detections.filter(d => d.status === 'abnormal').length,
    disease: detections.filter(d => d.status === 'disease').length
  };
  
  res.json(summary);
});

// Upload video - with better error handling
router.post('/upload', (req: Request, res: Response) => {
  upload.single('video')(req, res, (err: any) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }

    const videoRecord: VideoRecord = {
      id: uuidv4(),
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      duration: 0,
      uploadedAt: new Date(),
      status: 'completed',
      detections: []
    };

    videos.push(videoRecord);

    // Also generate detections immediately for the video
    videoRecord.detections = Array.from({ length: 10 }, () => generateDetection());
    videoRecord.duration = 30 + Math.random() * 60;

    res.json({
      id: videoRecord.id,
      message: 'Video uploaded successfully.',
      status: 'completed'
    });
  });
});

// Get video by ID
router.get('/video/:id', (req: Request, res: Response) => {
  const video = videos.find(v => v.id === req.params.id);
  
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }

  res.sendFile(path.resolve(video.path));
});

// Get video metadata
router.get('/video/:id/metadata', (req: Request, res: Response) => {
  const video = videos.find(v => v.id === req.params.id);
  
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }

  res.json({
    id: video.id,
    originalName: video.originalName,
    duration: video.duration,
    uploadedAt: video.uploadedAt,
    status: video.status,
    detectionCount: video.detections.length
  });
});

// Get video detections/analysis
router.get('/video/:id/detections', (req: Request, res: Response) => {
  const video = videos.find(v => v.id === req.params.id);
  
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }

  res.json(video.detections);
});

// Get all uploaded videos
router.get('/videos', (req: Request, res: Response) => {
  const videoList = videos.map(v => ({
    id: v.id,
    originalName: v.originalName,
    duration: v.duration,
    uploadedAt: v.uploadedAt,
    status: v.status,
    detectionCount: v.detections.length
  }));
  
  res.json(videoList);
});

// Delete video
router.delete('/video/:id', (req: Request, res: Response) => {
  const index = videos.findIndex(v => v.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Video not found' });
  }

  const video = videos[index];
  
  if (fs.existsSync(video.path)) {
    fs.unlinkSync(video.path);
  }

  videos.splice(index, 1);
  
  res.json({ message: 'Video deleted successfully' });
});

export default router;
