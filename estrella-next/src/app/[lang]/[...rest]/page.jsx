import { notFound } from 'next/navigation';

// Cualquier URL que no coincida con una ruta conocida => 404 con el layout del idioma.
export default function CatchAll() {
  notFound();
}
