import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getDepartments, createDepartment, updateDepartment, bulkDeleteDepartments, exportDepartments } from '../controllers/departmentController';

const router = express.Router();

router.use(protect);
router.use(authorize('PRINCIPAL')); // Only Principal can manage departments

router.get('/', getDepartments);
router.post('/', createDepartment);
router.put('/:id', updateDepartment);
router.post('/bulk-delete', bulkDeleteDepartments);
router.get('/export', exportDepartments);

export default router;
