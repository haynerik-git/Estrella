import jwt from 'jsonwebtoken';
import 'dotenv/config';
import User from '../models/user.model.js';

// Exige una sesion valida (cookie "token") de un usuario administrador.
export const requireAdmin = async (req, res, next) => {
  try {
    const { token } = req.cookies || {};
    if (!token) return res.status(401).json({ message: 'No autorizado' });
    const payload = jwt.verify(token, process.env.TOKEN_SECRET);
    const user = await User.findById(payload.id).select('isAdmin');
    if (!user || !user.isAdmin) {
      return res.status(403).json({ message: 'Acceso solo para administradores' });
    }
    req.user = { id: user._id };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Sesión no válida o caducada' });
  }
};
