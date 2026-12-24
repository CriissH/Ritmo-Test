import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_GPS_DISTANCE_FILTER_METERS,
  STALE_SPEED_AFTER_MS,
  getDisplayedSpeedKmh,
  getDistanceFilterMeters,
  getTrackingNotificationText,
  isFatalGpsError,
  toWebError,
  toWebPosition,
} from '../gps-position.js';

test('el filtro de distancia depende de la actividad y nunca baja del ruido que ya descarta el algoritmo', () => {
  assert.equal(getDistanceFilterMeters('walking'), 5);
  assert.equal(getDistanceFilterMeters('running'), 5);
  assert.equal(getDistanceFilterMeters('cycling'), 10);
  assert.equal(getDistanceFilterMeters('otra'), DEFAULT_GPS_DISTANCE_FILTER_METERS);
  // calculateGpsSegment descarta todo movimiento menor a 3 m: pedir lecturas más juntas solo gastaría batería.
  for (const activity of ['walking', 'running', 'cycling']) assert.ok(getDistanceFilterMeters(activity) >= 3);
});

test('la notificación nombra la actividad en curso', () => {
  assert.equal(getTrackingNotificationText('running').title, 'Ritmo · Trote en curso');
  assert.equal(getTrackingNotificationText('walking').title, 'Ritmo · Caminata en curso');
  assert.equal(getTrackingNotificationText('cycling').title, 'Ritmo · Ciclismo en curso');
  assert.equal(getTrackingNotificationText('x').title, 'Ritmo · Actividad en curso');
  assert.match(getTrackingNotificationText('running').message, /Registrando tu recorrido/);
});

test('convierte una lectura nativa al formato del navegador', () => {
  const position = toWebPosition({ latitude: -34.6, longitude: -59.4, accuracy: 8, altitude: 12, bearing: 90, speed: 3.2, time: 1700000000000 });
  assert.deepEqual(position, {
    coords: { latitude: -34.6, longitude: -59.4, accuracy: 8, altitude: 12, heading: 90, speed: 3.2 },
    timestamp: 1700000000000,
  });
});

test('una lectura nativa sin rumbo, velocidad ni hora no inventa valores', () => {
  const position = toWebPosition({ latitude: 1, longitude: 2, accuracy: 3, bearing: null, speed: null, time: null });
  assert.equal(position.coords.heading, null);
  assert.equal(position.coords.speed, null);
  assert.ok(Number.isFinite(position.timestamp), 'usa la hora actual si falta');
});

test('traduce los errores nativos y distingue los que cortan el recorrido', () => {
  assert.equal(toWebError({ code: 'NOT_AUTHORIZED' }).code, 1);
  assert.equal(toWebError({ code: 'ALGO_MAS', message: 'x' }).code, 2);
  assert.equal(toWebError(undefined).code, 2);
  assert.equal(isFatalGpsError({ code: 1 }), true);   // permiso denegado
  assert.equal(isFatalGpsError({ code: 2 }), false);  // señal no disponible
  assert.equal(isFatalGpsError({ code: 3 }), false);  // tiempo agotado
  assert.equal(isFatalGpsError(undefined), false);
});

test('la velocidad actual pasa a 0 si hace rato que no llegan lecturas mientras se registra', () => {
  const now = 1_000_000;
  const base = { currentSpeedKmh: 8, started: true, paused: false, lastFixAt: now - 2000 };
  assert.equal(getDisplayedSpeedKmh(base, now), 8);
  assert.equal(getDisplayedSpeedKmh({ ...base, lastFixAt: now - STALE_SPEED_AFTER_MS - 1 }, now), 0);
  assert.equal(getDisplayedSpeedKmh({ ...base, paused: true, lastFixAt: now - 60_000 }, now), 8, 'en pausa no se toca');
  assert.equal(getDisplayedSpeedKmh({ ...base, started: false, lastFixAt: now - 60_000 }, now), 8);
  assert.equal(getDisplayedSpeedKmh({ ...base, lastFixAt: null }, now), 8);
  assert.equal(getDisplayedSpeedKmh({ currentSpeedKmh: null, started: true, paused: false, lastFixAt: 0 }, now), null);
  assert.equal(getDisplayedSpeedKmh(), null);
});
