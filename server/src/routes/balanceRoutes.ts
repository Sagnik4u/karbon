import { Router } from 'express';
import { getGroupBalances } from '../controllers/balanceController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/:id', getGroupBalances);

export default router;
