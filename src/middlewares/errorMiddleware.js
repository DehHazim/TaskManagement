const AppError = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Internal server error';

  if (!error.isOperational) {
    console.error(error);
  }

  res.status(statusCode).json({
    error: {
      message,
      statusCode
    }
  });
}

module.exports = {
  notFound,
  errorHandler
};
