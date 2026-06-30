/**
 * Operational error with an attached HTTP status code.
 * Thrown anywhere in the request lifecycle and handled centrally
 * by the error-handling middleware.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
