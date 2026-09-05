# MyFive local

## Entrega para Git — 4 de septiembre de 2026

Este ZIP contiene la versión local actual, no la demo ngrok ni una copia sin adaptar de Sites. Descomprime y usa la carpeta que contiene este README como raíz del repositorio. Incluye los archivos ocultos (.gitignore, plantillas y configuraciones).

Para un repositorio nuevo: `git init`, `git add .`, revisar `git status` y `git commit -m "Initial MyFive local"`. Luego agregar el remoto que elijas y hacer push. Si ya clonaste un repositorio, copiar aquí el contenido y omitir git init. No se ha creado ni publicado ningún remoto automáticamente.

No se incluyen node_modules, dist, cachés, historial Git, claves reales ni la base local de desarrollo. Tu amigo creará una base nueva con `npm run db:local`. Sí se incluyen el esquema y las migraciones. Antes del commit, comprobar que no se agreguen .dev.vars o .wrangler.

Último ajuste de marca incluido: Five es la palabra inicial y tiene 15 de 29 entradas en la selección aleatoria; los otros 14 idiomas tienen una cada uno. Ya no se prioriza el idioma del navegador.

Proyecto completo de Sites adaptado para desarrollo en esta computadora. Conserva APIs, SQL, editores y búsqueda real; no usa localStorage como base de datos. El original y los ZIP no se modificaron.

## Arranque (Node 24)

```sh
npm ci
npm run db:local
npm run dev
```

Abrir http://127.0.0.1:4300. El botón de la portada activa un perfil fijo de desarrollo. No hay cuenta ChatGPT ni contraseña: todos los navegadores de esta copia usan el mismo usuario de prueba. La base D1/SQLite emulada queda en .wrangler/state y persiste al reiniciar. No borrar esa carpeta si quieres conservar los favoritos. Las migraciones se ejecutan con --local, sin tocar una base remota.

En esta computadora también puedes ejecutar `powershell -ExecutionPolicy Bypass -File .\iniciar-local.ps1`: usa Node 24 de Codex si tu Node predeterminado es antiguo. No arrancar otra instancia si ya está abierto el puerto 4300. Ctrl+C detiene el servidor sin borrar la base. Se guardó un perfil local con los valores iniciales para verificar la persistencia.

`npm test` ejecuta las pruebas originales. `npm run build` comprueba la compilación. La identidad de prueba solo existe en desarrollo; el build no permite iniciar esa sesión. No publicar esta copia ni pasarla por ngrok hasta implementar autenticación real.

## Conectar películas

Copiar .dev.vars.example a .dev.vars, pegar TMDB_READ_ACCESS_TOKEN y reiniciar desarrollo. El archivo real está ignorado por Git. No hay claves reales en esta entrega. Steam usa consultas públicas; no requiere configurar su clave para buscar juegos.

## Qué se cambió

- vite.config.ts ya no carga el plugin Sites ni su ID: usa wrangler.jsonc con DB local.
- app/chatgpt-auth.ts conserva el nombre para no rehacer los consumidores, pero ahora verifica una cookie de prueba, modo desarrollo y host local; ignora las cabeceras de identidad de Sites.
- /local-session entra/sale de ese perfil, con cookie HttpOnly/SameSite y restricciones locales. No es autenticación de producción.
- La franja inferior identifica el modo local y permite salir.
- Se mantiene el esquema original: profiles y movie_fives. Se incluyen sus migraciones.

.openai/hosting.json se conserva como referencia del origen y no se consume en la configuración local. No usarlo para desplegar. LEEME-ENTREGA.md describe el código original; este README tiene prioridad para el arranque de esta copia.

## Próximos pasos, por configurar juntos

1. Token TMDB para películas y tráileres reales.
2. Decidir usuarios/login propios y permisos, reemplazando el perfil fijo.
3. Elegir base y hosting definitivos. D1 local no importa los datos alojados en Sites.
4. Más adelante: comparación, categorías nuevas y ranking global; todavía no están implementados.

No se subió ni desplegó nada. El servidor se limita a 127.0.0.1:4300. Si Node predeterminado es anterior a 24, usar Node 24 antes de ejecutar los comandos.
