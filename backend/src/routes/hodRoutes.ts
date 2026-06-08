import express, { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getDashboardStats, getFacultyScoreboard, getStudentReports, exportStudentReports } from '../controllers/hodController';

const router = Router();

router.use(protect);
router.use(authorize('HOD'));

router.get('/dashboard-stats', getDashboardStats);
router.get('/faculty-scoreboard', getFacultyScoreboard);
router.get('/student-reports', getStudentReports);
router.get('/student-reports/export', exportStudentReports);

export default router;
