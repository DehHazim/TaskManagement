const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must contain at least 2 characters.'),
    email: z.string().trim().email('Email must be valid.').toLowerCase(),
    password: z.string().min(8, 'Password must contain at least 8 characters.'),
    role: z.enum(['admin', 'manager', 'member']).optional()
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Email must be valid.').toLowerCase(),
    password: z.string().min(1, 'Password is required.')
  })
});

module.exports = {
  registerSchema,
  loginSchema
};
