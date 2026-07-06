import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import { adminController } from '../controllers/adminController';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.listUsers);
router.put('/users/:id', adminController.updateUser);
router.get('/ai-usage', adminController.getAIUsage);
router.get('/logs', adminController.getLogs);

export default router;
