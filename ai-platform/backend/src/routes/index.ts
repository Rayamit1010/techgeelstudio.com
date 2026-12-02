import { Router } from 'express';
import authRoutes from './auth';
import chatRoutes from './chat';
import aiRoutes from './ai';
import userRoutes from './user';
import billingRoutes from './billing';
import adminRoutes from './admin';

const router = Router();

router.use('/auth', authRoutes);
router.use('/chats', chatRoutes);
router.use('/ai', aiRoutes);
router.use('/user', userRoutes);
router.use('/billing', billingRoutes);
router.use('/admin', adminRoutes);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
