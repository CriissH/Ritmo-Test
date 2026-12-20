import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const server = {};
  const certificateAuthorityPath = fileURLToPath(new URL('./.local-ssl/root-ca.crt', import.meta.url));
  const certificateDownloadPlugin = {
    name: 'local-https-ca-download',
    apply: 'serve',
    configureServer(viteServer) {
      viteServer.middlewares.use('/local-https-ca.crt', (request, response, next) => {
        if (request.method !== 'GET') return next();
        if (!existsSync(certificateAuthorityPath)) {
          response.statusCode = 404;
          response.end('Run npm run setup:lan-https first.');
          return;
        }
        response.statusCode = 200;
        response.setHeader('Content-Type', 'application/x-x509-ca-cert');
        response.setHeader('Content-Disposition', 'attachment; filename="ritmo-local-ca.crt"');
        response.setHeader('Cache-Control', 'no-store');
        response.end(readFileSync(certificateAuthorityPath));
      });
    },
  };
  if (mode === 'lan-https') {
    const keyPath = fileURLToPath(new URL('./.local-ssl/server.key', import.meta.url));
    const certPath = fileURLToPath(new URL('./.local-ssl/server.crt', import.meta.url));
    if (!existsSync(keyPath) || !existsSync(certPath)) {
      throw new Error('Primero ejecutá npm run setup:lan-https para generar el certificado local.');
    }
    server.https = {
      key: readFileSync(keyPath),
      cert: readFileSync(certPath),
    };
  }

  return {
    server,
    plugins: [certificateDownloadPlugin],
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'app.js',
          chunkFileNames: 'chunks/[name].js',
          assetFileNames: (asset) => asset.name?.endsWith('.css') ? 'styles.css' : '[name][extname]',
        },
      },
    },
  };
});
