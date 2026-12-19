# Todo App — Web

Interfaz de la app de tareas: registro con verificación por email, login con sesión renovable, y gestión de tareas por usuario.
**Angular 21 · TypeScript · Lucide icons** — API: repositorio `todo-app-demo`.

## Desarrollo
```bash
npm install
npm start          # http://localhost:4200 (usa la API en http://localhost:9090)
npm test           # tests unitarios (vitest)
```
En desarrollo la URL de la API sale de `src/environments/environment.development.ts`.

## Producción (Vercel)
La URL de la API **no está en el código**: `npm run build` ejecuta `scripts/set-env.mjs`, que genera `environment.ts` a partir de la variable `API_URL`
y falla si falta o no es una URL `https` válida.

1. Importa este repositorio en Vercel y fija **Production Branch = `main`**.
2. En *Settings → Environment Variables* crea `API_URL` (por ejemplo `https://api.tu-dominio.com`, sin barra final) para Production y Preview.
3. El resto lo define `vercel.json`: comando `npm run build`, carpeta `dist/todo-app-web/browser` y reescritura a `index.html` para las rutas de la SPA.
4. Añade el dominio de Vercel a `CORS_ALLOWED_ORIGINS` en la API y reiníciala.

Probar el build de producción en local: `API_URL=http://localhost:9090 npm run build`
(regenera `src/environments/environment.ts`; descarta ese cambio con `git checkout src/environments/environment.ts`).
