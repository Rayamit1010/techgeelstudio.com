import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { billingController } from '../controllers/billingController';
import express from 'express';

const router = Router();

// Webhook needs raw body — register before json middleware applies
router.post('/webhook', express.raw({ type: 'application/json' }), billingController.webhook);

router.use(authenticate);
router.get('/plans', billingController.listPlans);
router.post('/subscribe', billingController.subscribe);
router.post('/portal', billingController.portal);
router.get('/subscription', billingController.getSubscription);

export default router;
