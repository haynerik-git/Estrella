import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import userRoutes from './routes/user.routes.js';
import reservationRoutes from './routes/reservation.routes.js';
import houseRoutes from './routes/house.routes.js';
import mailRoutes from './routes/mail.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import { connectDB } from './db.js';
import { UPLOAD_DIR } from './libs/brandUploads.js';
import cookieParser from 'cookie-parser';

const PORT = process.env.PORT || 4000;
const app = express();
// Detras de nginx / Next: respeta X-Forwarded-Proto para saber si la conexion original era HTTPS
app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: ['http://localhost:5173'],
    credentials: true,
  })
);
app.use('/api/users', userRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/houses', houseRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/settings', settingsRoutes);
// Archivos subidos desde el panel (logo, hero...). El nombre lleva un hash del contenido => cache inmutable.
app.use(
  '/api/uploads',
  express.static(UPLOAD_DIR, {
    index: false,
    dotfiles: 'deny',
    maxAge: '365d',
    immutable: true,
    setHeaders(res, file) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (file.endsWith('.svg')) res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    },
  })
);

app.get('/helpers', (req, res) => {
  return res.status(200).json({
    message: 'Backend is healthy!',
  });
});
// El front (Next.js) vive en ../estrella-next y se ejecuta como proceso aparte.
// Este servidor solo expone la API ('/api/...').

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});
