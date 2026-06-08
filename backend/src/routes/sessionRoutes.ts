import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getSessions, createSession, closeSession, deleteSession, exportSessionReport } from '../controllers/sessionController';

const router = express.Router();

router.use(protect);
router.use(authorize('PRINCIPAL'));

router.get('/', getSessions);
router.post('/', createSession);
router.put('/:id/close', closeSession);
router.delete('/:id', deleteSession);
router.get('/:id/export', exportSessionReport);

export default router;
