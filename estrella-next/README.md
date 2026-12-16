# estrella-next — front multilingüe con renderizado en servidor (Next.js 16)

Sustituye al front Vite/React (`estrella-service/`). El backend Express (`src/`) sigue igual,
salvo que ya no sirve el front (es solo la API en `/api/...`) y el modelo de propiedades admite traducciones.

## Idiomas: es · en · fr · de

- **Todas las URLs llevan idioma**: `/es`, `/en/about`, `/fr/property/123`, `/de/contact`...
- Visitar `/` o `/about` (sin idioma) redirige al idioma del visitante: 1) su elección anterior (cookie
  `NEXT_LOCALE`), 2) el idioma del navegador, 3) español. Los robots entran en español.
  Esto lo hace `src/proxy.js` (en Next 16 sustituye al antiguo `middleware`).
- Selector de idioma en la barra de navegación (enlaces reales, rastreables por Google).
- SEO: cada página declara su equivalente en los otros idiomas (`hreflang` + `x-default`), `title` y
  descripción traducidos, `<html lang>` correcto, y el `sitemap.xml` incluye las 4 versiones de cada página.
- **Weglot ya no se usa** (su script se ha retirado del layout). Se puede cancelar la suscripción.

### Dónde están los textos

`src/i18n/messages/<área>/{es,en,fr,de}.js` — un archivo por idioma y área:

| Área | Contenido |
|---|---|
| `common` | menú, pie, calendario, 404, selector de idioma |
| `home` | portada, buscador, listado y tarjetas de propiedades |
| `property` | ficha de la propiedad, temporadas, fotos |
| `auth` / `booking` | login, registro, recuperar contraseña / formulario de reserva |
| `about` / `contact` / `services` | páginas «Acerca de», «Contacto» y servicios extra |
| `places` | páginas de Calpe, Altea, Benissa y Moraira |
| `legal` | condiciones generales y política de privacidad (se cargan solo al abrir el modal) |
| `meta` | títulos y descripciones para buscadores |

Para corregir una traducción basta editar el texto en su archivo. **El español es la fuente**: si falta una clave
en otro idioma se muestra el español. Para comprobar que los 4 idiomas tienen las mismas claves hay un script
de ejemplo en la sección «Comprobaciones».

Para añadir una página nueva: crea `src/app/[lang]/<ruta>/page.jsx` (copia una existente), y sus textos en un
área nueva (regístrala en `src/i18n/loaders.js`).

### Propiedades (título y descripciones)

Se guardan por idioma en la base de datos: los campos de siempre (`title`, `shortDescription`,
`description`) son el **texto base en español**, y `translations.{en,fr,de}` guarda las demás versiones.
No hace falta migrar nada: las propiedades existentes siguen funcionando y, mientras una traducción esté
vacía, se muestra el español. En el panel de administración (crear y editar propiedad) hay una sección
«Traducciones» con pestañas EN / FR / DE.

### Lo que NO está traducido
- Panel de administración y panel de usuario (siguen en español).
- Mensajes que devuelve el backend (por ejemplo errores de login), correos que envía el backend
  (`src/libs/mailing.js`) y el PDF de reserva: salen en español.

## Diseño
- **Color de marca**: `#11819c`, definido una sola vez en `src/app/globals.css` (`--brand`, `--brand-dark`, `--brand-soft`)
  y usado como `bg-brand`, `text-brand`, etc. Para cambiarlo, edita esas 3 variables.
- **Ficha de propiedad**: slider (foto grande, miniaturas, flechas, deslizar con el dedo, teclado ← → Esc, contador,
  clic = pantalla completa). Componente `src/components/PropertyImages.jsx`, sin librerías.
- Panel de administración y de usuario conservan su diseño.

## Puesta en marcha
Requiere Node 20.9 o superior (recomendado Node 22 LTS).

```bash
cd estrella-next
cp .env.example .env.production      # ajusta NEXT_PUBLIC_SITE_URL y BACKEND_URL
npm install
npm run build                        # BACKEND_URL debe estar definida AQUÍ también
npm start                            # puerto 3000
```

Arranca también el backend (`npm start` en la raíz, puerto 4000). **Next.js es el punto de entrada público**:
tu proxy (nginx, etc.) debe apuntar al puerto 3000. Next reenvía `/api/*` al backend, así las cookies de sesión
funcionan en el mismo dominio.

```bash
pm2 start npm --name estrella-api -- start
pm2 start npm --name estrella-web --prefix estrella-next -- start
```

En la raíz, `jsonwebtoken` pasa a `^9.0.3` (corrige el error `SlowBuffer` de Node 25 y una vulnerabilidad de `jws`):
ejecuta `npm install` en la raíz para actualizar el `package-lock.json`.

## Pasos posteriores recomendados
1. **Dominio con HTTPS** (la IP directa penaliza el SEO) y ponerlo en `NEXT_PUBLIC_SITE_URL`.
2. Dar de alta el sitio en Google Search Console y enviar `https://tu-dominio/sitemap.xml`.
3. **Revisar con un jurista los textos legales** (ver «Avisos»).
4. Rellenar las traducciones EN/FR/DE de cada propiedad en el panel de administración.
5. **Seguridad del backend** (independiente de la migración): las rutas de propiedades, reservas y `GET /api/users`
   no comprueban autenticación, y `GET /api/houses/all-houses` devuelve el propietario (email, teléfono, hash de
   contraseña) y las reservas. El front nuevo solo usa campos públicos, pero la API sigue abierta.

## Avisos sobre las traducciones
Las traducciones se redactaron con ayuda de IA y **no han sido revisadas por una persona nativa**. Conviene que
alguien las lea, sobre todo la portada y las condiciones. En los textos legales (`legal`) además:
- Cláusula 6 (cancelación): el original mezcla en un párrafo la tabla de tarifas y una frase mal construida;
  el sentido es ambiguo en los 4 idiomas.
- Cláusula 5: dice «posteriores al viaje» (probablemente «anteriores»). Cláusula 10: menciona «Estepona Villas»
  (parece copiada de otra empresa). Cláusula 3: habla de libras esterlinas.
- Cláusulas 36–37 (fuerza mayor, jurisdicción exclusiva): pueden ser abusivas frente a consumidores.
- La política de privacidad es muy breve: no identifica al responsable ni los derechos del interesado (RGPD),
  y remite a una «Política de Cookies» que quizá no existe.
Se tradujeron fielmente, sin corregir el original.

Erratas del texto español original (se respetaron): «Impresindibles», «Picina», «húespedes», «Requiered»,
«Viejeros», «TODO: descripcion de los trabajadores…» (visible en «Acerca de»), entre otras. Si las corriges en
`es.js`, corrige también las traducciones si el texto cambia de sentido.

## Estructura respecto al proyecto anterior
| Antes (Vite) | Ahora (Next) |
|---|---|
| `main.jsx` + `App.jsx` | `src/app/[lang]/layout.jsx` + `providers.jsx` |
| `<Routes>` de react-router | carpetas `src/app/[lang]/**/page.jsx` |
| `src/pages/*` | `src/views/*` |
| `react-router-dom` | `src/lib/router.jsx` (misma API; añade el idioma solo) |
| `src/assets/*` | `public/assets/*` |
| `VITE_BASE_URL` | `/api` (reescritura en `next.config.mjs`) |
| `index.html` (Weglot, fuentes) | `layout.jsx` |

## No verificado
El entorno de desarrollo no tenía acceso a npm, así que **no se ha ejecutado `next build`** ni se ha probado en
un navegador. Se comprobó: sintaxis de los archivos, resolución de imports, dependencias, igualdad de claves
en los 4 idiomas, y un renderizado de servidor de prueba (sin Next) con 83 comprobaciones: contenido en el HTML
de cada idioma, enlaces con prefijo, selector de idioma, títulos de propiedades traducidos, metadatos y hreflang,
JSON-LD, sitemap, robots, redirecciones del proxy y ausencia de datos privados.
Tras el primer `npm run build`, revisa `view-source:` de `/es`, `/fr` y una propiedad, y prueba: cambiar de idioma,
abrir los textos legales, el formulario de reserva (selector de fechas y teléfono) y el panel de administración.
Las librerías se actualizaron (React 19, Headless UI 2, react-datepicker 8, sonner 2): revisa modales y fechas.
