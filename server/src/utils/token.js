import jwt from 'jsonwebtoken';

/**
 * Signs a JWT for the given user id.
 */
export const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/**
 * Verifies a JWT and returns its decoded payload.
 * Throws if the token is invalid or expired.
 */
export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
