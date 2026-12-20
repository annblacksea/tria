import jwt from 'jsonwebtoken';
const sign = process.env.JWT_SECRET;

if (!sign) {
  throw new Error('JWT_SECRET is not configured');
}

export function generateToken(data) {
  return jwt.sign(data, sign, { expiresIn: '30d' });
}

export function verifyToken(token) {
  return jwt.verify(token, sign);
}
