import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'supersecret_jwt_key_change_in_prod';

export const generateToken = (payload: object, expiresIn = '1d') => {
  return jwt.sign(payload, SECRET, { expiresIn } as jwt.SignOptions);
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, SECRET);
};
