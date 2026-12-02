import createHttpError from 'http-errors';

function notFoundHandler(req, res, next) {
  next(createHttpError(404, 'Route not found'));
}

export default notFoundHandler;