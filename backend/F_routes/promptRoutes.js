import express from 'express';
import {
  createPrompt,
  getPrompts,
  getPrompt,
  updatePrompt,
  deletePrompt,
  likePrompt,
  savePrompt,
  getSavedPrompts
} from '../controllers/promptController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.route('/')
  .post(protect, upload.single('image'), createPrompt)
  .get(getPrompts);

router.get('/saved', protect, getSavedPrompts);

router.route('/:id')
  .get(optionalAuth, getPrompt)
  .put(protect, upload.single('image'), updatePrompt)
  .delete(protect, deletePrompt);

router.put('/:id/like', protect, likePrompt);
router.put('/:id/save', protect, savePrompt);

export default router;