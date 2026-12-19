// Genera src/environments/environment.ts (build de producción) a partir de la variable API_URL.
// En Vercel se define en Settings > Environment Variables. Así la URL de la API no vive en el código.
import { writeFileSync } from 'node:fs';

const raw = (process.env.API_URL ?? '').trim().replace(/\/+$/, '');

// Solo https (o http://localhost para probar un build de producción en local). Sin ruta, sin credenciales.
const valid = /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(raw) || /^http:\/\/localhost(:\d+)?$/i.test(raw);
if (!valid) {
  console.error(
    `API_URL no es válida: "${raw}".\n` +
      'Define API_URL con la URL base de la API, por ejemplo https://api.tu-dominio.com (sin barra final ni ruta).',
  );
  process.exit(1);
}

writeFileSync(
  new URL('../src/environments/environment.ts', import.meta.url),
  `// Archivo generado por scripts/set-env.mjs durante "npm run build". No editar a mano.\n` +
    `export const environment = {\n  production: true,\n  apiUrl: '${raw}',\n};\n`,
);
console.log(`environment.ts generado con apiUrl=${raw}`);
