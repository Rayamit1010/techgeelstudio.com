import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { aiLimiter } from '../middleware/rateLimiter';
import { chatController } from '../controllers/chatController';

const router = Router();
router.use(authenticate);

router.get('/', chatController.listChats);
router.post('/', chatController.createChat);
router.get('/:id', chatController.getChat);
router.delete('/:id', chatController.deleteChat);
router.post('/:id/messages', aiLimiter, chatController.sendMessage);
router.get('/:id/export', chatController.exportChat);

export default router;
