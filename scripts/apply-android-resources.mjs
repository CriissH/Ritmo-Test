// Copia los recursos propios de Android (ícono y textos de la notificación de seguimiento) a la carpeta android/.
// android/ no se sube al repositorio y se regenera con `npx cap add android`, por eso viven en resources/android-nativo.
import { cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'resources', 'android-nativo', 'res');
const target = join(root, 'android', 'app', 'src', 'main', 'res');

if (!existsSync(join(root, 'android'))) {
  console.log('No existe la carpeta android/. Corré primero: npx cap add android');
  process.exit(0);
}
cpSync(source, target, { recursive: true });
console.log('Recursos de Android copiados: ícono y textos de la notificación de seguimiento.');
