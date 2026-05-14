const { z } = require('zod');

const idParam = z.coerce.number().int().positive('Id must be a positive integer.');
const optionalDate = z.string().datetime('Due date must be a valid ISO date.').nullable().optional();

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3, 'Title must contain at least 3 characters.'),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(['todo', 'in_progress', 'done', 'archived']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    dueDate: optionalDate,
    ownerId: idParam
  })
});

const updateTaskSchema = z.object({
  params: z.object({
    id: idParam
  }),
  body: z.object({
    title: z.string().trim().min(3, 'Title must contain at least 3 characters.').optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    status: z.enum(['todo', 'in_progress', 'done', 'archived']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    dueDate: optionalDate,
    ownerId: idParam.optional()
  }).refine((data) => Object.keys(data).length > 0, 'At least one field must be provided.')
});

const taskIdSchema = z.object({
  params: z.object({
    id: idParam
  })
});

const taskQuerySchema = z.object({
  query: z.object({
    status: z.enum(['todo', 'in_progress', 'done', 'archived']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    ownerId: z.coerce.number().int().positive().optional()
  })
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema
};
