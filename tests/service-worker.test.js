import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const ORIGIN = 'https://ritmo.test';

class FakeRequest {
  constructor(url, options = {}) {
    this.url = new URL(url, ORIGIN).href;
    this.method = options.method || 'GET';
    this.mode = options.mode || 'no-cors';
    this.cache = options.cache || 'default';
  }
}
class FakeResponse {
  constructor(body, { ok = true } = {}) { this.body = body; this.ok = ok; }
  clone() { return new FakeResponse(this.body, { ok: this.ok }); }
}

// Entorno mínimo de service worker: caché, red y temporizadores controlados por el test.
function createWorker({ version = 'v1', network = () => Promise.reject(new Error('sin red')) } = {}) {
  const listeners = {};
  const stores = new Map();
  const timers = [];
  const fetches = [];
  const openStore = (name) => { if (!stores.has(name)) stores.set(name, new Map()); return stores.get(name); };
  const caches = {
    open: async (name) => {
      const store = openStore(name);
      return {
        put: async (request, response) => { store.set(request.url, response); },
        addAll: async (requests) => { for (const request of requests) store.set(new FakeRequest(request.url || request).url, new FakeResponse(`precache:${request.url}`)); },
      };
    },
    // La API real acepta tanto una petición como una dirección en texto.
    match: async (request) => {
      const url = typeof request === 'string' ? new URL(request, ORIGIN).href : request.url;
      for (const store of stores.values()) if (store.has(url)) return store.get(url);
      return undefined;
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
  };
  const self = {
    location: { origin: ORIGIN },
    clients: { claim: async () => {} },
    skipWaiting: async () => {},
    addEventListener: (type, handler) => { listeners[type] = handler; },
  };
  const sandbox = {
    self, caches, URL, Request: FakeRequest, Response: FakeResponse, Promise, Error,
    fetch: (request) => { fetches.push(request.url); return network(request); },
    setTimeout: (callback, ms) => { timers.push({ callback, ms, cleared: false }); return timers.length - 1; },
    clearTimeout: (id) => { if (timers[id]) timers[id].cleared = true; },
  };
  vm.createContext(sandbox);
  vm.runInContext(SOURCE.replace(/__BUILD_ID__/g, version), sandbox);

  const waited = [];
  return {
    stores, fetches, timers,
    install: async () => { await new Promise((resolve) => { listeners.install({ waitUntil: (p) => { waited.push(p); resolve(); } }); }); await waited.pop(); },
    activate: async () => { let promise; listeners.activate({ waitUntil: (p) => { promise = p; } }); await promise; },
    request: (url, options) => new FakeRequest(url, options),
    // devuelve null si el service worker no interviene (la petición sigue su curso normal)
    fetch: (request) => {
      let handled = null;
      listeners.fetch({ request, respondWith: (promise) => { handled = promise; } });
      return handled;
    },
    cacheOf: (version) => openStore(`entrenamiento-personal-shell-${version}`),
  };
}

test('public/sw.js conserva el marcador que reemplaza cada compilación', () => {
  assert.match(SOURCE, /entrenamiento-personal-shell-__BUILD_ID__/);
});

test('con conexión, el código de la app viene de la red y refresca la copia guardada', async () => {
  const worker = createWorker({ network: async () => new FakeResponse('app nueva') });
  worker.cacheOf('v1').set(worker.request('/app.js').url, new FakeResponse('app vieja'));
  const response = await worker.fetch(worker.request('/app.js'));
  assert.equal(response.body, 'app nueva', 'no se queda con la copia vieja');
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(worker.cacheOf('v1').get(worker.request('/app.js').url).body, 'app nueva');
});

test('la página (navegación) también va primero a la red', async () => {
  const worker = createWorker({ network: async () => new FakeResponse('html nuevo') });
  const response = await worker.fetch(worker.request('/', { mode: 'navigate' }));
  assert.equal(response.body, 'html nuevo');
});

test('sin conexión usa la copia guardada, y la navegación cae en index.html', async () => {
  const worker = createWorker();
  worker.cacheOf('v1').set(worker.request('/app.js').url, new FakeResponse('app guardada'));
  worker.cacheOf('v1').set(worker.request('/index.html').url, new FakeResponse('index guardado'));
  assert.equal((await worker.fetch(worker.request('/app.js'))).body, 'app guardada');
  assert.equal((await worker.fetch(worker.request('/ruta-inexistente', { mode: 'navigate' }))).body, 'index guardado');
});

test('sin conexión y sin copia guardada, falla en lugar de inventar una respuesta', async () => {
  const worker = createWorker();
  await assert.rejects(worker.fetch(worker.request('/styles.css')), /sin conexión/);
});

test('si la red tarda demasiado, responde con la copia guardada y deja la red actualizar el caché', async () => {
  let release;
  const worker = createWorker({ network: () => new Promise((resolve) => { release = resolve; }) });
  worker.cacheOf('v1').set(worker.request('/app.js').url, new FakeResponse('app guardada'));
  const pending = worker.fetch(worker.request('/app.js'));
  assert.equal(worker.timers[0].ms, 4000);
  worker.timers[0].callback();
  assert.equal((await pending).body, 'app guardada');
  release(new FakeResponse('app nueva tardía'));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(worker.cacheOf('v1').get(worker.request('/app.js').url).body, 'app nueva tardía', 'la próxima vez ya está al día');
});

test('los recursos pesados que no cambian (audio, imágenes) salen del caché sin tocar la red', async () => {
  const worker = createWorker({ network: async () => new FakeResponse('de la red') });
  worker.cacheOf('v1').set(worker.request('/silbato-inicio.mp3').url, new FakeResponse('audio guardado'));
  assert.equal((await worker.fetch(worker.request('/silbato-inicio.mp3'))).body, 'audio guardado');
  assert.deepEqual(worker.fetches, []);
  assert.equal((await worker.fetch(worker.request('/otro.png'))).body, 'de la red', 'si no está guardado, lo baja y lo guarda');
});

test('no interviene en pedidos que no son GET ni en otros dominios', () => {
  const worker = createWorker();
  assert.equal(worker.fetch(worker.request('/api', { method: 'POST' })), null);
  assert.equal(worker.fetch(worker.request('https://otro-sitio.com/app.js')), null);
});

test('al instalar pide los archivos saltándose la caché HTTP, y al activar borra solo las versiones viejas', async () => {
  const worker = createWorker({ version: 'nueva' });
  worker.stores.set('entrenamiento-personal-shell-vieja', new Map());
  worker.stores.set('otra-app-cache', new Map());
  await worker.install();
  assert.ok(worker.cacheOf('nueva').size > 5, 'precargó la app');
  await worker.activate();
  assert.deepEqual([...worker.stores.keys()].sort(), ['entrenamiento-personal-shell-nueva', 'otra-app-cache']);
});
