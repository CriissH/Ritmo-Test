/*
 * Lógica pura para editar rutas planificadas ya guardadas.
 *
 * Regla central: editar una ruta NUNCA debe cambiar lo que ya pasó. Las actividades guardan su propia
 * distancia GPS y solo apuntan a la ruta por id, pero el mapa del historial dibuja el plan punteado de
 * esa ruta. Para que una actividad vieja siga mostrando el plan con el que salió, la ruta conserva sus
 * versiones anteriores (`revisions`), cada una con la fecha en que fue reemplazada. Ninguna actividad
 * se modifica: se resuelve qué versión estaba vigente en el momento en que se hizo.
 */

export const LOOP_STOP_LABEL = 'Regreso al inicio';
export const DESTINATION_STOP_LABEL = 'Destino';

const isPoint = (point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]);
const clonePoint = (point) => [point[0], point[1]];

/**
 * Reconstruye origen, referencias, destino y "circuito cerrado" a partir de las paradas guardadas.
 * Las paradas se guardan como [Inicio, Referencia 1..n, Destino?, "Regreso al inicio"?].
 * Si la ruta no tiene paradas utilizables (rutas muy viejas), usa el primer y el último punto del trazado.
 */
export function getPlannerStateFromRoute(route) {
  const stops = (Array.isArray(route?.stops) ? route.stops : []).filter((stop) => isPoint(stop?.point));
  if (stops.length >= 2) {
    const loop = stops[stops.length - 1].label === LOOP_STOP_LABEL;
    const body = loop ? stops.slice(0, -1) : [...stops];
    const origin = clonePoint(body[0].point);
    let destination = null;
    if (body.length > 1 && body[body.length - 1].label === DESTINATION_STOP_LABEL) {
      destination = clonePoint(body.pop().point);
    }
    return { origin, waypoints: body.slice(1).map((stop) => clonePoint(stop.point)), destination, loop };
  }
  const points = (Array.isArray(route?.points) ? route.points : []).filter(isPoint);
  if (points.length >= 2) {
    return { origin: clonePoint(points[0]), waypoints: [], destination: clonePoint(points[points.length - 1]), loop: false };
  }
  return { origin: null, waypoints: [], destination: null, loop: false };
}

/** Devuelve lo que cambia en el planificador al mover el punto `target` ({kind, index}) a `point`. */
export function replaceStreetPoint(planner, target, point) {
  const next = clonePoint(point);
  if (target?.kind === 'origin') return { origin: next, waypoints: [...planner.waypoints], destination: planner.destination };
  if (target?.kind === 'destination') return { origin: planner.origin, waypoints: [...planner.waypoints], destination: next };
  if (target?.kind === 'waypoint' && target.index >= 0 && target.index < planner.waypoints.length) {
    const waypoints = [...planner.waypoints];
    waypoints[target.index] = next;
    return { origin: planner.origin, waypoints, destination: planner.destination };
  }
  return { origin: planner.origin, waypoints: [...planner.waypoints], destination: planner.destination };
}

export function removeWaypoint(waypoints, index) {
  return waypoints.filter((_, position) => position !== index);
}

/** Sube (-1) o baja (+1) una referencia. Si no se puede mover, devuelve la misma lista. */
export function moveWaypoint(waypoints, index, direction) {
  const target = index + direction;
  if (index < 0 || index >= waypoints.length || target < 0 || target >= waypoints.length) return [...waypoints];
  const next = [...waypoints];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

// Compara el recorrido por contenido: el orden de las claves de cada parada no cuenta.
const geometryKey = (source) => JSON.stringify([
  (source.points || []).map((point) => [point[0], point[1]]),
  (source.stops || []).map((stop) => [stop.point?.[0], stop.point?.[1], stop.type, stop.label]),
  source.distanceKm,
]);

function snapshotRoute(route, replacedAt) {
  return {
    replacedAt,
    name: route.name,
    mode: route.mode,
    activity: route.activity,
    points: route.points,
    distanceKm: route.distanceKm,
    durationSeconds: route.durationSeconds ?? null,
    stops: route.stops || [],
    instructions: route.instructions || [],
  };
}

/**
 * Aplica los cambios a una ruta y devuelve la ruta nueva (sin mutar nada de lo recibido).
 * Si el recorrido cambió y hay actividades hechas con la ruta que todavía no tienen versión propia,
 * guarda la versión anterior para que esas actividades sigan viéndola.
 */
export function commitRouteEdit(route, changes, activities, now) {
  const revisions = Array.isArray(route.revisions) ? route.revisions : [];
  const geometryChanged = geometryKey(route) !== geometryKey({ ...route, ...changes });
  const lastBoundary = revisions.reduce((latest, revision) => (revision.replacedAt > latest ? revision.replacedAt : latest), '');
  const hasUnversionedActivities = (activities || []).some((activity) => (
    activity?.plannedRouteId === route.id && String(activity.createdAt || '') > lastBoundary
  ));
  const nextRevisions = geometryChanged && hasUnversionedActivities
    ? [...revisions, snapshotRoute(route, now)]
    : revisions;
  return { ...route, ...changes, id: route.id, createdAt: route.createdAt, revisions: nextRevisions, updatedAt: now };
}

/**
 * Versión de la ruta que estaba vigente en `timestamp` (normalmente el createdAt de una actividad).
 * Devuelve la ruta actual si ninguna versión anterior aplica, o null si la ruta ya no existe.
 */
export function resolveRouteVersionAt(route, timestamp) {
  if (!route) return null;
  const moment = String(timestamp || '');
  if (!moment) return route;
  const revision = (Array.isArray(route.revisions) ? route.revisions : [])
    .filter((item) => item.replacedAt > moment)
    .sort((a, b) => a.replacedAt.localeCompare(b.replacedAt))[0];
  return revision || route;
}
