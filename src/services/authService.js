const bcrypt = require('bcryptjs');

const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');

function buildSession(user) {
  return {
    user,
    token: signToken({
      sub: user.id,
      role: user.role
    })
  };
}

async function register({ name, email, password, role }) {
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepository.create({ name, email, passwordHash, role });

  return buildSession(user);
}

async function login({ email, password }) {
  const userWithPassword = await userRepository.findByEmail(email);

  if (!userWithPassword) {
    throw new AppError('Invalid email or password.', 401);
  }

  const passwordMatches = await bcrypt.compare(password, userWithPassword.passwordHash);

  if (!passwordMatches) {
    throw new AppError('Invalid email or password.', 401);
  }

  const user = await userRepository.findById(userWithPassword.id);
  return buildSession(user);
}

module.exports = {
  register,
  login
};
