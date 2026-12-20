import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/errors';
import { phoneSchema } from './auth.schemas';
import { createAccountByAdmin } from './auth.service';

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254).optional(),
  phone: phoneSchema.optional(),
  password: z.string().min(10).max(128),
  role: z.enum(['USER', 'ADMIN']),
}).strict().refine((value) => value.email || value.phone, {
  message: 'Provide an email or a phone number',
  path: ['email'],
});

const router = Router();
router.use(authenticate, requirePermission('users:manage'));

router.post('/', validate({ body: createUserSchema }), asyncHandler(async (req, res) => {
  const user = await createAccountByAdmin(req.body);
  res.status(201).json(user);
}));

export default router;
