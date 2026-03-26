import { Router, Request, Response } from 'express';
import db from '../database';

const router = Router();

// Get all subsidy schemes
router.get('/', (req: Request, res: Response) => {
  const schemes = db.prepare('SELECT * FROM subsidy_schemes').all();
  res.json(schemes);
});

// Get single subsidy scheme
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const scheme = db.prepare('SELECT * FROM subsidy_schemes WHERE id = ?').get(id);
  
  if (!scheme) {
    return res.status(404).json({ error: 'Scheme not found' });
  }
  
  res.json(scheme);
});

// Get schemes by category
router.get('/category/:category', (req: Request, res: Response) => {
  const { category } = req.params;
  const schemes = db.prepare('SELECT * FROM subsidy_schemes WHERE category = ?').all(category);
  res.json(schemes);
});

export default router;
