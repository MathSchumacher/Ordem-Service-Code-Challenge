import { Router } from 'express';
import { getStats, getRecentActivity, getStatsByPeriod } from '../controllers/statsController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

// All stats routes require authentication
router.use(authMiddleware);

router.get('/', getStats);
router.get('/recent', getRecentActivity);
router.get('/period', getStatsByPeriod);

export default router;