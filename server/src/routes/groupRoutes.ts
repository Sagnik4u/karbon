import { Router } from 'express';
import { createGroup, getGroups, getGroup, addParticipant, deleteGroup, getGroupExpenses } from '../controllers/groupController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken); // Protect all group routes

router.post('/', createGroup);
router.get('/', getGroups);
router.get('/:id', getGroup);
router.get('/:id/expenses', getGroupExpenses);
router.post('/:id/participants', addParticipant);
router.delete('/:id', deleteGroup);

export default router;
