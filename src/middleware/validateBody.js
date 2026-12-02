const createHttpError = require('http-errors');

function validateBody(schema) {
  return function validateRequestBody(req, res, next) {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: false,
    });

    if (error) {
      return next(
        createHttpError(
          400,
          error.details.map((detail) => detail.message).join(', '),
        ),
      );
    }

    next();
  };
}

module.exports = validateBody;