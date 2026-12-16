import jwt from 'jsonwebtoken';
import 'dotenv/config';

// Duracion de la sesion en dias (por defecto 30). Se puede cambiar con SESSION_DAYS en .env
export const SESSION_DAYS = Number(process.env.SESSION_DAYS) > 0 ? Number(process.env.SESSION_DAYS) : 30;

export function generateTokenAccess(payload) {
  return new Promise((resolve, reject) => {
    jwt.sign(
      payload,
      process.env.TOKEN_SECRET,
      { expiresIn: `${SESSION_DAYS}d` },
      (error, token) => {
        if (error) reject(error);
        resolve(token);
      }
    );
  });
}
