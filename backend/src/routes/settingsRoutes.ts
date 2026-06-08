import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getQuestions, addQuestion, deleteQuestion, updatePassword, updateQuestion } from '../controllers/settingsController';

const router = express.Router();

router.use(protect);
router.use(authorize('PRINCIPAL'));

router.get('/questions', getQuestions);
router.post('/questions', addQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

router.post('/update-password', updatePassword);

export default router;
