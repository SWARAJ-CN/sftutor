/**
 * Wrap async route handlers so rejected promises reach the error middleware.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};
