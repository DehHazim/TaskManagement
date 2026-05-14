const jwt = require('jsonwebtoken');

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || 'development-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'development-secret');
}

module.exports = {
  signToken,
  verifyToken
};
