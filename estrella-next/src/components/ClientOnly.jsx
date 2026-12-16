'use client';

import { useEffect, useState } from 'react';

/**
 * Renderiza a sus hijos solo en el navegador (nunca en el servidor ni en el build).
 * Se usa en las zonas privadas (panel de administración y perfil): requieren sesión,
 * no se indexan y sus componentes asumen datos que solo existen tras iniciar sesión.
 */
export default function ClientOnly({ children, fallback = null }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? children : fallback;
}
