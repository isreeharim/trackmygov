/**
 * Wraps an async route handler so that any rejected promise is
 * forwarded to Express's error-handling middleware via next().
 * Removes the need for try/catch in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
