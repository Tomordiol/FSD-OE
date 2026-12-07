const { validationResult } = require('express-validator');

/**
 * Check express-validator results and return formatted 400 response on validation failure.
 */
const handleValidationErrors = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: formattedErrors[0]?.message || 'Validation failed',
    errors: formattedErrors,
  });
};

module.exports = { handleValidationErrors };
