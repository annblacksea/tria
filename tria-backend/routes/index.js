import { Router } from 'express';
import authRoutes from './auth.js';
import commentRoutes from './comment.js';
import postRoutes from './post.js';
import userRoutes from './user.js';

const router = Router();

router.use(authRoutes);
router.use(postRoutes);
router.use(commentRoutes);
router.use(userRoutes);

export default router;