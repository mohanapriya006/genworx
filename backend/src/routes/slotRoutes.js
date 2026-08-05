import { Router } from 'express';
import {
  createSlot,
  deleteSlot,
  getMySlots,
  updateSlot
} from '../controllers/slotController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorize('doctor'));

router.get('/mine', getMySlots);
router.post('/', createSlot);
router.patch('/:slotId', updateSlot);
router.delete('/:slotId', deleteSlot);

export default router;
