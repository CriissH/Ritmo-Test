/*
 * Lógica pura del seguimiento GPS: no depende de Capacitor ni del navegador, así se puede probar sola.
 */

// Distancia mínima (metros) entre lecturas que entrega el GPS nativo. Es la principal palanca de batería:
// el algoritmo de distancia ya descarta todo movimiento menor a max(3 m, 35 % de la imprecisión),
// así que pedir lecturas más juntas solo gastaría batería y trabajo de la app sin mejorar el resultado.
export const GPS_DISTANCE_FILTER_METERS = { walking: 5, running: 5, cycling: 10 };
export const DEFAULT_GPS_DISTANCE_FILTER_METERS = 5;

// Con el filtro de distancia, quedarse quieto significa "no llegan lecturas". Pasado este tiempo sin
// lecturas, la velocidad actual se muestra en 0 en lugar de congelar el último valor.
export const STALE_SPEED_AFTER_MS = 12_000;

const ACTIVITY_NOTIFICATION_NAMES = { walking: 'Caminata', running: 'Trote', cycling: 'Ciclismo' };

export function getDistanceFilterMeters(activity) {
  return GPS_DISTANCE_FILTER_METERS[activity] ?? DEFAULT_GPS_DISTANCE_FILTER_METERS;
}

/** Texto de la notificación persistente que Android exige mientras la app registra en segundo plano. */
export function getTrackingNotificationText(activity) {
  const name = ACTIVITY_NOTIFICATION_NAMES[activity] || 'Actividad';
  return {
    title: `Ritmo · ${name} en curso`,
    message: 'Registrando tu recorrido con GPS. Tocá para volver a la app.',
  };
}

/** Convierte una lectura del plugin nativo al formato de `navigator.geolocation`, que ya usa la app. */
export function toWebPosition(location) {
  return {
    coords: {
      latitude: location?.latitude,
      longitude: location?.longitude,
      accuracy: location?.accuracy,
      altitude: location?.altitude ?? null,
      heading: location?.bearing ?? null,
      speed: location?.speed ?? null,
    },
    timestamp: Number.isFinite(location?.time) ? location.time : Date.now(),
  };
}

/** Convierte un error del plugin nativo al formato de `GeolocationPositionError` (1 = permiso, 2 = señal). */
export function toWebError(error) {
  const denied = error?.code === 'NOT_AUTHORIZED';
  return { code: denied ? 1 : 2, message: error?.message || (denied ? 'Permiso de ubicación denegado.' : 'Ubicación no disponible.') };
}

/** Un error de permiso corta el recorrido; los demás (señal, tiempo agotado) son temporales. */
export function isFatalGpsError(error) {
  return error?.code === 1;
}

/** Velocidad actual a mostrar: si hace rato que no llegan lecturas mientras se registra, el usuario está detenido. */
export function getDisplayedSpeedKmh({ currentSpeedKmh, started, paused, lastFixAt } = {}, now = Date.now()) {
  if (currentSpeedKmh == null) return null;
  if (started && !paused && Number.isFinite(lastFixAt) && now - lastFixAt > STALE_SPEED_AFTER_MS) return 0;
  return currentSpeedKmh;
}
