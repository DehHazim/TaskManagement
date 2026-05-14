const AppError = require('../utils/AppError');
const userRepository = require('../repositories/userRepository');

async function listUsers() {
  return userRepository.list();
}

async function getUser(id) {
  const user = await userRepository.findById(id);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
}

async function updateUser(id, data) {
  await getUser(id);
  return userRepository.update(id, data);
}

async function deleteUser(id, authenticatedUserId) {
  if (Number(id) === Number(authenticatedUserId)) {
    throw new AppError('You cannot delete your own user account.', 400);
  }

  await getUser(id);
  await userRepository.remove(id);
}

module.exports = {
  listUsers,
  getUser,
  updateUser,
  deleteUser
};
