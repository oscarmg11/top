# MyFive completo — código original de Sites

Esta entrega reemplaza al ZIP de la demo como base para continuar el producto. Contiene todos los archivos versionados del checkout original, sin sustituir APIs por localStorage ni recortar el catálogo de películas. Referencia de origen: commit f6672d26b682880a2cfcab9b76542c9f0b753e20, exportado el 4 de septiembre de 2026. Se añaden únicamente esta guía y una excepción de gitignore para la plantilla de variables.

## La idea

Una página donde puedas poner tus cinco favoritos de lo que sea: juegos, películas, canciones y más categorías. En tu perfil se verían tus Five hacia abajo, con el número uno en grande y los otros cuatro debajo. Compartir tu perfil, entrar al de alguien y comparar en qué coinciden sería la parte social. Las reseñas quedan como algo secundario. Lema: «Tus cinco favoritos de lo que sea. Un perfil para compartirlos».

## Qué contiene

- Interfaz completa original, navegación, portada, editores y perfiles por slug.
- APIs reales de juegos, películas, perfil y Five de películas.
- Búsqueda TMDB con póster, fondo y tráiler oficial; selección automática de tráileres Steam y YouTube.
- Persistencia real mediante SQL y binding D1: no es la simulación del ZIP anterior.
- Esquema Drizzle, dos migraciones SQL, configuraciones, lockfile, componentes UI, recursos públicos y pruebas originales.
- .env.example con nombres de variables, sin valores reales. No se localizaron archivos locales con las claves.

No contiene datos exportados de la base alojada, node_modules, compilados, historial Git ni credenciales de publicación. Copiar el código no copia los usuarios ni sus favoritos guardados. El proyecto conserva dependencias de Sites y **todavía no está migrado a un backend independiente**.

## Mapa del código

| Archivo/carpeta | Qué hace |
| --- | --- |
| app/page.tsx | Página de juegos; consulta perfil propio y detalles, muestra banner y tarjetas. |
| app/Welcome.tsx, app/bienvenida/page.tsx | Portada y acceso al login. |
| app/AnimatedBrand.tsx | Logo Five en 15 idiomas; esta versión original conserva intervalo de 3 s. El cambio a 1.5 s se hizo solo en la demo. |
| app/FavoriteBanner.tsx | Banner, hover de 1.5 s y reproducción YouTube/Steam/HLS. |
| app/SiteNav.tsx | Navegación compartida y menú de categorías. |
| app/editor/ | Editor de perfil/juegos, selector con miniaturas y entrada al editor de películas. |
| app/movies/ | Vista y editor de películas; incluye reseña básica y crédito TMDB. |
| app/u/[slug]/ | Rutas de perfiles guardados y categoría películas. |
| app/Review.tsx | Render de formato básico, no Markdown completo. |
| app/admin/page.tsx | Pantalla informativa de configuración; no guarda claves ni implementa una contraseña admin independiente. |
| app/chatgpt-auth.ts | Obtiene identidad de cabeceras confiadas de Sites y redirige al login de ChatGPT. Principal punto a sustituir. |
| app/api/profile/route.ts | GET/PUT de perfil propio y juegos; SQL ligado a userId autenticado. |
| app/api/movie-five/route.ts | Lee Five propio o por slug y guarda películas del usuario autenticado. |
| app/api/games/route.ts | Consulta Steam y devuelve nombres, imágenes y tráileres. |
| app/api/movies/route.ts | Consulta TMDB con token de servidor; prueba videos es-MX, es-ES y en-US. |
| db/index.ts | Devuelve env.DB de cloudflare:workers; usa API D1 prepare/bind/first/run. |
| db/schema.ts | Define tablas profiles y movie_fives con Drizzle. |
| drizzle/ | Migraciones y metadatos del esquema. |
| db/env.d.ts | Tipos de bindings/variables del Worker. |
| lib/ | Validación/selección de tráileres, URL de YouTube y utilidades CSS. |
| components/ui/, hooks/ | Componentes reutilizables del starter, conservados completos. |
| app/globals.css, public/ | Estilos y recursos, incluida la imagen del prototipo. |
| vite.config.ts | Vinext, plugin Sites, plugin Cloudflare y binding D1 local. |
| .openai/hosting.json | Identificador del sitio original y binding lógico DB; no es una clave. No usarlo para publicar accidentalmente sobre el sitio original. |

## Preparación local

Usar Node 24 y npm. Mantener package.json y package-lock.json juntos.

```sh
npm ci
npm run dev
```

El comando de desarrollo es Vinext, no el servidor simple de la demo. Abre la URL que imprima. Para compilar: `npm run build`. El script `npm start` usa Wrangler con dist/server/wrangler.json y requiere un build previo. Puede requerir configuración local adicional de bindings/variables. **Que compile no significa que haya login propio ni una base inicializada.**

Pruebas originales, desde la raíz:

```sh
node tests/games.test.mjs
node tests/home.test.mjs
node tests/movies.test.mjs
node tests/navigation.test.mjs
```

Son comprobaciones unitarias/de fuente con dependencias simuladas; no prueban una migración de producción ni una base real. El paquete no agrega un script de test nuevo ni cambia la lógica existente.

## Base de datos: qué está hecho y qué falta conectar

La base actual es SQLite/D1, NO Postgres ni MySQL. Tablas:

- profiles: user_id PK, slug único, display_name, bio, featured_app_id, trailer_url, games_json, review_title, review_markdown, updated_at.
- movie_fives: user_id PK, movies_json, review_title, review_markdown, updated_at.

Los Five se guardan como arrays JSON ordenados; el primer ID es el banner. No hay una tabla genérica de categorías ni usuarios/passwords. Las tablas no definen una relación de clave foránea entre ellas. El user_id procede de la identidad de Sites.

Migraciones, en orden: drizzle/0000_glossy_karen_page.sql y drizzle/0001_open_spitfire.sql. `npm run db:generate` genera migraciones al modificar el esquema: **no las aplica ni exporta datos**. Antes de ejecutarlas contra una base existente, revisar esquema y hacer respaldo. Aplicarlas usando la herramienta del destino elegido.

Para continuar con D1: configurar una base propia y el binding DB. El UUID placeholder de vite.config.ts no identifica la base alojada real. Para SQLite en otro runtime: sustituir db/index.ts y adaptar el contrato prepare/bind/first/run. Para Postgres/MySQL: además adaptar esquema, placeholders y SQL de los handlers/páginas; no basta pegar una DATABASE_URL.

Buscar todos los consumidores de getDb antes de cambiarlo: también hay consultas en páginas de perfiles, no solo en app/api.

## Login independiente: obligatorio antes de exponerlo

app/chatgpt-auth.ts confía en cabeceras oai-authenticated-user-*. En Sites las proporciona su infraestructura. **Fuera de esa infraestructura no son autenticación segura: un cliente puede inventarlas.** No publicar este código sin reemplazar esa confianza por sesiones verificadas del backend/proveedor de identidad. No simular la identidad con cabeceras públicas ni quitar las comprobaciones para que parezca funcionar.

Reemplazar getChatGPTUser/requireChatGPTUser conservando un ID estable por usuario; cambiar enlaces /signin-with-chatgpt y /signout-with-chatgpt donde aparezcan. La edición debe seguir limitada en el servidor al dueño del perfil. Si se migran datos existentes, hace falta mapear IDs de Sites a los de las nuevas cuentas.

## Claves e integraciones

TMDB_READ_ACCESS_TOKEN sí es leído por app/api/movies/route.ts mediante env del Worker. STEAM_API_KEY figura en la plantilla y pantalla admin; comprobar su uso efectivo en los handlers, no asumir que todos los endpoints Steam requieren esa clave. Esta versión consulta datos públicos de tienda.

No se incluyeron valores reales: no estaban en el checkout. El propietario puede entregar sus claves de prueba por separado. Configurarlas como secretos del servidor elegido, nunca dentro de componentes frontend ni con prefijo VITE_/NEXT_PUBLIC_. Copiar .env.example y rellenarlo no crea por sí solo las conexiones en otro runtime.

## Pasarlo a Git

Crear/clonar el repositorio que quiera el propietario y copiar dentro el contenido de esta carpeta, incluidos los dotfiles. Si la carpeta aún no pertenece a un repo: git init. Después git add ., revisar git status y hacer commit. Agregar el remoto elegido y push. No se ha subido a ningún remoto con esta entrega.

Antes de publicar, revisar .openai/hosting.json: conserva el ID del sitio original para fidelidad del archivo, pero no se debe reutilizar para desplegar un proyecto ajeno. No contiene una credencial. El nuevo despliegue independiente deberá reemplazar la configuración específica de Sites por la de su destino.

## Pendientes y límites conocidos

Comparación animada, top global de todos los usuarios, fondo de portada con ranking global, canciones y categorías ilimitadas son ideas, no funcionalidades terminadas. También falta un sistema de cuentas propio y subida de medios de usuarios. Las reseñas aún están presentes en la interfaz.

Antes de producción revisar validaciones y errores: el guardado de juegos no tiene la misma validación estricta de IDs distintos/positivos que películas, y trata cualquier error de guardado como conflicto de slug. La API de búsqueda TMDB requiere identidad incluso si se usa desde una vista de perfil. Son puntos a revisar durante la migración, no correcciones hechas en esta exportación.

No se cambiaron diseño, modelo de datos ni autenticación al empaquetar. Ponytail se usó para entregar el código completo existente y documentar los puntos de adaptación, sin introducir una segunda arquitectura. Revisar permisos y atribuciones de carteles, imágenes y videos antes de publicación; disponibilidad en API no equivale a cesión de derechos.
