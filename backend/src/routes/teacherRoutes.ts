import express from 'express';
import multer from 'multer';
import { protect, authorize } from '../middleware/authMiddleware';
import { getTeachers, createTeacher, bulkDeleteTeachers, updateTeacher, exportTeachers, importTeachers } from '../controllers/teacherController';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(protect);
router.use(authorize('PRINCIPAL', 'HOD')); // Principal and HOD can manage teachers

router.get('/', getTeachers);
router.post('/', createTeacher);
router.put('/:id', updateTeacher);
router.post('/bulk-delete', bulkDeleteTeachers);
router.get('/export', exportTeachers);
router.post('/import', upload.single('file'), importTeachers);

export default router;
