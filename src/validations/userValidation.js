const { z } = require('zod');

const idParam = z.coerce.number().int().positive('Id must be a positive integer.');

const updateUserSchema = z.object({
  params: z.object({
    id: idParam
  }),
  body: z.object({
    name: z.string().trim().min(2, 'Name must contain at least 2 characters.').optional(),
    role: z.enum(['admin', 'manager', 'member']).optional()
  }).refine((data) => Object.keys(data).length > 0, 'At least one field must be provided.')
});

const userIdSchema = z.object({
  params: z.object({
    id: idParam
  })
});

module.exports = {
  updateUserSchema,
  userIdSchema
};
