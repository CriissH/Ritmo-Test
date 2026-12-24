import assert from 'node:assert/strict';
import test from 'node:test';
import {
  commitRouteEdit,
  getPlannerStateFromRoute,
  moveWaypoint,
  removeWaypoint,
  replaceStreetPoint,
  resolveRouteVersionAt,
} from '../planned-route-edit.js';

const deepFreeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
};

const stop = (label, point, type = 'break') => ({ label, point, type });
const A = [-34.65, -59.43];
const B = [-34.66, -59.44];
const C = [-34.67, -59.45];
const D = [-34.68, -59.46];

const makeRoute = (overrides = {}) => ({
  id: 'route-1',
  name: 'Vuelta',
  mode: 'streets',
  activity: 'walking',
  activityScope: 'activity',
  points: [A, B, C],
  distanceKm: 5,
  durationSeconds: 3600,
  stops: [stop('Inicio', A), stop('Referencia 1', B, 'through'), stop('Destino', C)],
  instructions: [],
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
  ...overrides,
});

const makeActivity = (id, createdAt, overrides = {}) => ({
  id, type: 'walking', distanceKm: 5.2, durationSeconds: 3500, plannedRouteId: 'route-1', plannedRouteName: 'Vuelta', createdAt, updatedAt: createdAt, ...overrides,
});

test('reconstruye inicio, referencias y destino desde las paradas guardadas', () => {
  const state = getPlannerStateFromRoute(makeRoute());
  assert.deepEqual(state, { origin: A, waypoints: [B], destination: C, loop: false });
});

test('reconoce un circuito cerrado con y sin destino', () => {
  const sinDestino = makeRoute({ stops: [stop('Inicio', A), stop('Referencia 1', B, 'through'), stop('Referencia 2', C, 'through'), stop('Regreso al inicio', A)] });
  assert.deepEqual(getPlannerStateFromRoute(sinDestino), { origin: A, waypoints: [B, C], destination: null, loop: true });
  const conDestino = makeRoute({ stops: [stop('Inicio', A), stop('Referencia 1', B, 'through'), stop('Destino', C), stop('Regreso al inicio', A)] });
  assert.deepEqual(getPlannerStateFromRoute(conDestino), { origin: A, waypoints: [B], destination: C, loop: true });
});

test('una ruta sin paradas usa el primer y el último punto del trazado', () => {
  const state = getPlannerStateFromRoute(makeRoute({ stops: [] }));
  assert.deepEqual(state, { origin: A, waypoints: [], destination: C, loop: false });
  assert.deepEqual(getPlannerStateFromRoute({ points: [] }), { origin: null, waypoints: [], destination: null, loop: false });
});

test('mover, quitar y reordenar puntos no modifica lo recibido', () => {
  const planner = deepFreeze({ origin: A, waypoints: [B, C], destination: D });
  assert.deepEqual(replaceStreetPoint(planner, { kind: 'waypoint', index: 1 }, [1, 2]).waypoints, [B, [1, 2]]);
  assert.deepEqual(replaceStreetPoint(planner, { kind: 'origin' }, [1, 2]).origin, [1, 2]);
  assert.deepEqual(replaceStreetPoint(planner, { kind: 'destination' }, [1, 2]).destination, [1, 2]);
  assert.deepEqual(replaceStreetPoint(planner, { kind: 'waypoint', index: 9 }, [1, 2]).waypoints, [B, C]);
  assert.deepEqual(removeWaypoint(planner.waypoints, 0), [C]);
  assert.deepEqual(moveWaypoint(planner.waypoints, 0, 1), [C, B]);
  assert.deepEqual(moveWaypoint(planner.waypoints, 0, -1), [B, C]);
  assert.deepEqual(moveWaypoint(planner.waypoints, 1, 1), [B, C]);
});

test('editar la ruta no modifica ninguna actividad ni su distancia', () => {
  const route = deepFreeze(makeRoute());
  const activities = deepFreeze([makeActivity('a1', '2026-02-01T09:00:00.000Z'), makeActivity('a2', '2026-02-10T09:00:00.000Z')]);
  const before = JSON.stringify(activities);
  const edited = commitRouteEdit(route, { points: [A, D], distanceKm: 9.4, stops: [stop('Inicio', A), stop('Destino', D)] }, activities, '2026-03-01T12:00:00.000Z');
  assert.equal(edited.distanceKm, 9.4);
  assert.equal(JSON.stringify(activities), before);
  assert.deepEqual(activities.map((activity) => activity.distanceKm), [5.2, 5.2]);
});

test('guarda la versión anterior solo si hay actividades hechas con la ruta y el recorrido cambió', () => {
  const route = makeRoute();
  const changes = { points: [A, D], distanceKm: 9.4, stops: [stop('Inicio', A), stop('Destino', D)] };
  const now = '2026-03-01T12:00:00.000Z';
  const conActividad = commitRouteEdit(route, changes, [makeActivity('a1', '2026-02-01T09:00:00.000Z')], now);
  assert.equal(conActividad.revisions.length, 1);
  assert.equal(conActividad.revisions[0].distanceKm, 5);
  assert.deepEqual(conActividad.revisions[0].points, [A, B, C]);
  assert.equal(conActividad.revisions[0].replacedAt, now);

  assert.equal(commitRouteEdit(route, changes, [], now).revisions.length, 0);
  assert.equal(commitRouteEdit(route, changes, [makeActivity('x', '2026-02-01T09:00:00.000Z', { plannedRouteId: 'otra' })], now).revisions.length, 0);
  assert.equal(commitRouteEdit(route, { name: 'Otro nombre' }, [makeActivity('a1', '2026-02-01T09:00:00.000Z')], now).revisions.length, 0);
});

test('conserva id y fecha de creación, y actualiza updatedAt', () => {
  const route = makeRoute();
  const edited = commitRouteEdit(route, { name: 'Nuevo', id: 'intento-de-cambiar', createdAt: 'x' }, [], '2026-03-01T12:00:00.000Z');
  assert.equal(edited.id, 'route-1');
  assert.equal(edited.createdAt, route.createdAt);
  assert.equal(edited.updatedAt, '2026-03-01T12:00:00.000Z');
  assert.equal(edited.name, 'Nuevo');
});

test('cada actividad resuelve la versión vigente cuando se hizo', () => {
  const v1 = makeRoute();
  const t1 = '2026-03-01T12:00:00.000Z';
  const v2 = commitRouteEdit(v1, { points: [A, D], distanceKm: 9.4, stops: [stop('Inicio', A), stop('Destino', D)] }, [makeActivity('a1', '2026-02-01T09:00:00.000Z')], t1);
  const t2 = '2026-04-01T12:00:00.000Z';
  const activities = [makeActivity('a1', '2026-02-01T09:00:00.000Z'), makeActivity('a2', '2026-03-10T09:00:00.000Z')];
  const v3 = commitRouteEdit(v2, { points: [A, C, D], distanceKm: 12, stops: [stop('Inicio', A), stop('Destino', D)] }, activities, t2);

  assert.equal(v3.revisions.length, 2);
  assert.equal(resolveRouteVersionAt(v3, activities[0].createdAt).distanceKm, 5);
  assert.equal(resolveRouteVersionAt(v3, activities[1].createdAt).distanceKm, 9.4);
  assert.equal(resolveRouteVersionAt(v3, '2026-05-01T09:00:00.000Z').distanceKm, 12);
});

test('una segunda edición sin actividades nuevas no suma versiones', () => {
  const v1 = makeRoute();
  const a1 = makeActivity('a1', '2026-02-01T09:00:00.000Z');
  const v2 = commitRouteEdit(v1, { points: [A, D], distanceKm: 9.4, stops: [] }, [a1], '2026-03-01T12:00:00.000Z');
  const v3 = commitRouteEdit(v2, { points: [A, C], distanceKm: 7, stops: [] }, [a1], '2026-04-01T12:00:00.000Z');
  assert.equal(v3.revisions.length, 1);
  assert.equal(resolveRouteVersionAt(v3, a1.createdAt).distanceKm, 5);
});

test('las actividades hechas antes de existir las versiones también quedan protegidas', () => {
  const route = makeRoute({ revisions: undefined });
  const viejas = [makeActivity('a1', '2025-12-01T09:00:00.000Z'), makeActivity('a2', '2026-01-15T09:00:00.000Z')];
  const edited = commitRouteEdit(route, { points: [A, D], distanceKm: 9.4, stops: [] }, viejas, '2026-03-01T12:00:00.000Z');
  viejas.forEach((activity) => assert.equal(resolveRouteVersionAt(edited, activity.createdAt).distanceKm, 5));
});

test('resolver sin ruta o sin fecha no falla', () => {
  assert.equal(resolveRouteVersionAt(null, '2026-01-01T00:00:00.000Z'), null);
  const route = makeRoute();
  assert.equal(resolveRouteVersionAt(route, undefined), route);
});

test('un cambio que no toca el recorrido no cuenta aunque las paradas lleguen con otro orden de claves', () => {
  const route = makeRoute();
  const sameStops = route.stops.map(({ point, label, type }) => ({ type, label, point: [...point] }));
  const edited = commitRouteEdit(route, { name: 'Otro', points: route.points.map((point) => [...point]), stops: sameStops, distanceKm: route.distanceKm }, [makeActivity('a1', '2026-02-01T09:00:00.000Z')], '2026-03-01T12:00:00.000Z');
  assert.equal(edited.revisions.length, 0);
});
