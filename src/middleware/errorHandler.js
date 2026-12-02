function errorHandler(error, req, res, next) {
  let status = error.status || error.statusCode || 500;
  let message = error.message || 'Internal Server Error';

  if (error.name === 'MulterError' && error.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'File size must not exceed 2MB';
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    status = 400;
  } else if (error.code === 11000) {
    status = 409;
    message = 'Email is already registered';
  } else if (error instanceof SyntaxError && 'body' in error) {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status < 400 || status > 599) {
    status = 500;
    message = 'Internal Server Error';
  }

  res.status(status).json({ message });
}

module.exports = errorHandler;