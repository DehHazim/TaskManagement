const AppError = require('../utils/AppError');

function validateRequest(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!result.success) {
      const message = result.error.errors.map((issue) => issue.message).join('; ');
      next(new AppError(message, 400));
      return;
    }

    req.validated = result.data;
    next();
  };
}

module.exports = validateRequest;
