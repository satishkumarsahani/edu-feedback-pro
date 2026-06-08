import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getTeacherAnalytics } from '../controllers/teacherPortalController';

const router = express.Router();

router.use(protect);
router.use(authorize('TEACHER', 'HOD', 'PRINCIPAL')); // Teachers can access, but also higher roles if needed

router.get('/analytics', getTeacherAnalytics);

export default router;
