import express from 'express';
import multer from 'multer';
import { protect, authorize } from '../middleware/authMiddleware';
import { getStudents, createStudent, bulkDeleteStudents, exportStudents, importStudents, updateStudent } from '../controllers/studentController';

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.use(protect);
router.use(authorize('PRINCIPAL', 'HOD', 'TEACHER')); // Principal, HOD, and Teacher can manage students

router.get('/', getStudents);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.post('/bulk-delete', bulkDeleteStudents); // Using POST because some proxies strip DELETE body
router.get('/export', exportStudents);
router.post('/import', upload.single('file'), importStudents);

export default router;
