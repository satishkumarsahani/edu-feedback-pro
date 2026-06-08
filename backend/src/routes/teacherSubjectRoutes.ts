import express from 'express';
import { getAllocations, createAllocation, updateAllocation, deleteAllocation } from '../controllers/teacherSubjectController';
import { protect, authorize } from '../middleware/authMiddleware';

const router = express.Router();

router.use(protect);
router.get('/', authorize('PRINCIPAL', 'HOD', 'TEACHER'), getAllocations);
router.post('/', authorize('PRINCIPAL', 'HOD'), createAllocation);
router.put('/:id', authorize('PRINCIPAL', 'HOD'), updateAllocation);
router.delete('/:id', authorize('PRINCIPAL', 'HOD'), deleteAllocation);

export default router;
