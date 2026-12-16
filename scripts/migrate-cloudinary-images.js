// Descarga las fotos de las villas que siguen en Cloudinary, las guarda en el servidor (uploads/houses)
// y actualiza las URL en MongoDB.
//
//   node scripts/migrate-cloudinary-images.js            -> SIMULACION: solo muestra lo que haria
//   node scripts/migrate-cloudinary-images.js --apply    -> descarga, guarda y actualiza la base de datos
//
// Las fotos que no se puedan descargar (por ejemplo con error 401) se dejan tal cual, sin borrar nada.
import 'dotenv/config';
import mongoose from 'mongoose';
import House from '../src/models/house.model.js';
import { detectImage } from '../src/libs/brandUploads.js';
import { saveHouseImage, HOUSE_IMAGE_MAX } from '../src/libs/houseUploads.js';

const APPLY = process.argv.includes('--apply');
const isCloudinary = (u) => typeof u === 'string' && /^https:\/\/res\.cloudinary\.com\//i.test(u);

if (!process.env.MONGODB_URI) {
  console.error('Falta MONGODB_URI en el .env');
  process.exit(1);
}
await mongoose.connect(process.env.MONGODB_URI);
console.log(APPLY ? 'MODO REAL (--apply)' : 'SIMULACION (use --apply para aplicar los cambios)');

let ok = 0;
let failed = 0;
const houses = await House.find({}, 'title images');
for (const house of houses) {
  const next = [];
  let changed = false;
  for (const url of house.images || []) {
    if (!isCloudinary(url)) { next.push(url); continue; }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > HOUSE_IMAGE_MAX) throw new Error('supera 8 MB');
      if (!detectImage(buf, 'hero')) throw new Error('formato no valido (solo JPG, PNG o WebP)');
      if (APPLY) {
        next.push(await saveHouseImage(buf));
        changed = true;
      } else {
        next.push(url);
      }
      ok += 1;
      console.log(`  ok   ${house.title}: ${url}`);
    } catch (error) {
      failed += 1;
      next.push(url); // se conserva la original
      console.log(`  FALLO ${house.title}: ${url} -> ${error.message}`);
    }
  }
  if (APPLY && changed) await House.updateOne({ _id: house._id }, { $set: { images: next } });
}
console.log(`\nFotos ${APPLY ? 'migradas' : 'migrables'}: ${ok} | con fallo (se conservan): ${failed}`);
await mongoose.disconnect();
