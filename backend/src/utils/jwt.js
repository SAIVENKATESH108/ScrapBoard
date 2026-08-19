import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

/**
 * Signs a JWT payload
 * @param {object} payload - { id, email, name }
 * @returns {string} token
 */
export function signToken(payload) {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });
}

/**
 * Verifies a JWT token
 * @param {string} token 
 * @returns {object} decoded payload
 */
export function verifyToken(token) {
  return jwt.verify(token, ENV.JWT_SECRET);
}
