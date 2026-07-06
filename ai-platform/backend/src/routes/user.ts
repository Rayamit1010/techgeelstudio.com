import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { userController } from '../controllers/userController';

const router = Router();
router.use(authenticate);

router.get('/profile', userController.getProfile);
router.get('/usage', userController.getUsage);
router.get('/credits', userController.getCredits);
router.get('/activity', userController.getActivity);

export default router;
