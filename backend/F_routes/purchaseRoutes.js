import express from 'express';
import {
  createCheckoutSession,
  handleWebhook,
  getUserPurchases,
  verifyPurchase,
  verifySession,
  getPurchaseStats  // Add this
} from '../controllers/purchaseController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/checkout', protect, createCheckoutSession);
router.post('/webhook', express.raw({type: 'application/json'}), handleWebhook);
router.get('/user/:userId', protect, getUserPurchases);
router.get('/verify/:promptId', protect, verifyPurchase);
router.get('/verify-session/:sessionId', protect, verifySession);
router.get('/stats', protect, getPurchaseStats);  // Add this route

export default router;