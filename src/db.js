import mongoose from 'mongoose';
import 'dotenv/config';

// La cadena de conexion (con la contrasena) va en el .env, nunca en el codigo.
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: falta MONGODB_URI en el .env del backend. Vea .env.example');
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log('Database: Connected');
  } catch (error) {
    console.log('Error: ', error);
  }
};
