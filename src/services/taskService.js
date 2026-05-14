const AppError = require('../utils/AppError');
const taskRepository = require('../repositories/taskRepository');
const userRepository = require('../repositories/userRepository');

function canAccessTask(user, task) {
  return ['admin', 'manager'].includes(user.role) || task.ownerId === user.id || task.createdBy === user.id;
}

async function ensureOwnerExists(ownerId) {
  const owner = await userRepository.findById(ownerId);

  if (!owner) {
    throw new AppError('Task owner not found.', 400);
  }
}

async function createTask(data, authenticatedUser) {
  await ensureOwnerExists(data.ownerId);

  return taskRepository.create({
    ...data,
    createdBy: authenticatedUser.id
  });
}

async function listTasks(filters, authenticatedUser) {
  if (authenticatedUser.role === 'member') {
    return taskRepository.list({
      ...filters,
      ownerId: authenticatedUser.id
    });
  }

  return taskRepository.list(filters);
}

async function getTask(id, authenticatedUser) {
  const task = await taskRepository.findById(id);

  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  if (!canAccessTask(authenticatedUser, task)) {
    throw new AppError('You do not have permission to access this task.', 403);
  }

  return task;
}

async function updateTask(id, data, authenticatedUser) {
  const task = await getTask(id, authenticatedUser);

  if (data.ownerId) {
    await ensureOwnerExists(data.ownerId);
  }

  if (authenticatedUser.role === 'member' && data.ownerId && data.ownerId !== task.ownerId) {
    throw new AppError('Members cannot transfer task ownership.', 403);
  }

  return taskRepository.update(id, data);
}

async function deleteTask(id, authenticatedUser) {
  await getTask(id, authenticatedUser);
  await taskRepository.remove(id);
}

module.exports = {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask
};
