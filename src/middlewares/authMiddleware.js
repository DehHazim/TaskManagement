const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/jwt');
const userRepository = require('../repositories/userRepository');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid authorization header.', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    const user = await userRepository.findById(payload.sub);

    if (!user) {
      throw new AppError('Authenticated user no longer exists.', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError('Invalid or expired token.', 401));
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new AppError('You do not have permission to perform this action.', 403));
      return;
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize
};
