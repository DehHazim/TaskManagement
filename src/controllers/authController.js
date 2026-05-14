const authService = require('../services/authService');

async function register(req, res, next) {
  try {
    const session = await authService.register(req.validated.body);
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const session = await authService.login(req.validated.body);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
}

function profile(req, res) {
  res.status(200).json({ user: req.user });
}

module.exports = {
  register,
  login,
  profile
};
