import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getPendingFeedbackTeachers, getQuestions, submitFeedback, getEventStatus, getEventQuestions, submitEventFeedback } from '../controllers/studentFeedbackController';

const router = express.Router();

router.use(protect);
router.use(authorize('STUDENT'));

router.get('/my-teachers', getPendingFeedbackTeachers);
router.get('/questions', getQuestions);
router.post('/submit', submitFeedback);

router.get('/event/status', getEventStatus);
router.get('/event/questions', getEventQuestions);
router.post('/event/submit', submitEventFeedback);

export default router;
