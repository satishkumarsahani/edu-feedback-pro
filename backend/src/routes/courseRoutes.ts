import { Router } from 'express';
import { getCourses, createCourse, updateCourse, bulkDeleteCourses } from '../controllers/courseController';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);

router.get('/', authorize('PRINCIPAL', 'HOD', 'TEACHER'), getCourses);
router.post('/', authorize('PRINCIPAL'), createCourse);
router.put('/:id', authorize('PRINCIPAL'), updateCourse);
router.post('/bulk-delete', authorize('PRINCIPAL'), bulkDeleteCourses);

export default router;
