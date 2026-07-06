import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { aiLimiter } from '../middleware/rateLimiter';
import { aiController } from '../controllers/aiController';

const router = Router();
router.use(authenticate);

router.get('/models', aiController.listModels);
router.post('/detect-intent', aiController.detectIntent);
router.post('/image/generate', aiLimiter, aiController.generateImage);
router.post('/image/analyze', aiLimiter, aiController.analyzeImage);
router.get('/images', aiController.listGeneratedImages);

export default router;
