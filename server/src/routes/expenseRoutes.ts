import { Router } from 'express';
import { createExpense, deleteExpense } from '../controllers/expenseController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.post('/', createExpense);
router.delete('/:id', deleteExpense);

export default router;
