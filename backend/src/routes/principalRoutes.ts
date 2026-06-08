import { Router } from 'express';
import { getDashboardStats, addTeacher, getTeachers, addStudent, getStudents, getSuggestions } from '../controllers/principalController';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

// Apply auth middleware to all routes in this router
router.use(protect);
router.use(authorize('PRINCIPAL'));

router.get('/dashboard', getDashboardStats);

router.post('/teachers', addTeacher);
router.get('/teachers', getTeachers);

router.post('/students', addStudent);
router.get('/students', getStudents);

router.get('/suggestions', getSuggestions);

export default router;
