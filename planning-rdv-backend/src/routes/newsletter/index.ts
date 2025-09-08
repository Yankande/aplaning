import express from 'express';
import subscribeRoutes from './subscribe';
import subscribersRoutes from './subscribers';

const router = express.Router();

// Newsletter routes
router.use('/', subscribeRoutes);
router.use('/', subscribersRoutes);

export default router;
