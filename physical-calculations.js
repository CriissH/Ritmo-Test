const EARTH_RADIUS_METERS = 6_371_000;
export const PHYSICAL_UNIT_LABELS = {
  reps: 'reps',
  seconds: 'seg',
  minutes: 'min',
  km: 'km',
  kg: 'kg',
};

const RPE_ACTIVITY_RANGES = [
  { minimum: 1, maximum: 2, activity: 'effort_recovery' },
  { minimum: 3, maximum: 4, activity: 'effort_fresh' },
  { minimum: 5, maximum: 6, activity: 'effort_solid' },
  { minimum: 7, maximum: 7, activity: 'effort_tempo' },
  { minimum: 8, maximum: 9, activity: 'effort_hard' },
  { minimum: 10, maximum: 10, activity: 'effort_wiped' },
];

/** Convierte una distancia GPS de metros a kilómetros. */
export function metersToKilometers(distanceMeters) {
  return distanceMeters / 1000;
}

/** Convierte milisegundos transcurridos a segundos. */
export function millisecondsToSeconds(milliseconds) {
  return milliseconds / 1000;
}

/** Convierte minutos a segundos. */
export function minutesToSeconds(minutes) {
  return minutes * 60;
}

/** Convierte milisegundos GPS al segundo entero más cercano para guardarlo. */
export function roundMillisecondsToSeconds(milliseconds) {
  return Math.round(millisecondsToSeconds(milliseconds));
}

/** Convierte minutos ingresados manualmente al segundo entero más cercano. */
export function roundMinutesToSeconds(minutes) {
  return Math.round(minutesToSeconds(minutes));
}

/** Redondea una distancia a la precisión guardada por la app: 0,001 km. */
export function roundDistanceKm(distanceKm) {
  return Number(Number(distanceKm).toFixed(3));
}

/** Suma el tiempo guardado y, si el cronómetro está corriendo, el tiempo desde su inicio. */
export function calculateElapsedDurationMs(elapsedMs, startedAt, now = Date.now()) {
  return elapsedMs + (startedAt ? now - startedAt : 0);
}

/** Convierte segundos de descanso a milisegundos sin admitir duraciones negativas. */
export function normalizeDurationSecondsToMs(seconds) {
  return Math.max(0, Number(seconds) || 0) * 1000;
}

/** Devuelve segundos enteros transcurridos, descartando milisegundos parciales. */
export function floorMillisecondsToSeconds(milliseconds) {
  return Math.floor(milliseconds / 1000);
}

/** Devuelve segundos enteros restantes, redondeando hacia arriba para el contador. */
export function ceilMillisecondsToSeconds(milliseconds) {
  return Math.ceil(milliseconds / 1000);
}

/** Convierte milisegundos transcurridos en segundos no negativos para un resultado. */
export function calculateNonnegativeElapsedSeconds(milliseconds) {
  return Math.max(0, millisecondsToSeconds(milliseconds));
}

/** Calcula cuánto queda de una fase cronometrada, sin valores negativos. */
export function calculateRemainingDurationMs(phaseDurationMs, elapsedMs) {
  return Math.max(0, phaseDurationMs - elapsedMs);
}

/** Acumula un tramo GPS aceptado sobre la distancia ya registrada. */
export function accumulateDistanceMeters(totalMeters, segmentMeters) {
  return totalMeters + segmentMeters;
}

/** Conserva la mayor velocidad válida observada hasta el momento. */
export function updateMaximumSpeedKmh(previousMaximum, currentSpeed) {
  return Math.max(previousMaximum, currentSpeed);
}

/**
 * Estima el esfuerzo de una rutina excluyendo las series de calentamiento.
 * Usa 60 % del RPE promedio + 40 % del RPE máximo, suma el bonus de volumen
 * (+0,5 entre 16 y 24 series; +1 desde 25), redondea y limita el valor a 1-10.
 */
export function calculateRoutineRpe(entries = []) {
  const effectiveEntries = entries.filter((entry) => entry?.category !== 'warmup');
  const rpeValues = effectiveEntries
    .map((entry) => Number(entry?.rpe))
    .filter((rpe) => Number.isFinite(rpe) && rpe >= 1 && rpe <= 10);
  const volumeBonus = effectiveEntries.length >= 25 ? 1 : effectiveEntries.length >= 16 ? 0.5 : 0;

  if (!rpeValues.length) {
    return {
      value: null,
      effectiveSetCount: effectiveEntries.length,
      scoredSetCount: 0,
      average: null,
      maximum: null,
      volumeBonus,
    };
  }

  const average = rpeValues.reduce((sum, rpe) => sum + rpe, 0) / rpeValues.length;
  const maximum = Math.max(...rpeValues);
  const weightedRpe = average * 0.6 + maximum * 0.4 + volumeBonus;

  return {
    value: Math.max(1, Math.min(10, Math.round(weightedRpe))),
    effectiveSetCount: effectiveEntries.length,
    scoredSetCount: rpeValues.length,
    average,
    maximum,
    volumeBonus,
  };
}

/** Asocia cada rango del RPE final (1-10) con la pose correspondiente del Fox Engine. */
export function routineRpeActivity(rpe) {
  const value = Number(rpe);
  return RPE_ACTIVITY_RANGES.find(({ minimum, maximum }) => value >= minimum && value <= maximum)?.activity || null;
}

/** Muestra una distancia en kilómetros con dos decimales. */
export function formatDistance(distanceKm) {
  return `${Number(distanceKm).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}

/** Muestra un resultado medido con su unidad y, si corresponde, un decimal. */
export function formatMeasurementValue(value, unit, withUnit = true) {
  const number = Number(value);
  const formatted = Number.isInteger(number)
    ? String(number)
    : number.toLocaleString('es-AR', { maximumFractionDigits: 1 });
  return withUnit ? `${formatted} ${PHYSICAL_UNIT_LABELS[unit] || unit}` : formatted;
}

/** Muestra segundos como horas:minutos:segundos o minutos:segundos. */
export function formatActivityDuration(seconds) {
  if (!Number.isFinite(Number(seconds))) return '';
  const total = Math.max(0, Math.floor(Number(seconds)));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = total % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
    : `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

/** Calcula el ritmo de trote o caminata en minutos por kilómetro. */
export function formatPace(distanceKm, seconds) {
  if (!distanceKm || distanceKm <= 0 || !seconds || seconds <= 0) return '—';
  const pace = Math.round(seconds / distanceKm);
  return `${Math.floor(pace / 60)}:${String(pace % 60).padStart(2, '0')} min/km`;
}

/** Calcula la velocidad media en kilómetros por hora. */
export function formatSpeed(distanceKm, seconds) {
  if (!distanceKm || distanceKm <= 0 || !seconds || seconds <= 0) return '—';
  return `${(distanceKm / (seconds / 3600)).toLocaleString('es-AR', { maximumFractionDigits: 1 })} km/h`;
}

/** Muestra una estimación de energía como kilocalorías aproximadas. */
export function formatCalories(caloriesKcal) {
  return `≈ ${Math.round(caloriesKcal).toLocaleString('es-AR')} kcal`;
}

/** Muestra mililitros redondeados como ml o litros. */
export function formatWaterVolume(value) {
  const amount = Math.max(0, Math.round(Number(value) || 0));
  return amount >= 1000
    ? `${(amount / 1000).toLocaleString('es-AR', { maximumFractionDigits: 2 })} L`
    : `${amount.toLocaleString('es-AR')} ml`;
}

/** Muestra una duración en minutos como horas enteras y minutos restantes. */
export function formatSleepDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours} h ${String(remainingMinutes).padStart(2, '0')} min`;
}

/** Muestra una duración compacta para el historial, por ejemplo "7h05". */
export function formatCompactSleepDuration(minutes) {
  return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`;
}

/** Separa una duración de sueño en horas enteras y minutos restantes. */
export function splitSleepDurationMinutes(minutes) {
  return {
    hours: Math.floor(minutes / 60),
    minutes: minutes % 60,
  };
}

/** Convierte una hora HH:MM de 24 horas a minutos desde la medianoche. */
export function parseClockTimeMinutes(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** Suma horas y minutos ingresados para obtener una duración total en minutos. */
export function calculateSleepDurationMinutes(hours, minutes) {
  return Number(hours) * 60 + Number(minutes);
}

/** Calcula el tiempo entre acostarse y levantarse, incluso si se cruza la medianoche. */
export function calculateTimeInBedMinutes(bedMinutes, wakeMinutes) {
  if (bedMinutes === null || wakeMinutes === null || bedMinutes === wakeMinutes) return null;
  return wakeMinutes >= bedMinutes
    ? wakeMinutes - bedMinutes
    : wakeMinutes + 1440 - bedMinutes;
}

/** Indica si una duración numérica está por debajo del umbral de sueño indicado. */
export function isSleepDurationBelowThreshold(durationMinutes, thresholdMinutes) {
  return typeof durationMinutes === 'number' && durationMinutes < thresholdMinutes;
}

/** Devuelve el promedio aritmético redondeado de duraciones, o null si no hay datos. */
export function calculateAverageSleepMinutes(durations) {
  const values = durations.map(Number).filter(Number.isFinite);
  return values.length
    ? Math.round(values.reduce((sum, duration) => sum + duration, 0) / values.length)
    : null;
}

/** Calcula cuántas porciones del tamaño indicado equivale a una cantidad. */
export function calculateServingCount(portionAmount, servingAmount) {
  return Number(portionAmount) / Number(servingAmount);
}

/**
 * Selecciona un estado ilustrativo a partir de los minutos de sueño registrados.
 * Los límites solo cambian la expresión del zorro; no son criterios de salud.
 */
export function getSleepVisualState(durationMinutes) {
  if (durationMinutes === null || durationMinutes === undefined || !Number.isFinite(Number(durationMinutes))) {
    return {
      key: 'unrecorded',
      activity: 'bedtime',
      label: 'Sin registro',
      headline: 'Anotá tu descanso cuando quieras',
      description: 'La duración se copia manualmente de Samsung Health; no se mide desde la app.',
    };
  }
  if (durationMinutes < 300) {
    return {
      key: 'exhausted',
      activity: 'tired',
      label: 'Cansado · menos de 5 h',
      headline: 'Muy pocas horas de sueño',
      description: 'Tiene ojeras y poca batería. El estado del zorro es solo visual.',
    };
  }
  if (durationMinutes < 360) {
    return {
      key: 'sleepy',
      activity: 'bedtime',
      label: 'Somnoliento · 5–6 h',
      headline: 'Un descanso corto',
      description: 'El tiempo anotado queda entre 5 y 6 horas; es una referencia visual.',
    };
  }
  if (durationMinutes < 420) {
    return {
      key: 'fair',
      activity: 'effort_solid',
      label: 'Justo · 6–7 h',
      headline: 'Descanso justo',
      description: 'Así se representa la duración que anotaste, sin evaluación clínica.',
    };
  }
  return {
    key: 'rested',
    activity: 'welcome',
    label: 'Descansado · 7 h+',
    headline: 'Buen descanso anotado',
    description: 'El zorro se ve más descansado; es solo un gesto visual.',
  };
}

/** Suma en mililitros los registros recibidos; quien llama elige fecha y filtros. */
export function calculateHydrationTotalMl(entries) {
  return entries.reduce((sum, entry) => sum + Number(entry.amountMl || 0), 0);
}

/**
 * Calcula valores usados para representar agua registrada en botellas.
 * El tope de seis recipientes es solo visual: no limita ni modifica el total.
 */
export function calculateHydrationDisplay(ml, bottleSize = 500) {
  const safeMl = Math.max(0, Number(ml) || 0);
  const safeBottleSize = Number.isFinite(Number(bottleSize)) && Number(bottleSize) > 0
    ? Number(bottleSize)
    : 500;
  const bottleCount = Math.ceil(safeMl / safeBottleSize);
  const visibleBottleCount = Math.min(bottleCount, 6);
  const bottles = Array.from({ length: visibleBottleCount }, (_, index) => {
    const amountMl = Math.min(safeBottleSize, safeMl - index * safeBottleSize);
    const fillHeight = Math.round(38 * amountMl / safeBottleSize);
    return { amountMl, fillHeight, fillY: 98 - fillHeight };
  });
  const fullBottles = Math.floor(safeMl / safeBottleSize);
  const extraMl = safeMl % safeBottleSize;
  const litersText = (safeMl / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 });
  let breakdownText = 'Sin registros';

  if (safeMl > 0) {
    const parts = [];
    if (fullBottles > 0) {
      const label = fullBottles === 1 ? 'botellita' : 'botellitas';
      parts.push(`${fullBottles} ${label} de ${Math.round(safeBottleSize).toLocaleString('es-AR')} ml`);
    }
    if (extraMl > 0) parts.push(`${extraMl.toLocaleString('es-AR')} ml`);
    breakdownText = `${litersText} L acumulados · ${parts.join(' + ')}`;
  }

  return {
    safeMl,
    safeBottleSize,
    bottleCount,
    visibleBottleCount,
    bottles,
    fullBottles,
    extraMl,
    litersText,
    breakdownText,
  };
}

/**
 * Clasifica el volumen solo para cambiar la expresión ilustrativa del zorro.
 * Los cortes no indican una meta ni una recomendación de hidratación.
 */
export function getHydrationVisualState(ml) {
  const amount = Math.max(0, Number(ml) || 0);
  return {
    low: amount < 1000,
    high: amount >= 2000,
  };
}

/** Suma en kilómetros las distancias de actividad recibidas. */
export function calculateActivityDistanceTotalKm(activities) {
  return activities.reduce((total, activity) => total + Number(activity.distanceKm || 0), 0);
}

/**
 * Estima el RPE de bloques de cardio con promedio × 0,6 + máximo × 0,4.
 * Omite los bloques marcados como calentamiento y no suma bonus por volumen.
 */
export function calculateCardioBlocksRpe(blocks = []) {
  const values = blocks
    .filter((block) => !block?.isWarmup)
    .map((block) => Number(block?.rpe))
    .filter((rpe) => Number.isFinite(rpe) && rpe >= 1 && rpe <= 10);
  if (!values.length) return { value: null, average: null, maximum: null, scoredBlockCount: 0 };

  const average = values.reduce((sum, rpe) => sum + rpe, 0) / values.length;
  const maximum = Math.max(...values);
  return {
    value: Math.max(1, Math.min(10, Math.round(average * 0.6 + maximum * 0.4))),
    average,
    maximum,
    scoredBlockCount: values.length,
  };
}

/** Elige una pose oficial del Fox Engine según la actividad y el RPE final. */
export function getCardioFoxActivity(type, rpe) {
  const value = Number(rpe);
  if (!Number.isFinite(value) || value < 1 || value > 10) return type;
  if (type === 'cycling') {
    if (value >= 10) return 'cycling_effort_wiped';
    if (value >= 9) return 'cycling_effort_hard';
    if (value >= 8) return 'cycling_tired_ride';
    return 'cycling';
  }
  if (type === 'running') {
    if (value >= 10) return 'effort_wiped';
    if (value >= 8) return 'effort_hard';
    return 'running';
  }
  if (type === 'walking') {
    if (value >= 10) return 'effort_wiped';
    if (value >= 8) return 'effort_hard';
    if (value >= 7) return 'effort_solid';
    if (value >= 5) return 'effort_fresh';
    return 'walking';
  }
  return type;
}

function getCardioRouteGroups(samples = []) {
  const groups = [];
  let group = [];
  for (const sample of samples) {
    if (!sample) {
      if (group.length) groups.push(group);
      group = [];
      continue;
    }
    const point = sample.point;
    const distanceMeters = Number(sample.distanceMeters);
    const elapsedSeconds = Number(sample.elapsedSeconds);
    if (!Array.isArray(point) || point.length < 2
      || !Number.isFinite(Number(point[0])) || !Number.isFinite(Number(point[1]))
      || !Number.isFinite(distanceMeters) || !Number.isFinite(elapsedSeconds)) continue;
    group.push({
      point: [Number(point[0]), Number(point[1])],
      distanceMeters,
      elapsedSeconds,
    });
  }
  if (group.length) groups.push(group);
  return groups;
}

function interpolateCardioRouteSample(start, end, distanceMeters) {
  const span = end.distanceMeters - start.distanceMeters;
  const ratio = span > 0 ? (distanceMeters - start.distanceMeters) / span : 0;
  return {
    point: [
      start.point[0] + (end.point[0] - start.point[0]) * ratio,
      start.point[1] + (end.point[1] - start.point[1]) * ratio,
    ],
    distanceMeters,
    elapsedSeconds: start.elapsedSeconds + (end.elapsedSeconds - start.elapsedSeconds) * ratio,
  };
}

/** Recorta el trazado GPS a un intervalo de distancia en metros. */
export function sliceCardioRouteByDistance(samples, startMeters, endMeters) {
  const start = Math.max(0, Number(startMeters) || 0);
  const end = Math.max(start, Number(endMeters) || 0);
  const parts = [];
  for (const group of getCardioRouteGroups(samples)) {
    let part = [];
    for (let index = 1; index < group.length; index += 1) {
      const previous = group[index - 1];
      const current = group[index];
      if (current.distanceMeters <= previous.distanceMeters) continue;
      const clippedStart = Math.max(start, previous.distanceMeters);
      const clippedEnd = Math.min(end, current.distanceMeters);
      if (clippedEnd <= clippedStart) continue;
      const first = interpolateCardioRouteSample(previous, current, clippedStart).point;
      const last = interpolateCardioRouteSample(previous, current, clippedEnd).point;
      const prior = part.at(-1);
      if (prior && Math.abs(prior[0] - first[0]) < 1e-9 && Math.abs(prior[1] - first[1]) < 1e-9) {
        part.push(last);
      } else {
        if (part.length > 1) parts.push(part);
        part = [first, last];
      }
    }
    if (part.length > 1) parts.push(part);
  }
  return parts;
}

/**
 * Calcula splits GPS del intervalo elegido (por defecto 1 km a pie/trote o 5 km en bici).
 * La duración final puede completar el último intervalo cuando el GPS dejó de actualizar antes del cierre.
 */
export function calculateCardioAutoSplits(samples, type, totalDurationSeconds = null, intervalKmOverride = null) {
  const groups = getCardioRouteGroups(samples);
  const allSamples = groups.flat();
  const totalMeters = allSamples.reduce((maximum, sample) => Math.max(maximum, sample.distanceMeters), 0);
  if (totalMeters <= 0) return [];

  const defaultIntervalKm = type === 'cycling' ? 5 : 1;
  const requestedIntervalKm = Number(intervalKmOverride);
  const intervalKm = Number.isFinite(requestedIntervalKm) && requestedIntervalKm >= 0.1 && requestedIntervalKm <= 100
    ? requestedIntervalKm
    : defaultIntervalKm;
  const intervalMeters = intervalKm * 1000;
  const usesDefaultInterval = intervalKm === defaultIntervalKm;
  const elapsedAt = (targetMeters) => {
    if (targetMeters <= 0) return 0;
    for (const group of groups) {
      for (let index = 1; index < group.length; index += 1) {
        const start = group[index - 1];
        const end = group[index];
        if (end.distanceMeters <= start.distanceMeters) continue;
        if (targetMeters >= start.distanceMeters && targetMeters <= end.distanceMeters) {
          return interpolateCardioRouteSample(start, end, targetMeters).elapsedSeconds;
        }
      }
    }
    return allSamples.at(-1)?.elapsedSeconds || 0;
  };
  const splitCount = Math.ceil(totalMeters / intervalMeters);
  const splits = [];

  for (let index = 0; index < splitCount; index += 1) {
    const startMeters = index * intervalMeters;
    const endMeters = Math.min((index + 1) * intervalMeters, totalMeters);
    const startSeconds = elapsedAt(startMeters);
    let endSeconds = elapsedAt(endMeters);
    if (index === splitCount - 1 && Number.isFinite(Number(totalDurationSeconds))) {
      endSeconds = Math.max(endSeconds, Number(totalDurationSeconds));
    }
    const startKm = startMeters / 1000;
    const endKm = endMeters / 1000;
    splits.push({
      label: !usesDefaultInterval
        ? `Bloque ${index + 1} · ${startKm.toLocaleString('es-AR')}–${endKm.toLocaleString('es-AR')} km`
        : type === 'cycling'
        ? `Tramo ${index + 1} · ${startKm.toLocaleString('es-AR')}–${endKm.toLocaleString('es-AR')} km`
        : `Km ${index + 1}`,
      distanceKm: (endMeters - startMeters) / 1000,
      durationSeconds: Math.max(0, endSeconds - startSeconds),
      routeParts: sliceCardioRouteByDistance(samples, startMeters, endMeters),
      startKm,
      endKm,
      intervalKm,
    });
  }
  return splits;
}

/** Escala proporcionalmente un nutriente desde la cantidad base del rótulo. */
export function scaleNutrientValue(value, portionAmount, basisAmount) {
  return Number(value) * (Number(portionAmount) / Number(basisAmount));
}

/** Convierte segundos al formato del ejercicio cronometrado y limita el resultado a la meta. */
export function calculateTimedExerciseResult(goal, unit, elapsedSeconds) {
  const numericGoal = Number(goal);
  return unit === 'minutes'
    ? Math.min(numericGoal, Number((elapsedSeconds / 60).toFixed(2)))
    : Math.min(numericGoal, Math.round(elapsedSeconds));
}

/**
 * Calcula distancia superficial entre puntos [latitud, longitud] con Haversine
 * esférico y un radio terrestre de 6.371.000 m.
 */
export function calculateDistanceMetersBetweenPoints(first, second) {
  const radians = (value) => value * Math.PI / 180;
  const latDiff = radians(second[0] - first[0]);
  const lonDiff = radians(second[1] - first[1]);
  const haversine = Math.sin(latDiff / 2) ** 2
    + Math.cos(radians(first[0])) * Math.cos(radians(second[0])) * Math.sin(lonDiff / 2) ** 2;
  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

/** Suma distancias Haversine entre puntos consecutivos y convierte el total a km. */
export function calculateRouteDistanceKm(points) {
  return points.slice(1).reduce(
    (total, point, index) => total + calculateDistanceMetersBetweenPoints(points[index], point),
    0,
  ) / 1000;
}

/** Devuelve distancias acumuladas de la ruta en km, alineadas con cada punto. */
export function calculateRouteCumulativeDistancesKm(points) {
  let distanceKm = 0;
  return points.map((point, index) => {
    if (index > 0) distanceKm += calculateDistanceMetersBetweenPoints(points[index - 1], point) / 1000;
    return distanceKm;
  });
}

/** Decodifica una geometría de ruta Polyline6 a pares [latitud, longitud]. */
export function decodePolyline6(encoded) {
  const points = [];
  let index = 0;
  let latitude = 0;
  let longitude = 0;
  while (index < encoded.length) {
    const readValue = () => {
      let result = 0;
      let shift = 0;
      let byte;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20 && index < encoded.length);
      return result & 1 ? ~(result >> 1) : result >> 1;
    };
    latitude += readValue();
    longitude += readValue();
    points.push([latitude / 1e6, longitude / 1e6]);
  }
  return points;
}

/**
 * Convierte piernas de una ruta en instrucciones con progresos acumulados en km.
 * La distancia se obtiene de las geometrías; los índices de maniobra provienen del servicio.
 */
export function calculateStreetRouteInstructions(legs) {
  let routeOffsetKm = 0;
  const instructions = [];
  for (const leg of legs || []) {
    const points = decodePolyline6(leg.shape || '');
    if (!points.length) continue;
    const cumulativeDistances = calculateRouteCumulativeDistancesKm(points);
    for (const maneuver of leg.maneuvers || []) {
      const shapeIndex = Number(maneuver.begin_shape_index);
      const instruction = String(maneuver.instruction || '').trim();
      if (!instruction || !Number.isFinite(shapeIndex)) continue;
      const pointIndex = Math.max(0, Math.min(points.length - 1, Math.trunc(shapeIndex)));
      instructions.push({
        instruction,
        routeDistanceKm: routeOffsetKm + cumulativeDistances[pointIndex],
      });
    }
    routeOffsetKm += cumulativeDistances[cumulativeDistances.length - 1] || 0;
  }
  return instructions;
}

/**
 * Estima el avance por el punto muestreado más cercano de la ruta.
 * Solo devuelve progreso a menos de 100 m; no realiza ajuste/map matching de ruta.
 */
export function calculateRouteProgressKm(plannedRoute, location) {
  const points = plannedRoute?.points || [];
  if (!points.length) return null;
  const cumulativeDistances = plannedRoute.cumulativeDistancesKm || calculateRouteCumulativeDistancesKm(points);
  let nearestDistanceMeters = Infinity;
  let nearestProgressKm = null;
  points.forEach((point, index) => {
    if (!Array.isArray(point) || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) return;
    const distanceMeters = calculateDistanceMetersBetweenPoints(point, location);
    if (distanceMeters < nearestDistanceMeters) {
      nearestDistanceMeters = distanceMeters;
      nearestProgressKm = cumulativeDistances[index];
    }
  });
  return nearestDistanceMeters <= 100 ? nearestProgressKm : null;
}

/** Convierte la diferencia entre dos posiciones de ruta de km a metros no negativos. */
export function calculateRouteDistanceRemainingMeters(routeKm, progressKm) {
  return Math.max(0, (routeKm - progressKm) * 1000);
}

/** Limita el avance mostrado entre cero y la longitud total de la ruta. */
export function clampRouteProgressKm(progressKm, routeLengthKm) {
  return Math.max(0, Math.min(routeLengthKm, Number(progressKm) || 0));
}

/** Evita que una lectura GPS ruidosa haga retroceder el avance de la ruta. */
export function keepRouteProgressMonotonic(previousProgressKm, nextProgressKm) {
  return Math.max(previousProgressKm, nextProgressKm);
}

/** Normaliza un ángulo de brújula al intervalo [0, 360). */
export function normalizeHeadingDegrees(degrees) {
  return ((degrees % 360) + 360) % 360;
}

/** Calcula el rumbo inicial entre dos puntos GPS expresados como [latitud, longitud]. */
export function calculateBearingDegreesBetweenPoints(from, to) {
  if (!Array.isArray(from) || from.length !== 2 || !Array.isArray(to) || to.length !== 2
    || !from.every(Number.isFinite) || !to.every(Number.isFinite)) return null;
  const radians = (value) => value * Math.PI / 180;
  const [latitude1, longitude1] = from.map(radians);
  const [latitude2, longitude2] = to.map(radians);
  const longitudeDelta = longitude2 - longitude1;
  const y = Math.sin(longitudeDelta) * Math.cos(latitude2);
  const x = Math.cos(latitude1) * Math.sin(latitude2)
    - Math.sin(latitude1) * Math.cos(latitude2) * Math.cos(longitudeDelta);
  if (Math.hypot(x, y) < 1e-12) return null;
  return normalizeHeadingDegrees(Math.atan2(y, x) * 180 / Math.PI);
}

/** Suaviza el giro tomando el camino angular más corto, incluso al cruzar el norte. */
export function smoothHeadingDegrees(previous, next, weight = 0.35) {
  if (!Number.isFinite(next)) return Number.isFinite(previous) ? normalizeHeadingDegrees(previous) : null;
  if (!Number.isFinite(previous)) return normalizeHeadingDegrees(next);
  const alpha = Number.isFinite(weight) ? Math.max(0, Math.min(1, weight)) : 0.35;
  const current = normalizeHeadingDegrees(previous);
  const target = normalizeHeadingDegrees(next);
  const difference = ((target - current + 540) % 360) - 180;
  return normalizeHeadingDegrees(current + difference * alpha);
}

/** Obtiene el rumbo desde los sensores del navegador cuando están disponibles. */
export function getDeviceHeadingDegrees(event) {
  if (Number.isFinite(event.webkitCompassHeading)) {
    return normalizeHeadingDegrees(event.webkitCompassHeading);
  }
  if (event.absolute && Number.isFinite(event.alpha)) {
    return normalizeHeadingDegrees(360 - event.alpha);
  }
  return null;
}

/** Proyecta un punto a una distancia y rumbo dados sobre una Tierra esférica. */
export function calculateHeadingEndpoint([latitude, longitude], headingDegrees, distanceMeters = 45) {
  const radians = (value) => value * Math.PI / 180;
  const degrees = (value) => value * 180 / Math.PI;
  const angularDistance = distanceMeters / EARTH_RADIUS_METERS;
  const bearing = radians(headingDegrees);
  const latitudeRadians = radians(latitude);
  const longitudeRadians = radians(longitude);
  const endpointLatitude = Math.asin(
    Math.sin(latitudeRadians) * Math.cos(angularDistance)
      + Math.cos(latitudeRadians) * Math.sin(angularDistance) * Math.cos(bearing),
  );
  const endpointLongitude = longitudeRadians + Math.atan2(
    Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(latitudeRadians),
    Math.cos(angularDistance) - Math.sin(latitudeRadians) * Math.sin(endpointLatitude),
  );
  return [degrees(endpointLatitude), ((degrees(endpointLongitude) + 540) % 360) - 180];
}

/** Traduce la precisión horizontal GPS al rango de zoom usado por el mapa (12-16). */
export function getLocationMapZoom(accuracyMeters) {
  if (!Number.isFinite(accuracyMeters)) return 16;
  return Math.max(12, Math.min(16, 16 - Math.log2(Math.max(1, accuracyMeters / 50))));
}

/** Indica si la app acepta una lectura GPS para medir una actividad. */
export function isGpsAccuracyAcceptable(accuracyMeters) {
  return accuracyMeters <= 50;
}

/** Muestra una velocidad actual o máxima en km/h, con hasta un decimal. */
export function formatSpeedKmh(speedKmh) {
  return `${speedKmh.toLocaleString('es-AR', { maximumFractionDigits: 1 })} km/h`;
}

/** Muestra la distancia al próximo giro en bandas de ahora, múltiplos de 5 m o km. */
export function formatDistanceToTurn(distanceMeters) {
  if (typeof distanceMeters !== 'number') return '';
  if (distanceMeters <= 10) return 'Ahora';
  if (distanceMeters >= 1000) {
    return `en ${(distanceMeters / 1000).toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
  }
  return `en ${Math.round(distanceMeters / 5) * 5} m`;
}

/**
 * Evalúa un tramo GPS con los filtros actuales: descarta velocidades aparentes
 * mayores a 55 m/s e ignora movimientos menores a max(3 m, 35 % de la suma de
 * precisiones); si lo acepta, devuelve también la velocidad en km/h.
 */
export function calculateGpsSegment(previous, current) {
  const segmentMeters = calculateDistanceMetersBetweenPoints(
    [previous.latitude, previous.longitude],
    [current.latitude, current.longitude],
  );
  const segmentSeconds = Math.max(0, (current.timestamp - previous.timestamp) / 1000);
  if (segmentMeters / Math.max(segmentSeconds, 1) > 55) {
    return { accepted: false, discardedForSpeed: true, segmentMeters, segmentSeconds, speedKmh: 0 };
  }
  const noiseThresholdMeters = Math.max(3, (current.accuracy + previous.accuracy) * 0.35);
  const accepted = segmentMeters >= noiseThresholdMeters;
  return {
    accepted,
    discardedForSpeed: false,
    segmentMeters,
    segmentSeconds,
    noiseThresholdMeters,
    speedKmh: accepted && segmentSeconds > 0 ? segmentMeters / segmentSeconds * 3.6 : 0,
  };
}

/** Busca el valor MET asignado a una actividad y velocidad media determinadas. */
export function getDistanceActivityMet(type, speedKmh) {
  if (!Number.isFinite(speedKmh) || speedKmh <= 0) return null;
  if (type === 'walking') {
    if (speedKmh < 3.2) return 2.3;
    if (speedKmh < 4) return 2.8;
    if (speedKmh < 4.8) return 3;
    if (speedKmh < 5.6) return 3.8;
    if (speedKmh < 6.4) return 4.8;
    if (speedKmh < 7.1) return 5.5;
    return 7;
  }
  if (type === 'running') {
    if (speedKmh < 6.4) return 3.3;
    if (speedKmh < 6.8) return 6.5;
    if (speedKmh < 7.7) return 7.8;
    if (speedKmh < 8.4) return 8.5;
    if (speedKmh < 9.3) return 9;
    if (speedKmh < 10.1) return 9.3;
    if (speedKmh < 10.8) return 10.5;
    if (speedKmh < 11.3) return 11;
    if (speedKmh < 12.9) return 11.8;
    return 12;
  }
  if (type === 'cycling') {
    if (speedKmh < 16.1) return 4;
    if (speedKmh < 19.3) return 6.8;
    if (speedKmh < 22.5) return 8;
    if (speedKmh < 25.7) return 10;
    if (speedKmh < 32.2) return 12;
    return 16.8;
  }
  return null;
}

/**
 * Estima kcal activas (netas) desde MET, peso y duración:
 * (MET - 1) * 3,5 * kg * minutos / 200. Es una estimación, no una medición.
 */
export function estimateActivityCalories({ type, distanceKm, durationSeconds, weightKg }) {
  const distance = Number(distanceKm);
  const duration = Number(durationSeconds);
  const weight = Number(weightKg);
  if (!Number.isFinite(distance) || distance <= 0
    || !Number.isFinite(duration) || duration <= 0
    || !Number.isFinite(weight) || weight < 1 || weight > 500) return null;
  const met = getDistanceActivityMet(type, distance / duration * 3600);
  if (met == null) return null;
  const activeCalories = (met - 1) * 3.5 * weight * (duration / 60) / 200;
  return Math.round(activeCalories);
}

/** Devuelve la medición válida de peso más reciente, excluyendo registros borrados. */
export function getLatestWeightKg(measurements) {
  const latest = measurements
    .filter((measurement) => {
      if (!measurement) return false;
      const value = Number(measurement.value);
      return !measurement.deletedAt && Number.isFinite(value) && value >= 1 && value <= 500;
    })
    .sort((a, b) => `${b.date || ''}${b.updatedAt || ''}`.localeCompare(`${a.date || ''}${a.updatedAt || ''}`))[0];
  return latest ? Number(latest.value) : null;
}
