import { Router } from 'express';
import { createService, deleteService, getMyProfile } from '../controllers/doctorProfileController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorize('doctor'));
router.get('/me', getMyProfile);
router.post('/services', createService);
router.delete('/services/:serviceId', deleteService);

export default router;
