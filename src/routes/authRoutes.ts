import { Router } from 'express';
import { register, login, logout, refreshToken } from '../controllers/authController';
import { validateRegister, validateLogin } from '../middlewares/validationMiddleware';
import { authMiddleware } from '../middlewares/authMiddleware';
import { loginLimiter } from '../middlewares/rateLimiter';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', loginLimiter, validateLogin, login);
router.post('/logout', authMiddleware, logout);
router.post('/refresh', refreshToken);

export default router;
