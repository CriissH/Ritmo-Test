import {
  FOX_ACTIVITY_CONFIGS,
  FOX_ENVIRONMENTS,
  FOX_TIME_CONFIGS,
  foxTimeOfDay,
  foxWeatherFromCode,
  renderFoxAvatar,
} from './mascota.js';
import {
  FOX_ACTIVITY_META as FOX_ENGINE_ACTIVITY_META,
  FOX_TIME_CONFIGS as FOX_ENGINE_TIME_CONFIGS,
  debugFoxEngine,
  injectFoxStyles,
  renderDailyScene,
  renderFoxOnly,
  renderHydrationCard,
  renderHydrationTableSVG,
  renderImmersiveWorkoutStage,
} from './foxlab-d1-engine.js';
import { FOX_ENV_ENGINE, mountRpeCierreScreen } from './gemini-code-1797453910969.js';
import {
  CARDIO_EFFORT_COLORS,
  centerFoxLabMapOnLocation,
  destroyImmersiveDistanceMap,
  drawDistanceMap,
  drawRoutePlannerMap,
  ensureDistanceMap,
  ensureRoutePlannerMap,
  getCardioActivityRoute,
  getCardioEffortColor,
  getImmersiveMapView,
  invalidateImmersiveDistanceMap,
  renderCardioDetailMap,
  renderImmersiveDistanceMap,
  repositionImmersiveRouteGuidance,
  resetCardioDetailEnvironmentLookup,
  resizeCardioDetailMap,
  resizeFoxLabMap,
  setCardioDetailEnvironmentHandler,
  setFoxLabMapTheme,
  setImmersiveMapView,
  setMapDisplay,
  setOnewayArrows,
  setRoutePlannerMapDisplay,
} from './foxlab-map.js';
import {
  accumulateDistanceMeters,
  calculateActivityDistanceTotalKm,
  calculateAverageSleepMinutes,
  calculateCardioAutoSplits,
  calculateCardioBlocksRpe,
  calculateBearingDegreesBetweenPoints,
  calculateElapsedDurationMs,
  calculateNonnegativeElapsedSeconds,
  calculateRemainingDurationMs,
  calculateGpsSegment,
  calculateHydrationTotalMl,
  calculateRouteDistanceKm as measureRouteKm,
  calculateRouteProgressKm as getRouteProgressKm,
  calculateServingCount,
  calculateSleepDurationMinutes,
  calculateStreetRouteInstructions as getStreetRouteInstructions,
  calculateTimeInBedMinutes,
  calculateTimedExerciseResult,
  calculateRoutineRpe,
  clampRouteProgressKm,
  decodePolyline6,
  estimateActivityCalories,
  formatActivityDuration,
  formatCalories,
  formatCompactSleepDuration,
  formatDistance,
  formatMeasurementValue as formatValue,
  floorMillisecondsToSeconds,
  ceilMillisecondsToSeconds,
  formatPace,
  formatSleepDuration,
  formatSpeedKmh,
  formatSpeed,
  formatWaterVolume,
  getDeviceHeadingDegrees,
  smoothHeadingDegrees,
  getCardioFoxActivity,
  getLatestWeightKg,
  isGpsAccuracyAcceptable,
  getSleepVisualState as sleepVisualState,
  normalizeDurationSecondsToMs,
  PHYSICAL_UNIT_LABELS as UNIT_LABELS,
  keepRouteProgressMonotonic,
  metersToKilometers,
  millisecondsToSeconds,
  roundMillisecondsToSeconds,
  roundMinutesToSeconds,
  parseClockTimeMinutes as parseClockTime,
  roundDistanceKm,
  routineRpeActivity,
  scaleNutrientValue,
  splitSleepDurationMinutes,
  updateMaximumSpeedKmh,
} from './physical-calculations.js';
import { getRoutineScheduleState } from './routine-plan.js';
import { createRoutePicker, formatRouteEta } from './route-picker.js';
import {
  commitRouteEdit,
  getPlannerStateFromRoute,
  moveWaypoint,
  removeWaypoint,
  replaceStreetPoint,
  resolveRouteVersionAt,
} from './planned-route-edit.js';
import {
  activitySceneKey,
  renderActivityScene,
  resolveActivitySceneEnvironment,
  startActivityPedaling,
} from './activity-scenes.js';
import { canTrackInBackground, startGpsWatch, stopGpsWatch } from './gps-watch.js';
import { getDisplayedSpeedKmh, isFatalGpsError } from './gps-position.js';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

injectFoxStyles();

if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.debugFoxEngine = () => debugFoxEngine({ environments: FOX_ENVIRONMENTS });
}

const STORAGE_KEY = 'entrenamiento-personal-v1';
const LOCAL_OWNER_KEY = 'entrenamiento-personal-firebase-owner';
const ROUTINE_PREPARATION_MS = 10_000;
const ROUTINE_REST_EXTENSION_MS = 30_000;
const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY
  && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN
  && import.meta.env.VITE_FIREBASE_PROJECT_ID
  && import.meta.env.VITE_FIREBASE_APP_ID,
);
const UNIT_NAMES = { reps: 'Repeticiones', seconds: 'Segundos', minutes: 'Minutos', km: 'Kilómetros' };
const INGREDIENT_UNITS = { g: 'g', ml: 'ml', unidad: 'unid.' };
const MEAL_SLOTS = ['breakfast', 'lunch', 'snack', 'dinner'];
const MEAL_SLOT_LABELS = { breakfast: 'Desayuno', lunch: 'Almuerzo', snack: 'Merienda', dinner: 'Cena' };
const DISTANCE_ACTIVITY_LABELS = { cycling: 'Ciclismo', walking: 'Caminata', running: 'Trote' };
const DISTANCE_START_LABELS = { cycling: 'Iniciar bicicleteada', walking: 'Iniciar caminata', running: 'Iniciar trote' };
const DEFAULT_CARDIO_BLOCK_DISTANCE_KM = { cycling: 5, walking: 1, running: 1 };
const DISTANCE_ACTIVITY_OPTIONS = [
  { value: 'running', title: 'Trote', subtitle: 'Ritmo min/km', activity: 'running' },
  { value: 'walking', title: 'Caminata', subtitle: 'Suave / Paseo', activity: 'walking' },
  { value: 'cycling', title: 'Ciclismo', subtitle: 'Velocidad km/h', activity: 'cycling' },
];
const WEEK_DAYS = [
  { id: 'monday', label: 'Lunes', short: 'Lun', dayOfWeek: 1 },
  { id: 'tuesday', label: 'Martes', short: 'Mar', dayOfWeek: 2 },
  { id: 'wednesday', label: 'Miércoles', short: 'Mié', dayOfWeek: 3 },
  { id: 'thursday', label: 'Jueves', short: 'Jue', dayOfWeek: 4 },
  { id: 'friday', label: 'Viernes', short: 'Vie', dayOfWeek: 5 },
  { id: 'saturday', label: 'Sábado', short: 'Sáb', dayOfWeek: 6 },
  { id: 'sunday', label: 'Domingo', short: 'Dom', dayOfWeek: 0 },
];
const PROFILE_ACTIVITY_LEVELS = {
  starting: 'Empezando o retomando',
  some: 'Me muevo algunos días',
  regular: 'Entreno con regularidad',
  frequent: 'Actividad frecuente',
};
const PROFILE_GOALS = {
  habit: 'Moverme con más constancia',
  strength: 'Ganar fuerza',
  endurance: 'Mejorar resistencia',
  mobility: 'Movilidad y bienestar',
};

function normalizeCardioBlockDistances(value) {
  return Object.fromEntries(Object.entries(DEFAULT_CARDIO_BLOCK_DISTANCE_KM).map(([activity, defaultDistance]) => {
    const distance = Number(value?.[activity]);
    return [activity, Number.isFinite(distance) && distance >= 0.1 && distance <= 100
      ? Number(distance.toFixed(2))
      : defaultDistance];
  }));
}

function normalizeOptionalProfileNumber(value, minimum, maximum, integer = false) {
  if (value === '' || value === null || value === undefined) return '';
  const number = Number(value);
  return Number.isFinite(number) && number >= minimum && number <= maximum && (!integer || Number.isInteger(number))
    ? number
    : '';
}

function getWeeklyDayId(date = new Date()) {
  return WEEK_DAYS.find((day) => day.dayOfWeek === date.getDay())?.id || WEEK_DAYS[0].id;
}
function createEmptyWeeklyRoutinePlan() {
  return Object.fromEntries(WEEK_DAYS.map(({ id }) => [id, '']));
}
function createEmptyWeeklyRoutinePlanTime() {
  return Object.fromEntries(WEEK_DAYS.map(({ id }) => [id, '']));
}
function getPlannedRouteActivityLabel(route) {
  const activityLabel = DISTANCE_ACTIVITY_LABELS[route.activity] || 'Actividad';
  return route.activityScope === 'any' ? `Cualquier actividad · ${activityLabel}` : activityLabel;
}
const NUTRIENT_FIELDS = [
  { key: 'energyKcal', label: 'Energía', unit: 'kcal' },
  { key: 'proteinG', label: 'Proteínas', unit: 'g' },
  { key: 'carbsG', label: 'Carbohidratos', unit: 'g' },
  { key: 'fatG', label: 'Grasas', unit: 'g' },
  { key: 'fiberG', label: 'Fibra', unit: 'g' },
  { key: 'sodiumMg', label: 'Sodio', unit: 'mg' },
];

function createDefaultState() {
  return {
    exercises: [],
    routines: [],
    selectedRoutineId: '',
    workouts: [],
    measurements: [],
    mealPlans: {},
    ingredients: [],
    recipes: [],
    waterEntries: [],
    sleepRecords: [],
    distanceActivities: [],
    plannedRoutes: [],
    weeklyRoutinePlan: createEmptyWeeklyRoutinePlan(),
    weeklyRoutinePlanTime: createEmptyWeeklyRoutinePlanTime(),
    weeklyRoutinePlanUpdatedAt: createEmptyWeeklyRoutinePlan(),
    profile: {
      name: '',
      foxName: '',
      age: '',
      height: '',
      activityLevel: '',
      goal: '',
      daysPerWeek: '',
      sleepReferenceHours: '',
      onboardingCompletedAt: '',
      waterTargetMl: '',
      waterBottleMl: 500,
      cardioBlockDistanceKm: { ...DEFAULT_CARDIO_BLOCK_DISTANCE_KM },
      foxEnvironment: 'park',
    },
    deletedExercises: [],
    generation: 0,
  };
}

const appAlert = document.querySelector('#appAlert');
let storageWarning = '';
let state = loadState();
setCardioDetailEnvironmentHandler(applyCardioDetailSceneEnvironments);
let selectedWeeklyPlanDayId = getWeeklyDayId();
let selectedMealDate = dateKey();
let displayedMealMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let cloudUser = null;
let cloudSyncTimer;
let cloudSyncing = false;
let cloudSyncRequested = false;
let localRevision = 0;
let lastCloudSync = '';
let firebaseApiPromise;
let firebaseAuthSetupPromise;
let profileOnboardingStep = 1;
let profileOnboardingDraft = null;
let toastTimer;
let weatherController;
let weatherRequestId = 0;
let foxWeather = 'temperate';
let foxForecast = null;
let activePage = 'inicio';
let mascotAction = null;
let activeWorkoutSession = null;
let completedRoutineSummary = null;
let routineActivitySession = null;
let routineActivityTimer;
let distanceCompletion = null;
let immersiveStageKey = '';
let immersiveReturnFocus = null;
let rpePreviewValue = 5;
let rpePreviewConfirmed = false;
let scheduledFoxStateKey = '';
let whistleAudio;
let whistleReplayTimeout;
let whistleSequenceId = 0;
let whistleQueue = [];
let whistlePlaying = false;
let distanceTracker = null;
let distanceTrackerTimer;
const systemColorScheme = window.matchMedia?.('(prefers-color-scheme: dark)') || null;
const IMMERSIVE_DISTANCE_ICONS = {
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  resume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7z" fill="currentColor"/></svg>',
  cancel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
};
let cardioDetailActivityId = null;
let cardioDetailRpeDraft = null;
let cardioDetailMode = 'auto';
let cardioDetailReturnFocus = null;
let mapDisplay = { points: [], plannedPoints: [], markers: [], currentLocation: null, currentLocationAccuracy: null, title: 'El mapa aparece al iniciar un recorrido o elegirlo del historial.' };
let routePlanner = {
  mode: 'streets',
  activity: 'walking',
  points: [],
  routePoints: [],
  routeOptions: [],
  selectedRouteOption: 0,
  origin: null,
  waypoints: [],
  destination: null,
  loop: false,
  selecting: '',
  drawing: false,
  distanceKm: null,
  durationSeconds: null,
  loading: false,
  editingId: null,
  replacing: null,
  status: 'Primero elegí el inicio; después tocá ese lugar en el mapa.',
};
let deferredInstallPrompt;
let appConfirmResolve;
let appConfirmPreviousFocus;

function loadFirebaseApi() {
  if (!firebaseApiPromise) {
    firebaseApiPromise = import('./firebase.js').catch((error) => {
      firebaseApiPromise = undefined;
      throw error;
    });
  }
  return firebaseApiPromise;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.exercises) || !Array.isArray(parsed.workouts) || !Array.isArray(parsed.measurements)) {
      throw new Error('El formato guardado no es válido.');
    }
    const normalizeExercise = (exercise) => ({
      ...exercise,
      description: String(exercise.description || '').trim().slice(0, 500),
      category: exercise.category === 'warmup' || exercise.type === 'warmup' ? 'warmup' : 'effective',
      restBetweenSets: Number.isFinite(Number(exercise.restBetweenSets))
        ? Number(exercise.restBetweenSets)
        : Number(exercise.rest || 0),
      restBetweenExercises: Number.isFinite(Number(exercise.restBetweenExercises))
        ? Number(exercise.restBetweenExercises)
        : Number(exercise.rest || 0),
    });
    const routines = Array.isArray(parsed.routines)
      ? parsed.routines
        .filter((routine) => routine && typeof routine.id === 'string')
        .map((routine) => ({
          ...routine,
          name: String(routine.name || 'Rutina').trim().slice(0, 60) || 'Rutina',
          exercises: Array.isArray(routine.exercises) ? routine.exercises.map(normalizeExercise) : [],
          executionMode: routine.executionMode === 'per_exercise' ? 'per_exercise' : 'per_set',
        }))
      : parsed.exercises.length ? [{
        id: 'routine-default',
        name: 'Rutina principal',
        exercises: parsed.exercises.map(normalizeExercise),
        executionMode: 'per_set',
        updatedAt: new Date().toISOString(),
      }] : [];
    const activeRoutine = routines.find((routine) => routine.id === parsed.selectedRoutineId && !routine.deletedAt)
      || routines.find((routine) => !routine.deletedAt)
      || null;
    const weeklyRoutinePlan = createEmptyWeeklyRoutinePlan();
    for (const day of WEEK_DAYS) {
      const assignment = parsed.weeklyRoutinePlan?.[day.id];
      if (assignment === 'rest' || routines.some((routine) => routine.id === assignment && !routine.deletedAt)) {
        weeklyRoutinePlan[day.id] = assignment;
      }
    }
    const weeklyRoutinePlanUpdatedAt = createEmptyWeeklyRoutinePlan();
    const weeklyRoutinePlanTime = createEmptyWeeklyRoutinePlanTime();
    for (const day of WEEK_DAYS) {
      const updatedAt = parsed.weeklyRoutinePlanUpdatedAt?.[day.id];
      weeklyRoutinePlanUpdatedAt[day.id] = typeof updatedAt === 'string' ? updatedAt : '';
      const time = parsed.weeklyRoutinePlanTime?.[day.id];
      if (weeklyRoutinePlan[day.id] && weeklyRoutinePlan[day.id] !== 'rest' && typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        weeklyRoutinePlanTime[day.id] = time;
      }
    }
    return {
      exercises: activeRoutine?.exercises || [],
      routines,
      selectedRoutineId: activeRoutine?.id || '',
      workouts: parsed.workouts,
      measurements: parsed.measurements,
      mealPlans: parsed.mealPlans && typeof parsed.mealPlans === 'object' && !Array.isArray(parsed.mealPlans) ? parsed.mealPlans : {},
      ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
      recipes: Array.isArray(parsed.recipes) ? parsed.recipes : [],
      waterEntries: Array.isArray(parsed.waterEntries) ? parsed.waterEntries : [],
      sleepRecords: Array.isArray(parsed.sleepRecords) ? parsed.sleepRecords : [],
      distanceActivities: Array.isArray(parsed.distanceActivities) ? parsed.distanceActivities : [],
      plannedRoutes: Array.isArray(parsed.plannedRoutes) ? parsed.plannedRoutes : [],
      weeklyRoutinePlan,
      weeklyRoutinePlanTime,
      weeklyRoutinePlanUpdatedAt,
      profile: {
        ...(parsed.profile && typeof parsed.profile === 'object' && !Array.isArray(parsed.profile) ? parsed.profile : {}),
        name: typeof parsed.profile?.name === 'string' ? parsed.profile.name.trim().slice(0, 60) : '',
        foxName: typeof parsed.profile?.foxName === 'string' ? parsed.profile.foxName.trim().slice(0, 40) : '',
        age: normalizeOptionalProfileNumber(parsed.profile?.age, 13, 100, true),
        height: parsed.profile?.height ?? '',
        activityLevel: PROFILE_ACTIVITY_LEVELS[parsed.profile?.activityLevel] ? parsed.profile.activityLevel : '',
        goal: PROFILE_GOALS[parsed.profile?.goal] ? parsed.profile.goal : '',
        daysPerWeek: normalizeOptionalProfileNumber(parsed.profile?.daysPerWeek, 1, 7, true),
        sleepReferenceHours: normalizeOptionalProfileNumber(parsed.profile?.sleepReferenceHours, 1, 24),
        onboardingCompletedAt: typeof parsed.profile?.onboardingCompletedAt === 'string' ? parsed.profile.onboardingCompletedAt : '',
        waterTargetMl: parsed.profile?.waterTargetMl ?? '',
        waterBottleMl: parsed.profile?.waterBottleMl ?? 500,
        cardioBlockDistanceKm: normalizeCardioBlockDistances(parsed.profile?.cardioBlockDistanceKm),
        foxEnvironment: FOX_ENVIRONMENTS[parsed.profile?.foxEnvironment] ? parsed.profile.foxEnvironment : 'park',
      },
      deletedExercises: Array.isArray(parsed.deletedExercises) ? parsed.deletedExercises : [],
      generation: Number.isInteger(parsed.generation) ? parsed.generation : 0,
    };
  } catch (error) {
    storageWarning = `No se pudieron leer los datos guardados (${error.message}). No se sobrescribieron; podés revisar el almacenamiento del navegador.`;
    return createDefaultState();
  }
}

function getActiveRoutine() {
  return state.routines?.find((routine) => routine.id === state.selectedRoutineId && !routine.deletedAt)
    || state.routines?.find((routine) => !routine.deletedAt)
    || null;
}

function getRoutineActivityContext(exercise, routine) {
  const explicitActivityType = [exercise?.activityType, routine?.activityType]
    .find((value) => ['cycling', 'running', 'walking'].includes(value));
  const names = [exercise?.name, routine?.name]
    .filter(Boolean)
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const activityType = explicitActivityType
    || (/\b(ciclismo|bicicleta|bici|pedalear|cycling|biking|bike)\b/.test(names) ? 'cycling'
      : /\b(caminata|caminar|walking|walk)\b/.test(names) ? 'walking'
        : /\b(trote|trotar|correr|running|jogging|run)\b/.test(names) ? 'running'
          : 'workout');
  const explicitEnvironment = [exercise?.indoor, routine?.indoor]
    .find((value) => typeof value === 'boolean');
  const indoorName = /\b(casa|indoor|interior|gimnasio|cinta|treadmill)\b/.test(names);

  return {
    activityType,
    indoor: explicitEnvironment ?? (activityType === 'workout' || indoorName),
  };
}

function getRoutineFoxActivity(phase, activityType, paused = false) {
  if (phase === 'completed') return activityType === 'cycling' ? 'cycling_done' : 'streak';
  if (paused) return activityType === 'cycling' ? 'cycling_pause' : 'workout_rest';
  if (phase === 'ready' || phase === 'preparation') return activityType === 'cycling' ? 'cycling_ready' : 'warmup';
  if (phase === 'effort' || phase.startsWith('rest-')) {
    return activityType === 'cycling' ? 'cycling_pause' : 'workout_rest';
  }
  if (activityType === 'cycling') return 'cycling';
  if (activityType === 'running' || activityType === 'walking') return activityType;
  return 'workout_active';
}

function bindActiveRoutineExercises() {
  const routine = getActiveRoutine();
  if (!routine) return;
  state.selectedRoutineId = routine.id;
  state.exercises = routine.exercises;
}

function persist({ syncCloud = true } = {}) {
  try {
    const activeRoutine = getActiveRoutine();
    if (activeRoutine && activeRoutine.exercises !== state.exercises) activeRoutine.exercises = state.exercises;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageWarning = '';
    localRevision += 1;
    showAlert('');
    if (syncCloud) scheduleCloudSync();
    return true;
  } catch (error) {
    showAlert(`No se pudieron guardar los cambios en este dispositivo: ${error.message}. Revisá el espacio disponible del navegador.`);
    return false;
  }
}

function showAlert(message) {
  if (!message) {
    appAlert.hidden = true;
    appAlert.textContent = '';
    return;
  }
  appAlert.hidden = false;
  appAlert.textContent = message;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDate(value, options = { day: 'numeric', month: 'short' }) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? 'Fecha no disponible' : new Intl.DateTimeFormat('es-AR', options).format(date);
}

function getAllEntries() {
  return state.workouts.flatMap((workout) => (workout.entries || []).map((entry) => ({ ...entry, date: workout.date, workoutId: workout.id })));
}

function getExerciseCatalog() {
  const exercises = new Map(state.exercises.map((exercise) => [exercise.id, exercise]));
  for (const entry of getAllEntries()) {
    if (!exercises.has(entry.exerciseId)) {
      exercises.set(entry.exerciseId, { id: entry.exerciseId, name: entry.exerciseName, unit: entry.unit });
    }
  }
  return [...exercises.values()];
}

function renderDate() {
  const formatted = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  document.querySelector('#todayLabel').textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function getCurrentStreak() {
  const completedDistanceActivities = state.distanceActivities.filter((activity) => !activity.deletedAt);
  const allDates = [...new Set([
    ...state.workouts.map((workout) => workout.date),
    ...completedDistanceActivities.map((activity) => activity.date),
  ])];
  let streak = 0;
  const cursor = new Date();
  if (!allDates.includes(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (allDates.includes(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function renderStats(target) {
  const today = new Date();
  const from = new Date(today);
  from.setDate(today.getDate() - 6);
  const start = dateKey(from);
  const completedDistanceActivities = state.distanceActivities.filter((activity) => !activity.deletedAt);
  const activityDates = [...state.workouts.map((workout) => workout.date), ...completedDistanceActivities.map((activity) => activity.date)];
  const recent = new Set(activityDates.filter((date) => date >= start && date <= dateKey(today))).size;
  const streak = getCurrentStreak();
  const stats = [
    { label: 'Entrenamientos', value: state.workouts.length + completedDistanceActivities.length, unit: 'total', icon: '◷' },
    { label: 'Esta semana', value: recent, unit: 'días activos', icon: '✳' },
    { label: 'Racha actual', value: streak, unit: streak === 1 ? 'día' : 'días', icon: '↗' },
  ];
  target.innerHTML = stats.map((stat) => `
    <article class="stat-card"><div><p class="stat-label">${stat.label}</p><p class="stat-value">${stat.value}<span class="stat-unit">${stat.unit}</span></p></div><span class="stat-icon" aria-hidden="true">${stat.icon}</span></article>
  `).join('');
}

function captureDistanceActivityContext(date = new Date()) {
  return {
    recordedAt: date.toISOString(),
    time: foxTimeOfDay(date),
    ...(foxForecast ? {
      city: foxForecast.name,
      weather: foxForecast.weather,
      temperatureC: foxForecast.temperature,
      weatherUpdatedAt: foxForecast.updatedAt,
      weatherTimezone: foxForecast.timezone,
    } : {}),
  };
}

function getFoxActivityContext() {
  const now = new Date();
  if (distanceCompletion) {
    const { tracker, distanceKm, durationSeconds, caloriesKcal } = distanceCompletion;
    return {
      activity: tracker.type === 'cycling' ? 'cycling_done' : 'streak',
      title: `${DISTANCE_ACTIVITY_LABELS[tracker.type] || 'Actividad'} finalizada`,
      summary: 'Elegí una tarjeta de esfuerzo para guardar el recorrido.',
      details: [formatDistance(distanceKm), formatActivityDuration(durationSeconds), caloriesKcal == null ? '' : formatCalories(caloriesKcal)],
      meta: 'Esfuerzo percibido',
      live: true,
    };
  }
  if (distanceTracker) {
    const started = Boolean(distanceTracker.started);
    const distance = metersToKilometers(distanceTracker.distanceMeters);
    const duration = millisecondsToSeconds(getDistanceElapsedMs());
    const label = DISTANCE_ACTIVITY_LABELS[distanceTracker.type] || 'Actividad';
    const details = [formatDistance(distance), formatActivityDuration(duration)];
    if (distance > 0 && duration > 0) details.push(`Ritmo ${formatPace(distance, duration)}`, formatSpeed(distance, duration));
    const caloriesKcal = estimateActivityCalories({
      type: distanceTracker.type,
      distanceKm: distance,
      durationSeconds: duration,
      weightKg: getLatestWeightKg(state.measurements),
    });
    if (caloriesKcal != null) details.push(formatCalories(caloriesKcal));
    const activity = !started
      ? distanceTracker.type === 'cycling' ? 'cycling_ready' : 'warmup'
      : distanceTracker.paused
        ? distanceTracker.type === 'cycling' ? 'cycling_pause' : 'workout_rest'
        : distanceTracker.type;
    return {
      activity,
      title: !started ? `${label} lista` : distanceTracker.paused ? `${label} pausada` : `${label} en curso`,
      summary: !started
        ? `Tocá “${DISTANCE_START_LABELS[distanceTracker.type]}” cuando quieras empezar.`
        : distanceTracker.paused
          ? 'El recorrido está en pausa; podés reanudarlo cuando quieras.'
          : distanceTracker.awaitingFirstPosition
            ? 'Buscando señal GPS. El tiempo ya está corriendo.'
            : 'GPS activo. La distancia y el tiempo se actualizan mientras te movés.',
      details,
      meta: !started ? 'Lista para iniciar' : distanceTracker.paused ? 'En pausa' : 'En curso',
      live: true,
      paused: distanceTracker.paused,
    };
  }
  if (routineActivitySession) {
    const routine = state.routines.find((item) => item.id === routineActivitySession.routineId);
    const exercise = getRoutineCurrentExercise(routineActivitySession);
    if (exercise) {
      const { phase } = routineActivitySession;
      const { activityType, indoor } = getRoutineActivityContext(exercise, routine);
      const routineDayId = getWeeklyDayId(now);
      const scheduledTime = state.weeklyRoutinePlan[routineDayId] === routine.id
        ? state.weeklyRoutinePlanTime[routineDayId]
        : '';
      const isImpatient = phase === 'ready' && getRoutineScheduleState(scheduledTime, now) === 'impatient';
      const isRest = phase.startsWith('rest-');
      const title = isImpatient
        ? `${routine.name} te está esperando`
        : phase === 'ready'
          ? `${routine.name} lista`
          : phase === 'preparation'
            ? 'Preparación'
            : phase === 'activity'
              ? `${exercise.name} · serie ${routineActivitySession.setIndex + 1}`
              : phase === 'effort'
                ? 'Esfuerzo percibido'
                : isRest
                  ? phase === 'rest-between-sets' ? 'Descanso entre series' : 'Descanso entre ejercicios'
                  : `${routine.name} completada`;
      const summary = isImpatient
        ? `La hora planificada (${scheduledTime}) pasó hace 30 minutos. La rutina sigue disponible cuando quieras empezar.`
        : phase === 'ready'
          ? 'Cuando estés lista, tocá Iniciar. La actividad comienza después de 10 segundos.'
          : phase === 'preparation'
            ? 'La primera serie comienza al llegar a cero.'
            : phase === 'activity'
              ? `Ejercicio ${routineActivitySession.exerciseIndex + 1} de ${routineActivitySession.exerciseIds.length} · serie ${routineActivitySession.setIndex + 1} de ${exercise.sets}.`
              : phase === 'effort'
                ? 'Registrá el resultado y elegí cómo se sintió la serie.'
                : isRest
                  ? 'El siguiente bloque empezará automáticamente al terminar el descanso.'
                  : 'Secuencia finalizada. Guardá tus resultados para conservar el entrenamiento.';
      const phaseMeta = routineActivitySession.paused ? 'En pausa'
        : isImpatient ? 'Impaciente'
          : phase === 'effort' ? 'Esfuerzo percibido'
            : phase === 'ready' ? 'Lista'
              : phase === 'completed' ? 'Finalizada'
              : phase === 'preparation' ? 'Preparación'
                : phase === 'activity' ? 'Serie en curso'
                  : phase === 'rest-between-sets' ? 'Descanso entre series' : 'Descanso entre ejercicios';
      return {
        activity: isImpatient
          ? 'impatient'
          : phase === 'completed' && routineActivitySession.finalRpe != null
            ? routineRpeActivity(routineActivitySession.finalRpe) || getRoutineFoxActivity(phase, activityType, routineActivitySession.paused)
            : getRoutineFoxActivity(phase, activityType, routineActivitySession.paused),
        title: routineActivitySession.paused ? `${title} · en pausa` : title,
        summary,
        details: [
          phase === 'completed'
            ? `${routineActivitySession.completedSets} series completadas${routineActivitySession.finalRpe == null ? '' : ` · RPE ${routineActivitySession.finalRpe}/10`}`
            : getRoutineClockText(),
          `${exercise.sets} series · ${formatValue(exercise.goal, exercise.unit)} por serie`,
        ],
        meta: `${phaseMeta} · ${indoor ? 'Interior' : 'Exterior'}`,
        live: true,
        paused: routineActivitySession.paused,
      };
    }
  }

  if (completedRoutineSummary) {
    const finalRpe = completedRoutineSummary.finalRpe;
    return {
      activity: finalRpe == null ? 'streak' : routineRpeActivity(finalRpe) || 'streak',
      title: `${completedRoutineSummary.routineName} completada`,
      summary: finalRpe == null
        ? 'Rutina finalizada. El RPE total no se pudo calcular y quedó pendiente de ajuste.'
        : `Esfuerzo total registrado: RPE ${finalRpe}/10.`,
      details: [
        `${completedRoutineSummary.rpeSummary?.effectiveSetCount || 0} series efectivas`,
        finalRpe == null ? '' : `RPE ${finalRpe}/10`,
      ],
      meta: 'Entrenamiento completado',
    };
  }

  if (activeWorkoutSession) {
    const enteredSets = [...document.querySelectorAll('[data-exercise-id]')].filter((input) => input.value !== '');
    if (!enteredSets.length) activeWorkoutSession = null;
    else {
      const exerciseCount = new Set(enteredSets
        .map((input) => input.dataset.exerciseId)).size;
      return {
        activity: 'warmup',
        title: 'Entrenamiento en curso',
        summary: `Cargaste ${enteredSets.length} ${enteredSets.length === 1 ? 'serie' : 'series'} en ${exerciseCount} ${exerciseCount === 1 ? 'ejercicio' : 'ejercicios'}.`,
        details: [`Inicio ${new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(new Date(activeWorkoutSession.startedAt))}`],
        meta: 'Sesión activa',
        live: true,
      };
    }
  }

  if (activePage === 'historial') {
    const streak = getCurrentStreak();
    return {
      activity: 'trophies',
      title: 'Tu recorrido, a la vista',
      summary: streak ? `Tu racha actual es de ${streak} ${streak === 1 ? 'día' : 'días'} con actividad registrada.` : 'Acá vas a encontrar tus entrenamientos y recorridos.',
      details: [],
      meta: 'Progreso',
    };
  }

  const events = [];
  const addEvent = (event) => {
    const timestamp = Date.parse(event.at || '') || Date.parse(`${dateKey()}T12:00:00`);
    events.push({ ...event, timestamp });
  };
  const today = dateKey();

  state.workouts.filter((workout) => workout.date === today).forEach((workout) => {
    const entries = workout.entries || [];
    const streak = getCurrentStreak();
    const activity = workout.finalRpe == null
      ? streak >= 3 ? 'streak' : 'exhausted'
      : routineRpeActivity(workout.finalRpe) || (streak >= 3 ? 'streak' : 'exhausted');
    addEvent({
      activity,
      title: workout.finalRpe != null
        ? `Entrenamiento completado · RPE ${workout.finalRpe}/10`
        : activity === 'streak' ? 'Racha en marcha' : 'Entrenamiento registrado',
      summary: workout.finalRpe != null
        ? 'Este zorrito refleja el esfuerzo total de la rutina.'
        : activity === 'streak'
        ? `Llevás ${streak} días consecutivos con actividad registrada.`
        : `Guardaste ${entries.length} ${entries.length === 1 ? 'serie' : 'series'} de entrenamiento.`,
      details: [`${new Set(entries.map((entry) => entry.exerciseId)).size} ${new Set(entries.map((entry) => entry.exerciseId)).size === 1 ? 'ejercicio' : 'ejercicios'}`],
      at: workout.createdAt,
    });
  });

  state.distanceActivities.filter((activity) => activity.date === today && !activity.deletedAt).forEach((activity) => {
    const label = DISTANCE_ACTIVITY_LABELS[activity.type] || 'Actividad';
    const details = [formatDistance(activity.distanceKm)];
    if (activity.durationSeconds != null) {
      details.push(formatActivityDuration(activity.durationSeconds));
      details.push(`Ritmo ${formatPace(activity.distanceKm, activity.durationSeconds)}`, formatSpeed(activity.distanceKm, activity.durationSeconds));
    }
    addEvent({
      activity: 'exhausted',
      title: `${label} registrada`,
      summary: 'El recorrido quedó guardado en tu historial.',
      details,
      at: activity.updatedAt || activity.createdAt,
      distanceActivityId: activity.id,
    });
  });

  if (mascotAction?.date === today) addEvent(mascotAction);
  const latest = events.sort((left, right) => right.timestamp - left.timestamp)[0];
  if (latest) return latest;

  if (activePage === 'clima' && ['rainy', 'storm'].includes(foxWeather)) {
    return {
      activity: 'indoor',
      title: 'Una alternativa bajo techo',
      summary: foxForecast ? `${foxForecast.description} en el pronóstico de ${foxForecast.name}. Si salís, revisá los avisos oficiales.` : 'El pronóstico consultado indica condiciones para considerar una alternativa bajo techo.',
      details: [],
      meta: 'Clima consultado',
    };
  }
  const todayAssignment = state.weeklyRoutinePlan?.[getWeeklyDayId(now)] || '';
  if (todayAssignment === 'rest') {
    return {
      activity: 'bedtime',
      title: 'Hoy toca descansar',
      summary: 'La recuperación también forma parte de tu semana.',
      details: [],
      meta: 'Plan semanal · Descanso',
    };
  }
  const plannedRoutine = state.routines.find((routine) => routine.id === todayAssignment && !routine.deletedAt);
  if (plannedRoutine) {
    const scheduledTime = state.weeklyRoutinePlanTime?.[getWeeklyDayId(now)] || '';
    const scheduleState = getRoutineScheduleState(scheduledTime, now);
    const activity = scheduleState === 'impatient' ? 'impatient'
      : scheduleState === 'warmup' ? 'warmup'
        : 'welcome';
    return {
      activity,
      title: scheduleState === 'impatient'
        ? `${plannedRoutine.name} te está esperando`
        : scheduleState === 'warmup' ? `${plannedRoutine.name} lista` : `${plannedRoutine.name} te espera`,
      summary: scheduleState === 'impatient'
        ? `La hora planificada (${scheduledTime}) pasó hace 30 minutos. La rutina sigue disponible cuando quieras empezar.`
        : scheduleState === 'warmup'
          ? `Tu rutina está planificada para las ${scheduledTime}. El zorrito ya está calentando; empezá cuando quieras.`
          : `Tenés “${plannedRoutine.name}” planificada para hoy. El zorrito se prepara 15 minutos antes.`,
      details: [`${plannedRoutine.exercises.length} ${plannedRoutine.exercises.length === 1 ? 'ejercicio' : 'ejercicios'}`],
      meta: `Plan semanal · Hoy${scheduledTime ? ` · ${scheduledTime}` : ''}`,
    };
  }
  if (activePage === 'rutina') {
    return { activity: 'welcome', title: 'Tu rutina te espera', summary: 'Cuando la prepares, el zorrito va a calentar con vos.', details: [], meta: 'Rutina' };
  }
  const activity = foxTimeOfDay() === 'midnight' ? 'bedtime' : 'welcome';
  return {
    activity,
    title: activity === 'bedtime' ? 'Hora de bajar un cambio' : 'Acá estoy, a tu ritmo.',
    summary: 'Todavía no hay actividad registrada para mostrar.',
    details: [],
    meta: FOX_TIME_CONFIGS[foxTimeOfDay()]?.label || '',
  };
}

function renderFoxStatusCard(context, { renderScene = true } = {}) {
  const scene = document.querySelector('#foxStatusScene');
  const cardioActivity = context.distanceActivityId
    ? state.distanceActivities.find((activity) => activity.id === context.distanceActivityId
      && activity.date === dateKey() && !activity.deletedAt)
    : null;
  const canOpenCardioDetail = Boolean(cardioActivity && !distanceTracker && !distanceCompletion && !routineActivitySession);
  if (scene && canOpenCardioDetail) {
    scene.setAttribute('role', 'button');
    scene.setAttribute('tabindex', '0');
    scene.setAttribute('aria-label', `Abrir desglose de ${DISTANCE_ACTIVITY_LABELS[cardioActivity.type] || 'actividad'} de hoy`);
    scene.setAttribute('aria-hidden', 'false');
    scene.dataset.cardioActivityId = cardioActivity.id;
  } else if (scene) {
    scene.removeAttribute('role');
    scene.removeAttribute('tabindex');
    scene.removeAttribute('aria-label');
    scene.removeAttribute('data-cardio-activity-id');
    scene.setAttribute('aria-hidden', 'true');
  }
  if (scene) scene.classList.toggle('is-cardio-detail-trigger', canOpenCardioDetail);
  if (scene && renderScene) {
    const activity = context.activity === 'exhausted'
      ? 'effort_wiped'
      : FOX_ENGINE_ACTIVITY_META[context.activity] ? context.activity : 'welcome';
    const time = foxTimeOfDay();
    const location = FOX_ENVIRONMENTS[state.profile.foxEnvironment] ? state.profile.foxEnvironment : 'park';
    const indoor = location === 'indoor';
    scene.innerHTML = renderDailyScene({
      activity,
      weather: foxWeather,
      time,
      location,
      streak: getCurrentStreak(),
      outfit: 'sporty',
    });
    const sceneSvg = scene.querySelector('svg');
    const foxGroup = sceneSvg?.querySelector('g[transform="translate(60, 22)"]')?.cloneNode(true);
    const windowScene = sceneSvg?.querySelector('g[clip-path]');
    if (foxGroup) foxGroup.setAttribute('transform', `translate(60, ${indoor ? 4 : 41})`);
    if (activity !== 'trophies' && sceneSvg && foxGroup) {
      const template = document.createElement('template');
      template.innerHTML = FOX_ENV_ENGINE.renderBackdrop({
        time,
        weather: foxWeather,
        location,
        viewBox: indoor ? '0 330 410 240' : '0 180 410 294',
        className: 'fox-status-environment',
        parallaxSpeed: '',
      });
      const backdrop = template.content.querySelector('svg');
      if (backdrop && windowScene) {
        backdrop.setAttribute('x', '28');
        backdrop.setAttribute('y', '32');
        backdrop.setAttribute('width', '96');
        backdrop.setAttribute('height', '84');
        windowScene.replaceChildren(backdrop);
      } else if (backdrop) {
        backdrop.setAttribute('x', '0');
        backdrop.setAttribute('y', '0');
        backdrop.setAttribute('width', '320');
        backdrop.setAttribute('height', '230');
        sceneSvg.replaceChildren(backdrop, foxGroup);
      }
    }
  }
  const title = document.querySelector('#foxStatusTitle');
  const summary = document.querySelector('#foxStatusSummary');
  const meta = document.querySelector('#foxStatusMeta');
  const details = document.querySelector('#foxStatusDetails');
  const card = document.querySelector('#foxStatusCard');
  const controls = document.querySelector('#foxActivityControls');
  const pauseButton = document.querySelector('#foxActivityPause');
  const resumeButton = document.querySelector('#foxActivityResume');
  const finishButton = document.querySelector('#foxActivityFinish');
  const routineSkipButton = document.querySelector('#foxRoutineSkip');
  const routineCancelButton = document.querySelector('#foxRoutineCancel');
  const routineStartButton = document.querySelector('#foxRoutineStart');
  const routineCompleteSetButton = document.querySelector('#foxRoutineCompleteSet');
  const routineSkipRestButton = document.querySelector('#foxRoutineSkipRest');
  const routineExtendRestButton = document.querySelector('#foxRoutineExtendRest');
  const routineCloseButton = document.querySelector('#foxRoutineClose');
  const routineSaveButton = document.querySelector('#foxRoutineSave');
  const isGpsActivity = Boolean(distanceTracker || distanceCompletion);
  const isRoutineActivity = Boolean(routineActivitySession);
  const distanceReady = Boolean(distanceTracker && !distanceTracker.started);
  const routinePhase = routineActivitySession?.phase;
  const routineRunning = isRoutineActivity && !routineActivitySession.paused
    && ['preparation', 'activity', 'rest-between-sets', 'rest-between-exercises'].includes(routinePhase);
  const routineResting = isRoutineActivity && routinePhase?.startsWith('rest-');
  if (card) card.classList.toggle('is-live-activity', isGpsActivity || isRoutineActivity);
  if (card) {
    ['is-routine-preparation', 'is-routine-activity', 'is-routine-rest', 'is-routine-effort', 'is-routine-completed'].forEach((className) => card.classList.remove(className));
    if (routinePhase === 'preparation') card.classList.add('is-routine-preparation');
    else if (routinePhase === 'activity') card.classList.add('is-routine-activity');
    else if (routineResting) card.classList.add('is-routine-rest');
    else if (routinePhase === 'effort') card.classList.add('is-routine-effort');
    else if (routinePhase === 'completed') card.classList.add('is-routine-completed');
  }
  if (controls) controls.hidden = !isGpsActivity && !isRoutineActivity;
  if (pauseButton) pauseButton.hidden = !(distanceTracker?.started && !distanceTracker.paused) && !routineRunning;
  if (resumeButton) resumeButton.hidden = !(distanceTracker?.started && distanceTracker.paused) && !(isRoutineActivity && routineActivitySession.paused);
  if (finishButton) finishButton.hidden = !(distanceTracker?.started);
  if (routineStartButton) {
    routineStartButton.hidden = !distanceReady && !(isRoutineActivity && routinePhase === 'ready');
    routineStartButton.textContent = distanceReady ? DISTANCE_START_LABELS[distanceTracker.type] : 'Iniciar';
  }
  if (routineCompleteSetButton) routineCompleteSetButton.hidden = !routineRunning || routinePhase !== 'activity';
  if (routineSkipButton) routineSkipButton.hidden = !routineRunning || routinePhase !== 'activity';
  if (routineSkipRestButton) routineSkipRestButton.hidden = !routineRunning || !routineResting;
  if (routineExtendRestButton) routineExtendRestButton.hidden = !routineRunning || !routineResting;
  if (routineCancelButton) routineCancelButton.hidden = !isRoutineActivity || routinePhase === 'completed';
  if (routineCloseButton) routineCloseButton.hidden = !isRoutineActivity || routinePhase !== 'completed';
  if (routineSaveButton) routineSaveButton.hidden = !isRoutineActivity || routinePhase !== 'completed';
  if (title) title.textContent = context.title || FOX_ACTIVITY_CONFIGS[context.activity]?.label || 'A tu ritmo';
  if (summary) summary.textContent = context.summary || '';
  if (meta) meta.textContent = context.meta || '';
  if (details) {
    details.innerHTML = (context.details || []).filter(Boolean)
      .map((detail) => `<span class="fox-status-detail">${escapeHtml(detail)}</span>`)
      .join('');
  }
  renderImmersiveActivity();
}

function renderImmersiveRpeClosingActivity(overlay, {
  activity,
  time,
  weather,
  location,
  title,
  subtitle,
  isWorkout,
  indoor,
  routine,
  session,
  routineExercise,
  paceText,
}) {
  const isDistance = !isWorkout;
  const distance = distanceCompletion;
  const durationSeconds = Number(distance?.durationSeconds) || 0;
  const distanceKm = Number(distance?.distanceKm) || 0;
  const averageSpeed = formatSpeed(distanceKm, durationSeconds);
  const stats = isDistance
    ? activity === 'cycling'
      ? [
        { label: 'DISTANCIA', value: formatDistance(distanceKm) },
        { label: 'TIEMPO', value: formatActivityDuration(durationSeconds) },
        { label: 'VEL. MEDIA', value: averageSpeed },
      ]
      : [
        { label: 'DISTANCIA', value: formatDistance(distanceKm) },
        { label: 'TIEMPO', value: formatActivityDuration(durationSeconds) },
        { label: 'RITMO', value: paceText },
      ]
    : [
      { label: 'SERIE', value: `${(session.pendingResult?.setIndex ?? 0) + 1} / ${routineExercise.sets}` },
      { label: 'EJERCICIO', value: `${session.exerciseIndex + 1} / ${session.exerciseIds.length}` },
      { label: 'COMPLETADAS', value: String(session.completedSets) },
    ];
  const isRoutineSummary = isWorkout && session?.phase === 'completed';
  const rpeSummary = isRoutineSummary ? session.rpeSummary : null;
  const initialRpe = isRoutineSummary
    ? session.finalRpe ?? rpeSummary?.value ?? 5
    : rpePreviewValue;
  const summaryNote = isRoutineSummary
    ? rpeSummary?.value == null
    ? 'No hay RPE efectivo registrado. Elegí un valor con el deslizador para dejar tu percepción total.'
    : 'Estimación automática: promedio de series efectivas 60 % + RPE máximo 40 % + bonus por volumen.'
    : '';
  const summaryStats = isRoutineSummary
    ? [
    { label: 'RPE CALCULADO', value: rpeSummary?.value == null ? '—' : `${rpeSummary.value}/10` },
    { label: 'SERIES EFECTIVAS', value: String(rpeSummary?.effectiveSetCount || 0) },
    { label: 'CON RPE', value: String(rpeSummary?.scoredSetCount || 0) },
    ]
    : stats;
  const resultValue = session?.pendingResult?.value ?? routineExercise?.goal;
  const isTimed = isWorkout && routineExercise && isTimedRoutineExercise(routineExercise);
  const resultUnit = routineExercise?.unit || 'reps';
  const resultNote = isTimed ? `Tiempo registrado: ${formatValue(resultValue, resultUnit)}` : '';
  const icon = activity === 'cycling' ? '🚴'
    : activity === 'running' ? '🏃'
      : activity === 'walking' ? '🚶' : '🏋️';
  const gpsPill = isDistance
    ? distanceKm > 0 ? 'GPS · Recorrido' : 'Sin GPS · Recorrido'
    : indoor ? 'Sin GPS · Sala' : 'Sin GPS · Exterior';
  const activityNames = { cycling: 'Salida en Bicicleta', running: 'Trote Continuo', walking: 'Caminata Activa', strength: 'Circuito de Fuerza' };
  const kicker = isRoutineSummary
    ? 'RPE TOTAL · RUTINA'
    : `RPE · ${isDistance ? activityNames[activity] || 'Actividad' : routine?.name || 'Circuito de Fuerza'}`;
  const displayTitle = isRoutineSummary ? 'Resumen de rutina' : title;
  const displaySubtitle = isRoutineSummary
    ? `${routine?.name || 'Rutina'} · ${rpeSummary?.value == null ? 'Ajustá el esfuerzo si hace falta' : 'Promedio ponderado y pico de esfuerzo'}`
    : subtitle;
  const screenKey = JSON.stringify({
    activity, time, weather, location, title: displayTitle, subtitle: displaySubtitle,
    stats: summaryStats, resultValue, resultUnit, resultNote, summaryNote, isWorkout,
    isRoutineSummary, finalRpe: session?.finalRpe, kicker, gpsPill, icon, initialRpe,
    rpePreviewValue, rpePreviewConfirmed,
    prefersDark: Boolean(systemColorScheme?.matches),
  });
  if (overlay.dataset.rpeClosingKey === screenKey && overlay.querySelector('.foxlab-rpe-root')) return;

  const wasVisible = !overlay.hidden;
  destroyImmersiveDistanceMap();
  immersiveReturnFocus ||= document.activeElement;
  overlay.hidden = false;
  document.body.classList.add('has-immersive-activity');
  overlay.replaceChildren();
  overlay.dataset.rpeClosingKey = screenKey;
  overlay.dataset.stageKey = '';
  immersiveStageKey = '';

  mountRpeCierreScreen(overlay, {
    activity,
    time,
    weather,
    location: indoor ? 'indoor' : location,
    viewBox: '0 0 410 760',
    initialRpe,
    initiallyConfirmed: isRoutineSummary ? session.finalRpe != null || rpeSummary?.value != null : rpePreviewConfirmed,
    kicker,
    gpsPill,
    icon,
    title: displayTitle,
    subtitle: displaySubtitle,
    kcal: isDistance && distance?.caloriesKcal != null ? formatCalories(distance.caloriesKcal) : '',
    stats: summaryStats,
    resultValue,
    resultUnit: UNIT_LABELS[resultUnit] || resultUnit,
    resultTimed: Boolean(isTimed && !isRoutineSummary),
    resultNote,
    summaryNote,
    saveButtonLabel: isRoutineSummary ? 'Guardar RPE total' : 'Guardar RPE',
    showResultInput: Boolean(isWorkout && !isRoutineSummary && routineExercise && !isTimed),
    showSkipRpe: isWorkout && !isRoutineSummary,
    onSave: (rpe) => {
      if (isRoutineSummary) {
        session.finalRpe = rpe;
        rpePreviewValue = rpe;
        rpePreviewConfirmed = true;
        renderRoutineActivity();
        renderMascot();
        showToast(`RPE total ${rpe}/10 guardado para esta rutina.`);
      } else if (isWorkout) completeRoutineRpe(rpe);
      else saveDistanceCompletion(rpe);
    },
    onSkip: () => completeRoutineRpe(null),
    onClose: () => {
      if (isRoutineSummary) return closeCompletedRoutine();
      if (isWorkout) return cancelRoutineActivity();
      else return cancelDistanceActivity();
    },
    onChange: ({ rpe }) => {
      rpePreviewValue = rpe;
      rpePreviewConfirmed = true;
    },
  });

  const screen = overlay.querySelector('.foxlab-rpe-root');
  if (!screen) return;
  screen.tabIndex = -1;
  if (!wasVisible) screen.focus({ preventScroll: true });
}

function renderImmersiveActivity() {
  const overlay = document.querySelector('#foxImmersiveActivity');
  if (!overlay) return;

  const isDistanceComplete = Boolean(distanceCompletion);
  const isDistance = Boolean(distanceTracker || distanceCompletion);
  const session = routineActivitySession;
  const routine = session && state.routines.find((item) => item.id === session.routineId);
  const active = isDistance || Boolean(session && routine);

  if (!active) {
    const wasVisible = !overlay.hidden;
    destroyImmersiveDistanceMap();
    overlay.hidden = true;
    overlay.replaceChildren();
    overlay.dataset.stageKey = '';
    overlay.dataset.rpeClosingKey = '';
    document.body.classList.remove('has-immersive-activity');
    immersiveStageKey = '';
    if (wasVisible && immersiveReturnFocus?.isConnected && !immersiveReturnFocus.disabled && !immersiveReturnFocus.hidden && immersiveReturnFocus.getClientRects().length > 0) {
      immersiveReturnFocus.focus({ preventScroll: true });
    }
    immersiveReturnFocus = null;
    return;
  }

  const time = foxTimeOfDay();
  const location = ['park', 'urban', 'suburb', 'rural', 'coastal'].includes(state.profile.foxEnvironment)
    ? state.profile.foxEnvironment : 'park';
  const weather = foxWeather;
  const outfit = 'sporty';
  let activityType = '';
  let indoor = true;
  let mode;
  let phase = '';
  let paused = false;
  let title = '';
  let seriesMeta = '';
  let timerText = '';
  let distanceText = '0,00 km';
  let paceText = '—';
  let maxSpeedText = '—';
  let targetKmText = '—';
  let rpePrompt = false;
  let isWorkout = false;
  let routineExercise = null;
  let exerciseDescription = '';
  let stageStatus = '';

  if (isDistance) {
    const tracker = distanceCompletion?.tracker || distanceTracker;
    const durationSeconds = distanceCompletion?.durationSeconds ?? millisecondsToSeconds(getDistanceElapsedMs());
    const distanceKm = distanceCompletion?.distanceKm ?? metersToKilometers(tracker.distanceMeters);
    const activityLabel = DISTANCE_ACTIVITY_LABELS[tracker.type] || 'Actividad';
    const distanceReady = !isDistanceComplete && !tracker.started;
    const awaitingGps = !isDistanceComplete && tracker.started && !tracker.paused && tracker.awaitingFirstPosition;
    activityType = tracker.type;
    indoor = false;
    mode = isDistanceComplete
      ? tracker.type === 'cycling' ? 'cycling_done' : 'streak'
      : distanceReady
        ? tracker.type === 'cycling' ? 'cycling_ready' : 'warmup'
        : tracker.paused
          ? tracker.type === 'cycling' ? 'cycling_pause' : 'workout_rest'
          : tracker.type;
    paused = Boolean(tracker.paused);
    title = activityLabel;
    seriesMeta = tracker.plannedRoute?.name || (isDistanceComplete ? 'Recorrido finalizado' : 'Recorrido GPS real');
    timerText = distanceReady ? 'Lista' : formatActivityDuration(durationSeconds);
    distanceText = formatDistance(distanceKm);
    paceText = formatPace(distanceKm, durationSeconds);
    maxSpeedText = tracker.maxSpeedKmh > 0
      ? formatSpeedKmh(tracker.maxSpeedKmh)
      : '—';
    targetKmText = tracker.plannedRoute?.distanceKm
      ? formatDistance(tracker.plannedRoute.distanceKm)
      : '—';
    rpePrompt = isDistanceComplete;
    stageStatus = isDistanceComplete ? 'RECORRIDO FINALIZADO'
      : distanceReady ? 'SALIDA LISTA'
        : paused ? 'RUTA EN PAUSA'
          : awaitingGps ? 'BUSCANDO GPS' : 'RUTA EN CURSO';
  } else {
    isWorkout = true;
    phase = session.phase;
    paused = session.paused;
    const routineDayId = getWeeklyDayId();
    const scheduledTime = state.weeklyRoutinePlan[routineDayId] === routine.id
      ? state.weeklyRoutinePlanTime[routineDayId]
      : '';
    const isImpatient = phase === 'ready'
      && getRoutineScheduleState(scheduledTime) === 'impatient';
    routineExercise = getRoutineCurrentExercise(session)
      || routine.exercises.find((item) => item.id === session.exerciseIds[session.exerciseIds.length - 1]);
    exerciseDescription = phase === 'completed'
      ? ''
      : routineExercise?.description?.trim() || '';
    const routineContext = getRoutineActivityContext(routineExercise, routine);
    activityType = routineContext.activityType;
    indoor = routineContext.indoor;
    mode = isImpatient ? 'impatient' : getRoutineFoxActivity(phase, routineContext.activityType, paused);
    const exerciseMeta = routineExercise
      ? `Ejercicio ${session.exerciseIndex + 1} de ${session.exerciseIds.length} · serie ${session.setIndex + 1} de ${routineExercise.sets} · ${formatValue(routineExercise.goal, routineExercise.unit)}`
      : `${session.completedSets} series completadas`;
    title = isImpatient
      ? `${routine.name} te está esperando`
      : phase === 'effort'
      ? 'Esfuerzo de la serie'
      : phase === 'completed'
        ? `${routine.name} completada`
        : routineExercise?.name || routine.name;
    seriesMeta = `${routine.name} · ${exerciseMeta}`;
    timerText = phase === 'ready' ? 'Lista'
      : phase === 'effort' ? 'RPE'
        : phase === 'completed' ? '✓' : getRoutineClockText();
    rpePrompt = phase === 'effort' || phase === 'completed';
    stageStatus = paused ? 'EN PAUSA'
      : isImpatient ? 'IMPACIENTE'
      : phase === 'ready' ? 'RUTINA LISTA'
        : phase === 'preparation' ? 'PREPARACIÓN'
          : phase === 'activity' ? 'SERIE EN CURSO'
            : phase.startsWith('rest-') ? 'DESCANSO'
              : phase === 'effort' ? 'ESFUERZO PERCIBIDO'
                : 'RUTINA COMPLETADA';
  }

  if (rpePrompt && !overlay.querySelector('.foxlab-rpe-root')) {
    rpePreviewValue = 5;
    rpePreviewConfirmed = false;
  } else if (!rpePrompt) {
    rpePreviewValue = 5;
    rpePreviewConfirmed = false;
  }

  if (rpePrompt) {
    renderImmersiveRpeClosingActivity(overlay, {
      activity: activityType,
      time,
      weather,
      location,
      title: isWorkout ? routineExercise?.name || routine?.name || title : title,
      subtitle: isWorkout ? seriesMeta : (distanceCompletion?.tracker?.plannedRoute?.name || seriesMeta),
      isWorkout,
      indoor,
      routine,
      session,
      routineExercise,
      paceText,
    });
    return;
  }
  overlay.dataset.rpeClosingKey = '';

  const stageKey = JSON.stringify({
    mode, phase, paused, title, seriesMeta, time, weather, location, outfit,
    targetKmText, rpePrompt, isWorkout, activityType, indoor, exerciseDescription,
  });
  const wasVisible = !overlay.hidden;
  overlay.hidden = false;
  document.body.classList.add('has-immersive-activity');
  if (stageKey !== immersiveStageKey) {
    destroyImmersiveDistanceMap();
    immersiveReturnFocus ||= document.activeElement;
    overlay.innerHTML = renderImmersiveWorkoutStage({
      mode,
      activityType,
      exerciseTitle: escapeHtml(title),
      exerciseDescription: escapeHtml(exerciseDescription),
      seriesMeta: escapeHtml(seriesMeta),
      timerText: escapeHtml(timerText),
      distanceText: escapeHtml(distanceText),
      paceText: escapeHtml(paceText),
      maxSpeedText: escapeHtml(maxSpeedText),
      targetKmText: escapeHtml(targetKmText),
      indoor,
      location,
      time,
      weather,
      outfit,
      palette: 'editorial',
    });
    const stage = overlay.firstElementChild;
    if (!stage) return;
    stage.className = 'fox-immersive-stage';
    stage.classList.toggle('is-night', Boolean(FOX_ENGINE_TIME_CONFIGS[time]?.isNight));
    stage.classList.toggle('is-paused', paused);
    stage.classList.toggle('is-routine-completed', isWorkout && phase === 'completed');
    stage.classList.toggle('is-walking', activityType === 'walking');
    stage.classList.toggle('has-distance-map', isDistance);
    stage.dataset.rpePrompt = String(rpePrompt);
    stage.dataset.mapView = getImmersiveMapView();
    stage.tabIndex = -1;
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', isWorkout ? 'Rutina en curso' : `${DISTANCE_ACTIVITY_LABELS[activityType]} en curso`);
    const [background, topHud, bottomHud] = stage.children;
    if (background) {
      const sourceSvg = background.querySelector('svg');
      const foxGroup = sourceSvg?.querySelector('g[transform="translate(30, 225) scale(1.7)"]')?.cloneNode(true);
      background.innerHTML = FOX_ENV_ENGINE.renderBackdrop({
        time,
        weather,
        location: indoor ? 'indoor' : location,
        viewBox: '0 0 400 720',
        className: 'fox-immersive-backdrop',
        parallaxSpeed: activityType === 'running' || activityType === 'cycling'
          ? 'parallax-fast'
          : activityType === 'walking' ? 'parallax-slow' : '',
      });
      if (foxGroup) background.querySelector('svg')?.append(foxGroup);
      background.className = 'fox-immersive-background';
    }
    if (topHud) topHud.className = 'fox-immersive-hud-top';
    if (bottomHud) bottomHud.className = 'fox-immersive-hud-bottom';
    const badgeRow = topHud?.children[0];
    badgeRow?.classList.add('fox-immersive-badges');
    badgeRow?.children[0]?.classList.add('fox-immersive-badge', 'fox-immersive-status');
    badgeRow?.children[1]?.classList.add('fox-immersive-badge', 'fox-immersive-secondary-badge');
    const titleCard = topHud?.children[1];
    titleCard?.classList.add('fox-immersive-title-card');
    titleCard?.children[0]?.classList.add('fox-immersive-title-copy');
    titleCard?.children[1]?.classList.add('fox-immersive-timer');
    const metrics = topHud?.children[2];
    if (metrics) {
      metrics.className = 'fox-immersive-metrics';
      [...metrics.children].forEach((metric) => metric.classList.add('fox-immersive-metric'));
    }
    const primaryButton = bottomHud?.querySelector('.fox-immersive-primary-action')
      || bottomHud?.querySelector('[data-action="complete-set"]');
    const secondaryRow = primaryButton?.nextElementSibling;
    primaryButton?.classList.add('fox-immersive-primary-action');
    secondaryRow?.classList.add('fox-immersive-secondary-actions');
    secondaryRow?.classList.toggle('has-extra-control', Boolean(isWorkout && phase.startsWith('rest-')));
    [...(secondaryRow?.querySelectorAll('button') || [])].forEach((button) => button.classList.add('fox-immersive-control'));
    if (isDistance && primaryButton && secondaryRow) {
      secondaryRow.classList.add('is-distance-controls');
      secondaryRow.insertBefore(primaryButton, secondaryRow.firstChild);
    }
    immersiveStageKey = stageKey;
    if (!wasVisible) stage.focus({ preventScroll: true });
  }

  const stage = overlay.firstElementChild;
  if (!stage) return;
  stage.classList.toggle('is-night', Boolean(FOX_ENGINE_TIME_CONFIGS[time]?.isNight));
  stage.classList.toggle('is-paused', paused);
  stage.classList.toggle('is-routine-completed', isWorkout && phase === 'completed');
  stage.classList.toggle('is-walking', activityType === 'walking');
  stage.dataset.rpePrompt = String(rpePrompt);
  stage.dataset.mapView = isDistance ? getImmersiveMapView() : 'full';
  const topHud = stage.children[1];
  const bottomHud = stage.children[2];
  const badgeRow = topHud?.children[0];
  const statusBadge = badgeRow?.children[0];
  const secondaryBadge = badgeRow?.children[1];
  const titleCopy = topHud?.children[1]?.children[0];
  const titleNode = titleCopy?.querySelector('h3');
  const metaNode = titleCopy?.querySelector('p');
  const timerNode = topHud?.children[1]?.children[1];
  if (statusBadge) statusBadge.textContent = stageStatus;
  if (secondaryBadge) secondaryBadge.textContent = isWorkout
    ? seriesMeta
    : isDistance && !isDistanceComplete && !distanceTracker?.started
      ? 'Lista para empezar'
      : activityType === 'cycling' ? `Objetivo · ${targetKmText}` : paused ? 'En pausa' : 'Tiempo';
  if (titleNode) {
    titleNode.textContent = title;
    titleNode.setAttribute('aria-live', 'polite');
  }
  if (metaNode) metaNode.textContent = seriesMeta;
  if (timerNode) timerNode.textContent = timerText;

  const metrics = topHud?.children[2];
  if (metrics) {
    for (const metric of metrics.children) {
      const labelNode = metric.querySelector('p, span');
      const label = labelNode?.textContent.trim().toUpperCase() || '';
      const valueNodes = metric.querySelectorAll('p, span');
      const valueNode = valueNodes[1];
      if (!valueNode) continue;
      if (label.includes('DISTANCIA') || label.includes('KM RECORRIDOS')) valueNode.textContent = distanceText;
      else if (label.includes('RITMO')) valueNode.textContent = paceText;
      else if (label.includes('VELOCIDAD MÁXIMA')) valueNode.textContent = maxSpeedText;
      else if (label.includes('KM OBJETIVOS')) valueNode.textContent = `${distanceText} / ${targetKmText}`;
    }
  }

  const primaryButton = bottomHud?.querySelector('.fox-immersive-primary-action')
    || bottomHud?.querySelector('[data-action="complete-set"]');
  const secondaryButtons = [...(bottomHud?.querySelectorAll('.fox-immersive-secondary-actions button') || [])]
    .filter((button) => button !== primaryButton);
  const setButton = (button, label, action, { hidden = false, disabled = false, ariaLabel = '', showLock = true } = {}) => {
    if (!button) return;
    button.textContent = label;
    button.dataset.action = action;
    button.type = 'button';
    button.hidden = hidden;
    button.disabled = disabled;
    button.classList.toggle('is-locked', disabled);
    if (disabled && showLock) {
      const lock = document.createElement('span');
      lock.className = 'fox-immersive-lock';
      lock.setAttribute('aria-hidden', 'true');
      lock.textContent = '🔒 ';
      button.prepend(lock);
      button.setAttribute('aria-label', ariaLabel || `${label}: no disponible en esta etapa`);
    } else if (ariaLabel) {
      button.setAttribute('aria-label', ariaLabel);
      button.title = ariaLabel;
    } else {
      button.removeAttribute('aria-label');
      button.removeAttribute('title');
    }
  };
  if (isDistance) {
      const tracker = distanceCompletion?.tracker || distanceTracker;
      const setIconButton = (button, action, icon, label, disabled = false) => {
        setButton(button, '', action, { disabled, ariaLabel: label, showLock: false });
        if (button) {
          button.innerHTML = icon;
          button.classList.add('is-icon-control');
        }
      };
      if (!tracker.started) {
        setButton(primaryButton, DISTANCE_START_LABELS[tracker.type] || 'Iniciar actividad', 'start-distance');
        setIconButton(secondaryButtons[0], 'pause-distance', IMMERSIVE_DISTANCE_ICONS.pause, 'Pausar actividad', true);
        setButton(secondaryButtons[1], '', '', { hidden: true });
        setIconButton(secondaryButtons[2], 'cancel-distance', IMMERSIVE_DISTANCE_ICONS.cancel, 'Cancelar actividad');
      } else {
        setButton(primaryButton, 'Finalizar recorrido ✓', 'finish-distance');
        setIconButton(
          secondaryButtons[0],
          paused ? 'resume-distance' : 'pause-distance',
          paused ? IMMERSIVE_DISTANCE_ICONS.resume : IMMERSIVE_DISTANCE_ICONS.pause,
          paused ? 'Reanudar actividad' : 'Pausar actividad',
        );
        setButton(secondaryButtons[1], '', '', { hidden: true });
        setIconButton(secondaryButtons[2], 'cancel-distance', IMMERSIVE_DISTANCE_ICONS.cancel, 'Cancelar actividad');
      }
      setButton(secondaryButtons[3], '', '', { hidden: true });
    } else if (session?.phase === 'completed') {
      const hasResults = [...document.querySelectorAll('[data-exercise-id]')].some((input) => input.value !== '');
      setButton(primaryButton, hasResults ? 'Guardar entrenamiento ✓' : 'Cerrar rutina', hasResults ? 'save-workout' : 'close-routine');
      setButton(secondaryButtons[0], hasResults ? 'Cerrar' : '', hasResults ? 'close-routine' : '', { hidden: !hasResults });
      setButton(secondaryButtons[1], '', '', { hidden: true });
      setButton(secondaryButtons[2], '', '', { hidden: true });
      setButton(secondaryButtons[3], '', '', { hidden: true });
    } else if (session?.phase === 'ready') {
      setButton(primaryButton, 'Iniciar', 'start-routine');
      setButton(secondaryButtons[0], 'Pausar', 'pause-routine', { disabled: true });
      setButton(secondaryButtons[1], 'Saltar ejercicio', 'skip-exercise', { disabled: true });
      setButton(secondaryButtons[2], 'Cancelar', 'cancel-routine');
      setButton(secondaryButtons[3], '', '', { hidden: true });
    } else if (session?.phase?.startsWith('rest-')) {
      setButton(primaryButton, 'Saltar descanso', 'skip-rest', { disabled: Boolean(session.paused) });
      setButton(secondaryButtons[0], session.paused ? 'Reanudar' : 'Pausar', session.paused ? 'resume-routine' : 'pause-routine');
      setButton(secondaryButtons[1], 'Saltar ejercicio', 'skip-exercise', { disabled: true });
      setButton(secondaryButtons[2], 'Cancelar', 'cancel-routine');
      setButton(secondaryButtons[3], '＋30 s', 'extend-rest', { disabled: Boolean(session.paused) });
    } else {
      const isPreparation = session?.phase === 'preparation';
      setButton(
        primaryButton,
        session?.paused ? 'Serie en pausa' : isPreparation ? 'Serie en preparación' : 'Completar serie ✓',
        'complete-set',
        { disabled: Boolean(session?.paused || isPreparation) },
      );
      setButton(secondaryButtons[0], session?.paused ? 'Reanudar' : 'Pausar', session?.paused ? 'resume-routine' : 'pause-routine');
      setButton(secondaryButtons[1], 'Saltar ejercicio', 'skip-exercise', { disabled: Boolean(session?.paused || isPreparation) });
      setButton(secondaryButtons[2], 'Cancelar', 'cancel-routine');
      setButton(secondaryButtons[3], '', '', { hidden: true });
  }

  if (isDistance) {
    renderImmersiveDistanceMap(bottomHud, distanceCompletion?.tracker || distanceTracker, {
      showControls: !isDistanceComplete,
      completed: isDistanceComplete,
    });
  } else destroyImmersiveDistanceMap();
}

async function handleImmersiveStageClick(event) {
  const mapViewButton = event.target.closest('button[data-map-view]');
  if (mapViewButton?.closest('#foxImmersiveActivity')) {
    if (['partial', 'full', 'hidden'].includes(mapViewButton.dataset.mapView)) {
      setImmersiveMapView(mapViewButton.dataset.mapView);
      if (distanceTracker) {
        invalidateImmersiveDistanceMap();
        renderDistanceTracker();
        requestAnimationFrame(() => resizeFoxLabMap('immersive'));
      }
    }
    return;
  }
  const button = event.target.closest('button[data-action]');
  if (!button || !button.closest('#foxImmersiveActivity')) return;
  switch (button.dataset.action) {
    case 'start-routine':
      startRoutinePreparation();
      break;
    case 'pause-routine':
      pauseRoutineActivity();
      break;
    case 'resume-routine':
      resumeRoutineActivity();
      break;
    case 'complete-set':
      completeRoutineSet();
      break;
    case 'skip-exercise':
      skipRoutineExercise();
      break;
    case 'skip-rest':
      skipRoutineRest();
      break;
    case 'extend-rest':
      extendRoutineRest();
      break;
    case 'cancel-routine':
      await cancelRoutineActivity();
      break;
    case 'save-workout':
      saveWorkout();
      break;
    case 'close-routine':
      closeCompletedRoutine();
      break;
    case 'pause-distance':
      pauseDistanceGps();
      break;
    case 'start-distance':
      startDistanceGps();
      break;
    case 'resume-distance':
      startDistanceGps();
      break;
    case 'finish-distance':
      finishDistanceGps();
      break;
    case 'cancel-distance':
      event.preventDefault();
      await cancelDistanceActivity();
      break;
    default:
      break;
  }
}

function renderMascot() {
  const context = getFoxActivityContext();
  const time = foxTimeOfDay();
  const foxName = String(state.profile.foxName || '').trim();
  const foxState = {
    activity: context.activity,
    weather: foxWeather,
    time,
    location: FOX_ENVIRONMENTS[state.profile.foxEnvironment] ? state.profile.foxEnvironment : 'park',
    streak: getCurrentStreak(),
  };
  const avatar = document.querySelector('#foxAvatar');
  if (avatar) {
    avatar.innerHTML = renderFoxAvatar(foxState);
    avatar.title = foxName ? `${foxName}, tu zorrito compañero` : 'Tu zorrito compañero';
  }
  const companionLabel = document.querySelector('#foxStatusCompanion');
  if (companionLabel) companionLabel.textContent = foxName ? `TU COMPAÑERO · ${foxName}` : 'TU COMPAÑERO';

  const hero = document.querySelector('#hero-card');
  const background = document.querySelector('#heroBgSvg');
  const character = document.querySelector('#heroFoxContainer');
  if (hero) hero.hidden = Boolean(distanceTracker || distanceCompletion || routineActivitySession);
  if (hero) {
    hero.style.removeProperty('background');
    hero.classList.toggle('is-indoor-environment', foxState.location === 'indoor');
  }
  if (background) {
    const backdropOptions = {
      time: foxState.time,
      weather: foxState.weather,
      location: foxState.location,
      parallaxSpeed: '',
    };
    background.innerHTML = FOX_ENV_ENGINE.renderBackdrop({
      ...backdropOptions,
      viewBox: '0 180 410 190',
      className: 'fox-hero-background',
    }) + FOX_ENV_ENGINE.renderBackdrop({
      ...backdropOptions,
      viewBox: '0 430 410 100',
      className: 'fox-hero-ground',
      groundOnly: true,
      preserveAspectRatio: 'none',
    });
  }
  if (character) {
    character.innerHTML = renderFoxOnly({
      ...foxState,
      activity: FOX_ENGINE_ACTIVITY_META[foxState.activity] ? foxState.activity : 'welcome',
      palette: 'editorial',
    });
    const foxSvg = character.querySelector('svg');
    foxSvg?.setAttribute('viewBox', '20 25 160 160');
    foxSvg?.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  }

  const timeLabel = FOX_TIME_CONFIGS[time]?.label || 'Hoy';
  const pill = document.querySelector('#heroStatusPill');
  if (pill) {
    const forecastText = foxForecast
      ? `${foxForecast.symbol} ${foxForecast.description} (${Math.round(foxForecast.temperature)}°C)`
      : navigator.onLine ? 'Pronóstico sin consultar' : 'Clima sin conexión';
    pill.textContent = `${timeLabel} · ${forecastText}`;
  }
  const subtitle = document.querySelector('#homeHeroSubtitle');
  if (subtitle) {
    if (!foxForecast) {
      subtitle.textContent = navigator.onLine
        ? 'Tu rutina te espera. Consultá el clima cuando quieras ver condiciones reales para una localidad.'
        : 'Sin conexión: tus rutinas y registros siguen disponibles; el pronóstico no está actualizado.';
    } else {
      const temperature = `${Math.round(foxForecast.temperature)} °C`;
      const updated = [foxForecast.updatedAt, foxForecast.timezone].filter(Boolean).join(' ');
      const weatherNote = ['rainy', 'storm'].includes(foxWeather)
        ? ' Si salís, revisá los avisos oficiales o considerá una alternativa bajo techo.'
        : '';
      subtitle.textContent = `Pronóstico de ${foxForecast.name}: ${foxForecast.description}, ${temperature}. Dato: ${updated}.${weatherNote}`;
    }
  }
  renderFoxStatusCard(context);
}

function setMascotAction(activity, summary = '') {
  mascotAction = {
    activity,
    title: activity === 'indoor' ? 'Alternativa bajo techo' : FOX_ACTIVITY_CONFIGS[activity]?.label,
    summary: summary || 'Elegiste una alternativa bajo techo para hoy.',
    details: [],
    at: new Date().toISOString(),
    date: dateKey(),
    meta: 'Elección de hoy',
  };
  renderMascot();
}

const UPCOMING_DAY_OFFSETS = [
  { offset: 1, label: 'Mañana' },
  { offset: 2, label: 'Pasado mañana' },
  { offset: 3, label: 'En 3 días' },
];

function renderUpcomingDays(now = new Date()) {
  const list = document.querySelector('#upcomingDaysList');
  if (!list) return;
  const routines = state.routines.filter((routine) => !routine.deletedAt);
  const days = UPCOMING_DAY_OFFSETS.map(({ offset, label: relativeLabel }) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const day = WEEK_DAYS.find((item) => item.dayOfWeek === date.getDay());
    const assignment = state.weeklyRoutinePlan[day.id];
    const routine = routines.find((item) => item.id === assignment);
    return { day, relativeLabel, assignment: assignment === 'rest' || routine ? assignment : '', routine };
  });
  if (!days.some((item) => item.assignment)) {
    list.innerHTML = '<p class="empty-note">Todavía no planificaste los próximos días. Asignalos en “Ver semana”.</p>';
    return;
  }
  list.innerHTML = days.map(({ day, relativeLabel, assignment, routine }) => {
    const time = state.weeklyRoutinePlanTime[day.id];
    const title = assignment === 'rest' ? 'Descanso' : routine?.name || 'Sin asignar';
    const detail = `${day.label}${time && routine ? ` · ${time}` : ''}`;
    return `<button class="weekly-routine-day upcoming-day" type="button" data-upcoming-day="${day.id}" aria-label="${escapeHtml(relativeLabel)}, ${escapeHtml(day.label)}: ${escapeHtml(title)}${time && routine ? `, ${escapeHtml(time)}` : ''}">
      <span class="weekly-routine-fox-scene" aria-hidden="true">${renderWeeklyFoxScene(day.id, assignment, 'upcoming')}</span>
      <span class="weekly-routine-day-heading"><span class="weekly-routine-day-name">${escapeHtml(relativeLabel)}</span></span>
      <span class="weekly-routine-day-copy"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></span>
    </button>`;
  }).join('');
}

function renderHome() {
  const name = String(state.profile.name || '').trim();
  document.querySelector('#welcomeTitle').innerHTML = `Hola${name ? `, ${escapeHtml(name)}` : ''}, <span class="accent-text">vamos a tu ritmo.</span>`;
  renderStats(document.querySelector('#homeStats'));
  renderUpcomingDays();
  const preview = document.querySelector('#homeRoutinePreview');
  const routine = getActiveRoutine();
  if (!routine?.exercises.length) {
    preview.innerHTML = `<p class="routine-preview-name">${escapeHtml(routine?.name || 'Rutina')}</p><p class="empty-note">Todavía no tiene ejercicios. Agregalos en Rutina.</p>`;
    return;
  }
  preview.innerHTML = `<p class="routine-preview-name">${escapeHtml(routine.name)} · ${state.routines.filter((item) => !item.deletedAt).length} ${state.routines.filter((item) => !item.deletedAt).length === 1 ? 'rutina guardada' : 'rutinas guardadas'}</p><div class="preview-list">${routine.exercises.slice(0, 3).map((exercise) => `
    <div class="preview-row"><span>${escapeHtml(exercise.name)}</span><span>${exercise.sets} × ${formatValue(exercise.goal, exercise.unit)}</span></div>
  `).join('')}</div>${routine.exercises.length > 3 ? `<p class="empty-note">${routine.exercises.length - 3} ejercicios más en esta rutina</p>` : ''}`;
}

function getHydrationSceneOptions() {
  const temperature = foxForecast && Number.isFinite(foxForecast.temperature)
    ? foxForecast.temperature < 14 ? 'cold' : foxForecast.temperature > 27 ? 'hot' : 'mild'
    : null;
  return {
    time: foxTimeOfDay(),
    weather: foxForecast ? foxWeather : null,
    temperature,
  };
}

function updateHydrationScene() {
  // Este es el punto al que ya llega cada cambio de clima o de pestaña visible: de paso se actualizan las tarjetas de actividad.
  syncActivityCardScenes();
  const stage = document.querySelector('#water-table-stage');
  if (!stage) return;
  const options = getHydrationSceneOptions();
  const sceneKey = `${options.time}|${options.weather || ''}|${options.temperature || ''}`;
  if (stage.dataset.sceneKey !== sceneKey) {
    stage.innerHTML = renderHydrationTableSVG({
      ml: Number(stage.dataset.ml) || 0,
      bottleSize: Number(stage.dataset.bottleSize) || 500,
      ...options,
    });
    stage.dataset.sceneKey = sceneKey;
  }
  const timeConfig = FOX_TIME_CONFIGS[options.time];
  const badge = document.querySelector('#waterSceneBadge');
  if (badge && timeConfig) badge.textContent = `${timeConfig.icon} ${timeConfig.label}`;
}

function renderHydration() {
  const entries = state.waterEntries.filter((entry) => entry.date === dateKey() && !entry.deletedAt);
  const total = calculateHydrationTotalMl(entries);
  const configuredBottleSize = Number(state.profile.waterBottleMl);
  const bottleSize = Number.isInteger(configuredBottleSize) && configuredBottleSize >= 100 && configuredBottleSize <= 5000
    ? configuredBottleSize
    : 500;
  const target = Number(state.profile.waterTargetMl);
  const hasTarget = Number.isInteger(target) && target > 0;
  const sceneOptions = getHydrationSceneOptions();
  document.querySelector('#hydrationCardMount').innerHTML = renderHydrationCard({
    ml: total,
    bottleSize,
    ...sceneOptions,
  });
  updateHydrationScene();
  const goalContainer = document.querySelector('#waterGoalContainer');
  const goalMessage = document.querySelector('#waterGoalMessage');

  document.querySelector('#waterBottleSize').value = bottleSize;
  document.querySelector('#waterTarget').value = hasTarget ? target : '';
  goalContainer.hidden = !hasTarget;
  if (hasTarget) {
    goalMessage.textContent = total > target
      ? `El registro supera tu referencia personal. Las botellas adicionales muestran el excedente; no hace falta seguir tomando para completar un número.`
      : 'La botella principal representa tu referencia personal; las adicionales aparecen solo si el registro la supera.';
    document.querySelector('#waterTargetLabel').textContent = formatWaterVolume(target);
  }

  const recentEntries = [...entries].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  document.querySelector('#waterHistoryCount').textContent = recentEntries.length
    ? `(${recentEntries.length} ${recentEntries.length === 1 ? 'registro' : 'registros'})`
    : '(sin registros)';
  document.querySelector('#waterTodayEntries').innerHTML = recentEntries.length
    ? recentEntries.map((entry) => {
      const time = new Date(entry.createdAt);
      const timeLabel = Number.isNaN(time.getTime())
        ? ''
        : new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(time);
      return `<li><span>${timeLabel ? `${timeLabel} · ` : ''}${formatWaterVolume(entry.amountMl)}</span><button class="text-button water-remove" type="button" data-remove-water="${escapeHtml(entry.id)}" aria-label="Quitar registro de ${formatWaterVolume(entry.amountMl)}">Quitar</button></li>`;
    }).join('')
    : '<li class="empty-note">Todavía no anotaste agua hoy.</li>';
}

function addWaterEntry(amount) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 10000) {
    showToast('Ingresá una cantidad entera entre 1 y 10.000 ml.');
    return;
  }
  const now = new Date().toISOString();
  const entry = { id: makeId('water'), date: dateKey(), amountMl: amount, createdAt: now, updatedAt: now };
  state.waterEntries.push(entry);
  if (persist()) {
    renderHydration();
    renderMascot();
    showToast('Registro de agua guardado.');
  } else state.waterEntries.pop();
}

function renderSleep() {
  const records = state.sleepRecords.filter((record) => !record.deletedAt);
  const todayDate = dateKey();
  const todayRecord = records.find((record) => record.wakeDate === todayDate);
  const form = document.querySelector('#sleepForm');
  const loadedRecord = todayRecord ? `${todayRecord.id}:${todayRecord.updatedAt || ''}` : 'none';
  if (form.dataset.loadedRecord !== loadedRecord) {
    form.elements.bedTime.value = todayRecord?.bedTime || '';
    form.elements.wakeTime.value = todayRecord?.wakeTime || '';
    const sleepParts = todayRecord ? splitSleepDurationMinutes(todayRecord.durationMinutes) : null;
    form.elements.sleepHours.value = sleepParts?.hours ?? '';
    form.elements.sleepMinutes.value = sleepParts?.minutes ?? '0';
    form.dataset.loadedRecord = loadedRecord;
  }

  const historyGrid = document.querySelector('#sleep-history-grid');
  const recentDays = Array.from({ length: 5 }, (_, index) => {
    const date = new Date(`${todayDate}T12:00:00`);
    date.setDate(date.getDate() - (4 - index));
    return { date, dateKey: dateKey(date) };
  });
  let selectedDate = historyGrid.dataset.selectedDate || todayDate;
  if (!recentDays.some((day) => day.dateKey === selectedDate)) selectedDate = todayDate;
  historyGrid.dataset.selectedDate = selectedDate;
  const selectedRecord = records.find((record) => record.wakeDate === selectedDate);
  const hasDraftDuration = selectedDate === todayDate && form.elements.sleepHours.value !== '';
  const draftDuration = calculateSleepDurationMinutes(
    form.elements.sleepHours.value || 0,
    form.elements.sleepMinutes.value || 0,
  );
  const displayRecord = hasDraftDuration
    ? {
      ...todayRecord,
      bedTime: form.elements.bedTime.value,
      wakeTime: form.elements.wakeTime.value,
      durationMinutes: draftDuration,
    }
    : selectedRecord;
  const isDraft = Boolean(displayRecord && hasDraftDuration && (
    !todayRecord
    || displayRecord.durationMinutes !== todayRecord.durationMinutes
    || displayRecord.bedTime !== todayRecord.bedTime
    || displayRecord.wakeTime !== todayRecord.wakeTime
  ));
  const visual = sleepVisualState(displayRecord?.durationMinutes ?? null);
  const stage = document.querySelector('#sleep-fox-stage');
  stage.className = `sleep-fox-stage sleep-state-${visual.key}`;
  document.querySelector('#sleep-fox-avatar').innerHTML = renderFoxOnly({ activity: visual.activity, outfit: 'casual' });
  document.querySelector('#sleep-fox-pill').className = `sleep-fox-pill sleep-fox-pill--${visual.key}`;
  document.querySelector('#sleep-fox-pill').textContent = visual.label;
  document.querySelector('#sleep-fox-headline').textContent = visual.headline;
  document.querySelector('#sleep-fox-sub').textContent = isDraft ? `Vista previa · ${visual.description}` : visual.description;

  const selectedDay = new Date(`${selectedDate}T12:00:00`);
  const weekday = new Intl.DateTimeFormat('es-AR', { weekday: 'long' }).format(selectedDay).toLocaleUpperCase('es-AR');
  document.querySelector('#sleep-card-kicker').textContent = `DESCANSO · ${weekday} · ${selectedDate === todayDate ? 'ANOCHE' : 'HISTORIAL'}`;

  const summary = document.querySelector('#sleepTodaySummary');
  if (displayRecord) {
    const bedMinutes = displayRecord.bedTime ? parseClockTime(displayRecord.bedTime) : null;
    const wakeMinutes = displayRecord.wakeTime ? parseClockTime(displayRecord.wakeTime) : null;
    const timeInBed = calculateTimeInBedMinutes(bedMinutes, wakeMinutes);
    summary.innerHTML = `<div class="sleep-duration-summary"><strong>${isDraft ? 'Vista previa · ' : ''}${formatSleepDuration(displayRecord.durationMinutes)}</strong><span>Duración estimada por Samsung Health</span></div>${timeInBed !== null ? `<p>Entre acostarte y despertarte: ${formatSleepDuration(timeInBed)} en cama.</p>` : ''}`;
  } else {
    summary.innerHTML = `<p class="empty-note">${selectedDate === todayDate ? 'Todavía no registraste el sueño de hoy.' : 'No hay un registro para este día.'}</p>`;
  }

  historyGrid.innerHTML = recentDays.map(({ date, dateKey: dayKey }) => {
    const record = records.find((item) => item.wakeDate === dayKey);
    const dayLabel = dayKey === todayDate
      ? 'Hoy'
      : new Intl.DateTimeFormat('es-AR', { weekday: 'short' }).format(date).replace(/\.$/, '').toLocaleUpperCase('es-AR');
    const dayVisual = record ? sleepVisualState(record.durationMinutes) : null;
    const dayAvatar = record
      ? renderFoxOnly({ activity: dayVisual.activity, outfit: 'casual' })
      : '<span class="sleep-day-empty" aria-hidden="true">—</span>';
    const durationLabel = record ? formatSleepDuration(record.durationMinutes) : 'Sin registro';
    const isSelected = dayKey === selectedDate;
    return `<button type="button" class="sleep-day-button${isSelected ? ' is-selected' : ''}" data-select-sleep-day="${dayKey}" aria-pressed="${isSelected}" aria-label="${escapeHtml(dayLabel)} · ${escapeHtml(durationLabel)}">
      <span class="sleep-day-label">${escapeHtml(dayLabel)}</span>
      <span class="sleep-day-avatar" aria-hidden="true">${dayAvatar}</span>
      <span class="sleep-day-duration">${record ? formatCompactSleepDuration(record.durationMinutes) : '—'}</span>
    </button>`;
  }).join('');

  const recentDayKeys = new Set(recentDays.map((day) => day.dateKey));
  const recentDurations = records.filter((record) => recentDayKeys.has(record.wakeDate)).map((record) => Number(record.durationMinutes));
  const averageSleepMinutes = calculateAverageSleepMinutes(recentDurations);
  document.querySelector('#sleep-history-avg').textContent = averageSleepMinutes === null
    ? 'Sin datos'
    : `Prom. ${formatSleepDuration(averageSleepMinutes)}`;

  const recentRecords = [...records].sort((a, b) => b.wakeDate.localeCompare(a.wakeDate)).slice(0, 7);
  document.querySelector('#sleep-history-count').textContent = `(${recentRecords.length})`;
  document.querySelector('#sleepHistory').innerHTML = recentRecords.length
    ? recentRecords.map((record) => {
      const label = record.wakeDate === todayDate ? 'Hoy' : formatDate(record.wakeDate);
      const times = [record.bedTime && `Acostarte ${record.bedTime}`, record.wakeTime && `Despertarte ${record.wakeTime}`].filter(Boolean).join(' · ');
      return `<li><div><strong>${escapeHtml(label)} · ${formatSleepDuration(record.durationMinutes)}</strong>${times ? `<span>${escapeHtml(times)}</span>` : ''}</div><button class="text-button sleep-remove" type="button" data-remove-sleep="${escapeHtml(record.id)}" aria-label="Quitar registro de sueño del ${escapeHtml(label)}">Quitar</button></li>`;
    }).join('')
    : '<li class="empty-note">Cuando guardes un registro, aparecerá acá.</li>';
}

function isDarkAppearance(time = foxTimeOfDay()) {
  return Boolean(systemColorScheme?.matches || FOX_ENGINE_TIME_CONFIGS[time]?.isNight);
}

function getFoxLabMapTheme() {
  return isDarkAppearance() ? 'night' : 'day';
}

function handleSystemColorSchemeChange() {
  setFoxLabMapTheme(getFoxLabMapTheme());
  renderMascot();
}

if (systemColorScheme?.addEventListener) {
  systemColorScheme.addEventListener('change', handleSystemColorSchemeChange);
} else {
  systemColorScheme?.addListener?.(handleSystemColorSchemeChange);
}
setFoxLabMapTheme(getFoxLabMapTheme());


function updateScheduledRoutineFox() {
  if (document.hidden) return;
  const dayId = getWeeklyDayId();
  const scheduledTime = state.weeklyRoutinePlanTime?.[dayId];
  if (!scheduledTime) return;
  const scheduleState = getRoutineScheduleState(scheduledTime);
  const stateKey = `${dayId}|${state.weeklyRoutinePlan[dayId]}|${scheduledTime}|${scheduleState}`;
  if (stateKey === scheduledFoxStateKey) return;
  scheduledFoxStateKey = stateKey;
  renderMascot();
}



function getStreetRouteLocations() {
  if (!routePlanner.origin) return [];
  const locations = [{ point: routePlanner.origin, label: 'Inicio', type: 'break' }];
  routePlanner.waypoints.forEach((point, index) => locations.push({ point, label: `Referencia ${index + 1}`, type: 'through' }));
  if (routePlanner.destination) locations.push({ point: routePlanner.destination, label: 'Destino', type: 'break' });
  if (routePlanner.loop) locations.push({ point: routePlanner.origin, label: 'Regreso al inicio', type: 'break' });
  return locations;
}

function getStreetRouteMapMarkers() {
  const markers = [];
  for (const location of getStreetRouteLocations()) {
    if (!markers.some((marker) => marker.point[0] === location.point[0] && marker.point[1] === location.point[1])) markers.push(location);
  }
  return markers;
}

const PLANNED_ROUTE_FALLBACK_SPEED_KMH = { cycling: 15, walking: 5, running: 9 };

function getPlannedRouteDuration(route) {
  const saved = Number(route.durationSeconds);
  if (Number.isFinite(saved) && saved > 0) return { seconds: saved, approximate: false };
  const speed = PLANNED_ROUTE_FALLBACK_SPEED_KMH[route.activity] || PLANNED_ROUTE_FALLBACK_SPEED_KMH.walking;
  const distanceKm = Number(route.distanceKm);
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return null;
  return { seconds: Math.round((distanceKm / speed) * 3600), approximate: true };
}

function renderPlannedRouteRow(route) {
  const duration = getPlannedRouteDuration(route);
  const durationText = duration ? `${duration.approximate ? '~' : ''}${formatActivityDuration(duration.seconds)}` : '—';
  const id = escapeHtml(route.id);
  const isEditing = routePlanner.editingId === route.id;
  return `
      <div class="history-row planned-route-row${isEditing ? ' is-editing' : ''}">
        <div class="planned-route-info"><h3>${escapeHtml(route.name)}</h3><p>${route.mode === 'streets' ? 'Por calles' : 'Trazo libre'} · ${escapeHtml(getPlannedRouteActivityLabel(route))}</p></div>
        <div class="planned-route-stat"><strong>${escapeHtml(formatDistance(route.distanceKm))}</strong><small>Distancia</small></div>
        <div class="planned-route-stat"><strong>${escapeHtml(durationText)}</strong><small>Tiempo estimado</small></div>
        <button class="text-button planned-route-action" type="button" data-edit-planned-route="${id}"${isEditing ? ' disabled' : ''}>${isEditing ? 'Editando' : 'Editar'}</button>
        <button class="text-button planned-route-action" type="button" data-show-planned-route="${id}">Ver mapa</button>
        <button class="text-button distance-remove planned-route-action" type="button" data-remove-planned-route="${id}">Quitar</button>
      </div>`;
}

// Puntos del recorrido por calles tal como se pueden editar: el inicio y el destino se mueven; las referencias también se quitan y reordenan.
function getEditableRouteStops() {
  if (routePlanner.mode !== 'streets' || !routePlanner.origin) return [];
  const stops = [{ kind: 'origin', index: 0, label: 'Inicio' }];
  routePlanner.waypoints.forEach((_, index) => stops.push({ kind: 'waypoint', index, label: `Referencia ${index + 1}` }));
  if (routePlanner.destination) stops.push({ kind: 'destination', index: 0, label: 'Destino' });
  if (routePlanner.loop) stops.push({ kind: 'return', index: 0, label: 'Regreso al inicio' });
  return stops;
}

function renderEditableRouteStop(stop) {
  const label = escapeHtml(stop.label);
  if (stop.kind === 'return') return `<li><span class="route-stop-label">${label}</span></li>`;
  const moving = routePlanner.replacing?.kind === stop.kind && routePlanner.replacing.index === stop.index;
  const locked = routePlanner.loading ? ' disabled' : '';
  const data = `data-stop-kind="${stop.kind}" data-stop-index="${stop.index}"`;
  const reorder = stop.kind === 'waypoint'
    ? `<button type="button" data-stop-action="up" ${data} aria-label="Subir ${label}"${locked || stop.index === 0 ? ' disabled' : ''}>↑</button>
       <button type="button" data-stop-action="down" ${data} aria-label="Bajar ${label}"${locked || stop.index === routePlanner.waypoints.length - 1 ? ' disabled' : ''}>↓</button>`
    : '';
  const remove = stop.kind === 'waypoint'
    ? `<button type="button" data-stop-action="remove" ${data} aria-label="Quitar ${label}"${locked}>Quitar</button>`
    : '';
  return `<li class="route-stop${moving ? ' is-moving' : ''}">
      <span class="route-stop-label">${label}</span>
      <span class="route-stop-actions">
        ${reorder}
        <button type="button" data-stop-action="move" ${data} aria-pressed="${moving}"${locked}>${moving ? 'Cancelar' : 'Mover'}</button>
        ${remove}
      </span>
    </li>`;
}

function renderRoutePlanner() {
  setOnewayArrows('routePlanner', routePlanner.activity === 'cycling');
  const mode = document.querySelector('#routePlannerMode').value;
  const drawingControls = document.querySelector('#routePlannerDrawControls');
  const streetControls = document.querySelector('#routePlannerStreetControls');
  const hasDraft = routePlanner.mode === mode && routePlanner.routePoints.length >= 2 && routePlanner.distanceKm != null && !routePlanner.selecting;
  const canCalculate = Boolean(routePlanner.origin)
    && (routePlanner.loop ? Boolean(routePlanner.waypoints.length || routePlanner.destination) : Boolean(routePlanner.destination));
  const hasStreetInputs = Boolean(routePlanner.origin || routePlanner.waypoints.length || routePlanner.destination);
  drawingControls.hidden = mode !== 'draw';
  streetControls.hidden = mode !== 'streets';
  const startDrawButton = document.querySelector('#routePlannerStartDraw');
  startDrawButton.textContent = routePlanner.drawing ? 'Terminar de dibujar' : routePlanner.points.length ? 'Seguir dibujando' : 'Empezar a dibujar';
  document.querySelector('#routePlannerUndo').hidden = routePlanner.points.length === 0;
  document.querySelector('#routePlannerUndo').disabled = routePlanner.points.length === 0;
  document.querySelector('#routePlannerClear').hidden = routePlanner.points.length === 0;
  document.querySelector('#routePlannerSaveDraw').hidden = !hasDraft || routePlanner.drawing;
  document.querySelector('#routePlannerSaveDraw').disabled = !hasDraft || routePlanner.drawing;
  document.querySelector('#routePlannerOriginStep').classList.toggle('is-complete', Boolean(routePlanner.origin));
  document.querySelector('#routePlannerWaypointGroup').hidden = !routePlanner.origin;
  document.querySelector('#routePlannerDestinationStep').hidden = !routePlanner.origin || routePlanner.loop;
  document.querySelector('#routePlannerLoopGroup').hidden = !routePlanner.origin;
  document.querySelector('#routePlannerChooseOrigin').disabled = routePlanner.loading || Boolean(routePlanner.selecting && routePlanner.selecting !== 'origin');
  document.querySelector('#routePlannerAddWaypoint').disabled = !routePlanner.origin || routePlanner.loading || Boolean(routePlanner.selecting && routePlanner.selecting !== 'waypoint');
  document.querySelector('#routePlannerUndoWaypoint').disabled = !routePlanner.waypoints.length || routePlanner.loading || Boolean(routePlanner.selecting && routePlanner.selecting !== 'waypoint');
  document.querySelector('#routePlannerChooseDestination').disabled = !routePlanner.origin || routePlanner.loop || routePlanner.loading || Boolean(routePlanner.selecting && routePlanner.selecting !== 'destination');
  document.querySelector('#routePlannerLoop').checked = routePlanner.loop;
  document.querySelector('#routePlannerLoop').disabled = routePlanner.loading || Boolean(routePlanner.selecting) || !routePlanner.origin;
  document.querySelector('#routePlannerChooseOrigin').textContent = routePlanner.selecting === 'origin' ? 'Cancelar selección' : routePlanner.origin ? 'Cambiar inicio' : 'Elegir inicio';
  document.querySelector('#routePlannerAddWaypoint').textContent = routePlanner.selecting === 'waypoint' ? 'Cancelar selección' : 'Agregar referencia';
  document.querySelector('#routePlannerChooseDestination').textContent = routePlanner.selecting === 'destination' ? 'Cancelar selección' : routePlanner.destination ? 'Cambiar destino' : 'Elegir destino';
  const calculateButton = document.querySelector('#routePlannerCalculate');
  calculateButton.hidden = !canCalculate;
  calculateButton.disabled = !canCalculate || routePlanner.loading || Boolean(routePlanner.selecting && routePlanner.selecting !== 'waypoint');
  document.querySelector('#routePlannerSaveStreets').hidden = !hasDraft;
  document.querySelector('#routePlannerSaveStreets').disabled = !hasDraft || routePlanner.loading;
  document.querySelector('#routePlannerClearStreet').hidden = !hasStreetInputs && !hasDraft;
  document.querySelector('#routePlannerClearStreet').disabled = routePlanner.loading;
  calculateButton.textContent = routePlanner.loading ? 'Calculando…' : hasDraft ? 'Recalcular ruta' : 'Calcular recorrido';
  document.querySelector('#routePlannerModeHint').textContent = mode === 'streets'
    ? routePlanner.activity === 'cycling'
      ? 'Ciclismo: usa rutas para bicicleta y respeta los sentidos y restricciones cargados en el mapa. Las flechas (> <) marcan el sentido de las calles de una sola mano. Verificá la señalización.'
      : `${DISTANCE_ACTIVITY_LABELS[routePlanner.activity]}: usa rutas peatonales. Elegí inicio y destino, sumá puntos de referencia si querés y revisá el recorrido.`
    : 'A mano: marcá varios puntos en el mapa. Se unirán en línea recta; no sigue calles.';
  document.querySelector('#routePlannerMode').disabled = routePlanner.loading;
  document.querySelector('#routePlannerActivity').disabled = routePlanner.loading;
  const status = document.querySelector('#routePlannerStatus');
  status.textContent = routePlanner.status;
  status.classList.toggle('is-selecting', Boolean(routePlanner.selecting || routePlanner.drawing));
  status.classList.toggle('is-complete', hasDraft && !routePlanner.drawing);
  document.querySelector('#routePlannerEstimate').textContent = routePlanner.distanceKm == null
    ? ''
    : `${formatDistance(routePlanner.distanceKm)}${routePlanner.durationSeconds ? ` · estimado ${formatActivityDuration(routePlanner.durationSeconds)}` : ' · distancia aproximada del trazo'}`;
  const routeOptions = document.querySelector('#routePlannerOptions');
  routeOptions.hidden = mode !== 'streets' || routePlanner.routeOptions.length === 0;
  routeOptions.innerHTML = routePlanner.routeOptions.map((option, index) => `
    <button class="route-planner-option${index === routePlanner.selectedRouteOption ? ' is-selected' : ''}" type="button" data-route-option-index="${index}" aria-pressed="${index === routePlanner.selectedRouteOption}">
      <span>Ruta ${index + 1}</span>
      <strong>${escapeHtml(formatDistance(option.distanceKm))}</strong>
      <small>Estimado ${escapeHtml(formatActivityDuration(option.durationSeconds))}</small>
    </button>
  `).join('');
  const routeStops = getStreetRouteLocations();
  const routeStopsList = document.querySelector('#routePlannerStops');
  routeStopsList.hidden = mode !== 'streets' || routeStops.length === 0;
  if (!routePlanner.selecting) routePlanner.replacing = null;
  routeStopsList.innerHTML = getEditableRouteStops().map(renderEditableRouteStop).join('');
  const editingRoute = routePlanner.editingId ? state.plannedRoutes.find((item) => item.id === routePlanner.editingId) : null;
  document.querySelector('#routeEditBanner').hidden = !routePlanner.editingId;
  if (routePlanner.editingId) document.querySelector('#routeEditTitle').textContent = `Editando “${editingRoute?.name || 'ruta'}”`;
  const saveLabel = routePlanner.editingId ? 'Guardar cambios' : 'Guardar ruta';
  document.querySelector('#routePlannerSaveStreets').textContent = saveLabel;
  document.querySelector('#routePlannerSaveDraw').textContent = saveLabel;
  document.querySelector('#plannedRouteList').innerHTML = state.plannedRoutes.length
    ? [...state.plannedRoutes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(renderPlannedRouteRow).join('')
    : '<p class="empty-note">Las rutas que planifiques aparecerán acá. Se guardan solo en este dispositivo.</p>';
}

function handleRoutePlannerMapClick(event) {
  if (distanceTracker && !distanceTracker.paused) return;
  const point = [event.lngLat.lat, event.lngLat.lng];
  if (routePlanner.mode === 'draw' && routePlanner.drawing) {
    routePlanner.points.push(point);
    routePlanner.routePoints = [...routePlanner.points];
    routePlanner.distanceKm = measureRouteKm(routePlanner.points);
    routePlanner.durationSeconds = null;
    routePlanner.status = `${routePlanner.points.length} puntos en el trazado.`;
    setRoutePlannerMapDisplay(routePlanner.routePoints, 'Trazado libre · distancia aproximada', false);
    renderRoutePlanner();
  } else if (routePlanner.mode === 'streets' && routePlanner.selecting) {
    const selection = routePlanner.selecting;
    const replacing = routePlanner.replacing;
    if (replacing) {
      // Mover un punto que ya existe: el resto del recorrido se conserva.
      Object.assign(routePlanner, replaceStreetPoint(routePlanner, replacing, point));
      routePlanner.replacing = null;
    } else if (selection === 'origin') {
      routePlanner.origin = point;
      routePlanner.waypoints = [];
      routePlanner.destination = null;
    } else if (selection === 'waypoint') routePlanner.waypoints.push(point);
    else if (selection === 'destination') routePlanner.destination = point;
    if (selection !== 'waypoint' || replacing) routePlanner.selecting = '';
    routePlanner.routePoints = [];
    routePlanner.routeOptions = [];
    routePlanner.distanceKm = null;
    routePlanner.durationSeconds = null;
    routePlanner.status = replacing
      ? 'Punto movido. Tocá “Recalcular ruta” para actualizar el recorrido.'
      : selection === 'origin'
      ? 'Inicio elegido. Elegí un destino o cerrá el recorrido volviendo al inicio.'
      : selection === 'waypoint'
        ? `Punto de referencia ${routePlanner.waypoints.length} agregado. Podés sumar otro o calcular el recorrido.`
        : 'Destino elegido. Revisá los puntos y calculá el recorrido.';
    setRoutePlannerMapDisplay([], 'Puntos elegidos · calculá por calles', true, getStreetRouteMapMarkers());
    renderRoutePlanner();
  }
}

const VALHALLA_MAX_LOCATIONS = 10;

function chunkStreetLocations(locations, max = VALHALLA_MAX_LOCATIONS) {
  const chunks = [];
  for (let start = 0; start < locations.length - 1; start += max - 1) {
    const chunk = locations.slice(start, start + max).map((location) => ({ ...location }));
    chunk[0].type = 'break';
    chunk[chunk.length - 1].type = 'break';
    chunks.push(chunk);
  }
  return chunks;
}

async function fetchStreetRouteChunk(chunk, isCycling) {
  const request = {
    locations: chunk.map(({ point, type }) => ({ lat: point[0], lon: point[1], type: isCycling ? type : 'break' })),
    costing: isCycling ? 'bicycle' : 'pedestrian',
    ...(isCycling ? { costing_options: { bicycle: { ignore_oneways: false } } } : {}),
    units: 'kilometers',
    language: 'es-ES',
    shape_format: 'polyline6',
    alternates: chunk.length === 2 ? 2 : 0,
  };
  const response = await fetch(`https://valhalla1.openstreetmap.de/route?json=${encodeURIComponent(JSON.stringify(request))}`);
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`El servicio respondió ${response.status} con una respuesta inválida.`);
  }
  if (!response.ok) {
    const detail = [result?.error, result?.message].find((message) => typeof message === 'string' && message.trim());
    throw new Error(detail || `El servicio respondió ${response.status}.`);
  }
  if (!result || typeof result !== 'object') throw new Error('El servicio devolvió una respuesta inválida.');
  if (result.error || !result.trip?.legs?.length) throw new Error(result.error || 'No se encontró una ruta entre esos puntos.');
  return result;
}

async function calculateStreetRoute() {
  const locations = getStreetRouteLocations();
  if (!routePlanner.origin || (!routePlanner.loop && !routePlanner.destination) || (routePlanner.loop && !routePlanner.waypoints.length && !routePlanner.destination) || routePlanner.loading) return;
  routePlanner.selecting = '';
  const isCycling = routePlanner.activity === 'cycling';
  const chunks = chunkStreetLocations(locations);
  routePlanner.loading = true;
  routePlanner.routePoints = [];
  routePlanner.routeOptions = [];
  routePlanner.distanceKm = null;
  routePlanner.durationSeconds = null;
  routePlanner.status = 'Consultando el servicio de ruteo…';
  setRoutePlannerMapDisplay([], 'Puntos elegidos · calculando rutas por calles', true, getStreetRouteMapMarkers());
  renderRoutePlanner();
  try {
    const results = [];
    for (const chunk of chunks) {
      if (chunks.length > 1) {
        routePlanner.status = `Consultando el servicio de ruteo… (tramo ${results.length + 1} de ${chunks.length})`;
        renderRoutePlanner();
      }
      results.push(await fetchStreetRouteChunk(chunk, isCycling));
    }
    const result = results.length === 1
      ? results[0]
      : {
        trip: {
          legs: results.flatMap((item) => item.trip.legs),
          summary: {
            length: results.reduce((sum, item) => sum + Number(item.trip.summary?.length || 0), 0),
            time: results.reduce((sum, item) => sum + Number(item.trip.summary?.time || 0), 0),
          },
        },
      };
    const trips = [result.trip, ...(Array.isArray(result.alternates) ? result.alternates.map((alternative) => alternative.trip) : [])];
    routePlanner.routeOptions = trips.map((trip) => {
      const points = trip?.legs?.flatMap((leg) => decodePolyline6(leg.shape || '')) || [];
      const distanceKm = Number(trip?.summary?.length);
      const durationSeconds = Number(trip?.summary?.time);
      return points.length >= 2 && Number.isFinite(distanceKm) && distanceKm > 0 && Number.isFinite(durationSeconds) && durationSeconds > 0
        ? { points, distanceKm, durationSeconds, instructions: getStreetRouteInstructions(trip.legs) }
        : null;
    }).filter(Boolean);
    if (!routePlanner.routeOptions.length) throw new Error('El servicio no devolvió recorridos válidos.');
    routePlanner.selectedRouteOption = 0;
    const selected = routePlanner.routeOptions[routePlanner.selectedRouteOption];
    routePlanner.routePoints = selected.points;
    routePlanner.distanceKm = selected.distanceKm;
    routePlanner.durationSeconds = selected.durationSeconds;
    routePlanner.status = `Se encontraron ${routePlanner.routeOptions.length} ${routePlanner.routeOptions.length === 1 ? 'ruta' : 'rutas'}. Elegí una y revisá el recorrido antes de salir.`;
    setRoutePlannerMapDisplay(selected.points, `Ruta 1 por calles · ${DISTANCE_ACTIVITY_LABELS[routePlanner.activity]}`, true, getStreetRouteMapMarkers());
  } catch (error) {
    routePlanner.routeOptions = [];
    routePlanner.status = `No se pudo calcular la ruta: ${error.message}`;
  } finally {
    routePlanner.loading = false;
    renderRoutePlanner();
  }
}

function savePlannedRoute(mode) {
  const name = document.querySelector('#plannedRouteName').value.trim();
  if (!name) {
    showToast('Poné un nombre para guardar esta ruta.');
    document.querySelector('#plannedRouteName').focus();
    return;
  }
  if (routePlanner.routePoints.length < 2 || routePlanner.distanceKm == null) {
    showToast('Primero terminá de trazar o calcular una ruta.');
    return;
  }
  if (routePlanner.editingId) {
    updatePlannedRoute(mode, name);
    return;
  }
  const now = new Date().toISOString();
  const route = {
    id: makeId('route'),
    name,
    mode,
    activity: routePlanner.activity,
    activityScope: document.querySelector('#routePlannerActivityScope').value === 'any' ? 'any' : 'activity',
    points: routePlanner.routePoints,
    distanceKm: routePlanner.distanceKm,
    durationSeconds: routePlanner.durationSeconds,
    stops: mode === 'streets' ? getStreetRouteLocations() : [],
    instructions: mode === 'streets'
      ? routePlanner.routeOptions[routePlanner.selectedRouteOption]?.instructions || []
      : [],
    createdAt: now,
    updatedAt: now,
  };
  state.plannedRoutes.push(route);
  if (persist()) {
    routePlanner.selecting = '';
    document.querySelector('#routePlannerActivityScope').value = 'activity';
    document.querySelector('#plannedRouteName').value = '';
    renderAll();
    showToast('Ruta guardada en este dispositivo.');
  } else state.plannedRoutes.pop();
}


function getDistanceElapsedMs() {
  if (!distanceTracker) return 0;
  return calculateElapsedDurationMs(distanceTracker.elapsedMs, distanceTracker.startedAt);
}

function updateDistanceTrackerDisplay() {
  if (document.hidden) return;
  const distanceReadout = document.querySelector('#distanceGpsReadout');
  if (!distanceReadout) return;
  const distance = distanceCompletion?.distanceKm ?? (distanceTracker ? metersToKilometers(distanceTracker.distanceMeters) : 0);
  const duration = distanceCompletion?.durationSeconds ?? (distanceTracker ? millisecondsToSeconds(getDistanceElapsedMs()) : 0);
  distanceReadout.textContent = formatDistance(distance);
  document.querySelector('#distanceGpsDuration').textContent = formatActivityDuration(duration);
  document.querySelector('#distanceGpsPace').textContent = formatPace(distance, duration);
  document.querySelector('#distanceGpsAverageSpeed').textContent = formatSpeed(distance, duration);
  const displayedSpeedKmh = getDisplayedSpeedKmh(distanceTracker || {});
  document.querySelector('#distanceGpsCurrentSpeed').textContent = displayedSpeedKmh == null
    ? '—'
    : formatSpeedKmh(displayedSpeedKmh);
  const caloriesKcal = distanceCompletion
    ? distanceCompletion.caloriesKcal
    : distanceTracker
      ? estimateActivityCalories({
        type: distanceTracker.type,
        distanceKm: distance,
        durationSeconds: duration,
        weightKg: getLatestWeightKg(state.measurements),
      })
      : null;
  document.querySelector('#distanceGpsCalories').textContent = caloriesKcal == null ? '—' : formatCalories(caloriesKcal);
  if (distanceTracker) renderFoxStatusCard(getFoxActivityContext(), { renderScene: false });
}

// Hora y clima actuales para las tarjetas de actividad. Sin pronóstico cargado el cielo queda despejado.
function getActivitySceneEnvironment() {
  return resolveActivitySceneEnvironment({
    time: foxTimeOfDay(),
    weather: foxForecast ? foxWeather : null,
    temperatureC: foxForecast?.temperature,
  });
}

let activitySceneShownKey = '';

// Redibuja las tarjetas solo si cambió la franja horaria o el clima, para no reiniciar las animaciones.
function syncActivityCardScenes() {
  const container = document.querySelector('#distanceActivityOptions');
  if (!container?.children.length) return;
  const environment = getActivitySceneEnvironment();
  const key = activitySceneKey(environment);
  if (key === activitySceneShownKey) return;
  activitySceneShownKey = key;
  container.querySelectorAll('[data-activity-value]').forEach((button) => {
    const art = button.querySelector('.distance-activity-art');
    if (art) art.innerHTML = renderActivityScene(button.dataset.activityValue, environment);
  });
}

function renderDistanceActivityOptions() {
  const container = document.querySelector('#distanceActivityOptions');
  if (!container) return;

  const environment = getActivitySceneEnvironment();
  activitySceneShownKey = activitySceneKey(environment);
  container.innerHTML = DISTANCE_ACTIVITY_OPTIONS.map((option, index) => `
    <button class="distance-activity-card" type="button" role="radio" data-activity-value="${option.value}" aria-checked="false" tabindex="${index === 0 ? '0' : '-1'}">
      <span class="distance-activity-art" aria-hidden="true">${renderActivityScene(option.activity, environment)}</span>
      <span class="distance-activity-copy"><strong>${option.title}</strong><small>${option.subtitle}</small></span>
    </button>
  `).join('');
  syncDistanceActivityOptions();
}

function syncDistanceActivityOptions() {
  const select = document.querySelector('#distanceActivityType');
  const buttons = [...document.querySelectorAll('#distanceActivityOptions [data-activity-value]')];
  if (!select || !buttons.length) return;

  const selectedButton = buttons.find((button) => button.dataset.activityValue === select.value);
  buttons.forEach((button, index) => {
    button.setAttribute('aria-checked', String(button === selectedButton));
    button.tabIndex = button === selectedButton || (!selectedButton && index === 0) ? 0 : -1;
    button.disabled = select.disabled;
  });
}

function handleDistanceActivityOptionClick(event) {
  const button = event.target.closest('button[data-activity-value]');
  if (!button || button.disabled) return;

  const select = document.querySelector('#distanceActivityType');
  if (!select) return;
  select.value = button.dataset.activityValue;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

function handleDistanceActivityOptionKeydown(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const buttons = [...document.querySelectorAll('#distanceActivityOptions [data-activity-value]:not(:disabled)')];
  const currentIndex = buttons.indexOf(event.target.closest('button[data-activity-value]'));
  if (currentIndex < 0 || !buttons.length) return;

  event.preventDefault();
  const nextIndex = event.key === 'Home' ? 0
    : event.key === 'End' ? buttons.length - 1
      : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  buttons[nextIndex].focus();
  buttons[nextIndex].click();
}

function focusDistanceActivityType() {
  document.querySelector('#distanceActivityOptions [aria-checked="true"]')
    ?.focus({ preventScroll: true });
  if (!document.querySelector('#distanceActivityOptions [aria-checked="true"]')) {
    document.querySelector('#distanceActivityOptions [data-activity-value]')?.focus({ preventScroll: true });
  }
}

const ROUTE_PICKER_ICONS = { running: '🏃', walking: '🚶', cycling: '🚴' };
let routePicker = null;

// Se crea la primera vez que se necesita, así no depende del orden en que arranca el resto de la app.
function getRoutePicker() {
  if (!routePicker) {
    routePicker = createRoutePicker({
      container: '#distanceRoutePicker',
      select: '#distancePlannedRoute',
      labelledBy: 'distancePlannedRouteLabel',
    });
  }
  return routePicker;
}

function toRoutePickerOption(route) {
  const duration = getPlannedRouteDuration(route);
  const eta = duration ? formatRouteEta(duration.seconds) : '';
  const time = eta ? `${duration.approximate ? '~' : ''}${eta}` : '';
  const distance = formatDistance(route.distanceKm);
  const activityLabel = getPlannedRouteActivityLabel(route);
  const kind = route.mode === 'streets' ? 'Por calles' : 'Trazo libre';
  return {
    id: route.id,
    icon: route.activityScope === 'any' ? '🗺️' : ROUTE_PICKER_ICONS[route.activity] || '🗺️',
    title: route.name,
    subtitle: `${kind} · ${activityLabel}`,
    badge: distance,
    time,
    summary: [kind, activityLabel, distance, time].filter(Boolean).join(' · '),
  };
}

function renderDistanceTracker() {
  if (document.hidden) return; // en segundo plano no hay nada que mostrar; al volver se redibuja (ver visibilitychange)
  const startButton = document.querySelector('#distanceGpsStart');
  const pauseButton = document.querySelector('#distanceGpsPause');
  const finishButton = document.querySelector('#distanceGpsFinish');
  const cancelButton = document.querySelector('#distanceGpsCancel');
  const activitySelect = document.querySelector('#distanceActivityType');
  const plannedRouteSelect = document.querySelector('#distancePlannedRoute');
  const plannedRouteHint = document.querySelector('#distancePlannedRouteHint');
  const status = document.querySelector('#distanceGpsStatus');
  const blockDistanceInput = document.querySelector('#distanceBlockDistanceKm');
  const blockDistanceHint = document.querySelector('#distanceBlockSettingHint');
  const blockStatus = document.querySelector('#distanceGpsBlockStatus');
  const selectedActivity = activitySelect.value;
  setOnewayArrows('distance', selectedActivity === 'cycling');
  const configuredBlockDistanceKm = distanceTracker?.cardioBlockDistanceKm
    || state.profile.cardioBlockDistanceKm?.[selectedActivity]
    || DEFAULT_CARDIO_BLOCK_DISTANCE_KM[selectedActivity]
    || 1;
  blockDistanceInput.value = String(configuredBlockDistanceKm);
  blockDistanceInput.disabled = Boolean(distanceTracker);
  blockDistanceHint.textContent = window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function'
    ? `La voz avisa al completar cada ${configuredBlockDistanceKm} km con tu distancia acumulada y el ritmo del bloque. Se guarda para tus próximas salidas GPS.`
    : 'Este navegador no tiene voz TTS disponible. La distancia y el ritmo de cada bloque igual se registrarán en pantalla.';
  const selectedRouteId = plannedRouteSelect.value;
  const allPlannedRoutes = [...state.plannedRoutes].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const isPedestrianActivity = (activity) => activity === 'running' || activity === 'walking';
  const plannedRoutes = allPlannedRoutes.filter((route) => !activitySelect.value
    || route.activityScope === 'any'
    || route.activity === activitySelect.value
    || (isPedestrianActivity(activitySelect.value) && isPedestrianActivity(route.activity)));
  plannedRouteSelect.innerHTML = `<option value="">Salir sin ruta planificada</option>${plannedRoutes.map((route) => `
    <option value="${escapeHtml(route.id)}">${escapeHtml(route.name)} · ${escapeHtml(getPlannedRouteActivityLabel(route))} · ${escapeHtml(formatDistance(route.distanceKm))}</option>
  `).join('')}`;
  plannedRouteSelect.value = plannedRoutes.some((route) => route.id === selectedRouteId) ? selectedRouteId : '';
  getRoutePicker()?.update({
    options: [
      {
        id: '',
        icon: '🧭',
        title: 'Salir sin ruta planificada',
        subtitle: 'El GPS registrará el recorrido real',
        badge: 'Libre',
        // Lo que se lee en el botón cuando no hay ruta elegida: invita a abrir el selector o explica por qué no hay nada que elegir.
        summary: plannedRoutes.length
          ? `Tocá para elegir una de tus ${plannedRoutes.length} ${plannedRoutes.length === 1 ? 'ruta' : 'rutas'}`
          : allPlannedRoutes.length ? 'No hay rutas guardadas para esta actividad' : 'Todavía no tenés rutas guardadas',
      },
      ...plannedRoutes.map(toRoutePickerOption),
    ],
    value: plannedRouteSelect.value,
    emptyNote: !allPlannedRoutes.length
      ? 'Todavía no hay rutas guardadas. Podés planificar una en Rutas.'
      : activitySelect.value && !plannedRoutes.length
        ? 'No hay una ruta guardada para esta actividad.'
        : '',
    emptyAction: { label: 'Planificar una ruta', onClick: () => navigate('rutas') },
  });
  plannedRouteHint.textContent = !allPlannedRoutes.length
    ? 'Todavía no hay rutas guardadas. Podés planificar una en Rutas o salir sin ruta; el GPS guardará el recorrido real.'
    : activitySelect.value && !plannedRoutes.length
      ? 'No hay una ruta guardada para esta actividad; podés salir sin plan y guardar igual el recorrido GPS real.'
      : 'La línea punteada muestra el plan; el trazo GPS real se guarda por separado.';
  const active = Boolean(distanceTracker);
  const ready = active && !distanceTracker.started;
  const running = active && distanceTracker.started && !distanceTracker.paused;

  startButton.hidden = running || ready;
  startButton.textContent = active ? 'Reanudar salida' : 'Iniciar salida GPS';
  pauseButton.hidden = !running;
  finishButton.hidden = !active || !distanceTracker.started;
  cancelButton.hidden = !active;
  activitySelect.disabled = active;
  plannedRouteSelect.disabled = active;
  getRoutePicker()?.setDisabled(active);
  syncDistanceActivityOptions();
  blockStatus.textContent = active
    ? distanceTracker.lastBlockAnnouncement || `Aviso de voz cada ${configuredBlockDistanceKm} km · ${distanceTracker.completedBlockCount || 0} ${distanceTracker.completedBlockCount === 1 ? 'bloque completado' : 'bloques completados'}.`
    : '';
  status.textContent = active
    ? ready
      ? 'Salida preparada. Iníciala desde la pantalla principal cuando estés listo.'
      : distanceTracker.status || (running ? 'Buscando señal GPS…' : 'Recorrido pausado.')
    : 'Al iniciar la salida, el GPS guardará el camino que hagas.';
  updateDistanceTrackerDisplay();
}

function formatCardioDistanceForSpeech(distanceKm) {
  const distance = Number(distanceKm);
  if (!Number.isFinite(distance) || distance <= 0) return 'cero kilómetros';
  const wholeKm = Math.abs(distance - Math.round(distance)) < 0.001;
  const value = wholeKm
    ? Math.round(distance).toLocaleString('es-AR')
    : distance.toLocaleString('es-AR', { maximumFractionDigits: 2 });
  return `${value} ${wholeKm && Math.round(distance) === 1 ? 'kilómetro' : 'kilómetros'}`;
}

function formatCardioPaceForSpeech(distanceKm, durationSeconds, type) {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || !Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return 'ritmo no disponible';
  }
  if (type === 'cycling') {
    const speedKmh = distanceKm / (durationSeconds / 3600);
    return `velocidad media del bloque, ${speedKmh.toLocaleString('es-AR', { maximumFractionDigits: 1 })} kilómetros por hora`;
  }
  const secondsPerKm = Math.round(durationSeconds / distanceKm);
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = secondsPerKm % 60;
  const minuteText = minutes ? `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}` : '';
  const secondText = seconds ? `${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}` : '';
  return `ritmo del bloque, ${[minuteText, secondText].filter(Boolean).join(' ')} por kilómetro`;
}

function announceCompletedCardioBlock(tracker) {
  const intervalKm = tracker.cardioBlockDistanceKm;
  const intervalMeters = intervalKm * 1000;
  let splits = null;
  while (tracker.distanceMeters + 0.001 >= (tracker.completedBlockCount + 1) * intervalMeters) {
    splits ||= calculateCardioAutoSplits(tracker.routeSamples, tracker.type, undefined, intervalKm);
    const blockIndex = tracker.completedBlockCount;
    const split = splits[blockIndex];
    if (!split) break;
    tracker.completedBlockCount += 1;
    const totalDistanceKm = tracker.completedBlockCount * intervalKm;
    const message = `Bloque completado. Llevás ${formatCardioDistanceForSpeech(totalDistanceKm)}; ${formatCardioPaceForSpeech(split.distanceKm, split.durationSeconds, tracker.type)}.`;
    tracker.lastBlockAnnouncement = message;
    const speechAvailable = window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function';
    if (!speechAvailable) continue;

    const utterance = new window.SpeechSynthesisUtterance(message);
    utterance.lang = 'es-AR';
    utterance.rate = 1;
    const spanishVoice = window.speechSynthesis.getVoices()
      .find((voice) => voice.lang?.toLowerCase() === 'es-ar')
      || window.speechSynthesis.getVoices().find((voice) => voice.lang?.toLowerCase().startsWith('es'));
    if (spanishVoice) utterance.voice = spanishVoice;
    utterance.onerror = () => {
      if (distanceTracker === tracker) {
        tracker.lastBlockAnnouncement = `${message} No se pudo reproducir la voz; revisá la configuración de voz del dispositivo.`;
        renderDistanceTracker();
      }
    };
    window.speechSynthesis.speak(utterance);
  }
  if (tracker.lastBlockAnnouncement) renderDistanceTracker();
}

function renderDistanceHistory() {
  const container = document.querySelector('#distanceHistory');
  const visible = state.distanceActivities
    .filter((activity) => !activity.deletedAt)
    .sort((a, b) => `${b.date}${b.createdAt || ''}`.localeCompare(`${a.date}${a.createdAt || ''}`));
  const monthPrefix = dateKey().slice(0, 7);
  const monthTotal = calculateActivityDistanceTotalKm(
    visible.filter((activity) => activity.date.startsWith(monthPrefix)),
  );
  document.querySelector('#distanceMonthTotal').textContent = formatDistance(monthTotal);
  container.innerHTML = visible.length
    ? visible.slice(0, 10).map((activity) => `
      <div class="history-row distance-history-row">
        <div><h3>${escapeHtml(DISTANCE_ACTIVITY_LABELS[activity.type] || 'Actividad')}</h3>
          <p>${formatDate(activity.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${activity.method === 'gps' ? 'GPS' : 'Manual'}${activity.plannedRouteName ? ` · Plan: ${escapeHtml(activity.plannedRouteName)}` : ''}${activity.durationSeconds != null ? ` · ${formatActivityDuration(activity.durationSeconds)} · ${formatPace(activity.distanceKm, activity.durationSeconds)} · ${formatSpeed(activity.distanceKm, activity.durationSeconds)}` : ''}${activity.caloriesKcal != null && Number.isFinite(Number(activity.caloriesKcal)) ? ` · ${escapeHtml(formatCalories(activity.caloriesKcal))}` : ''}${activity.rpe ? ` · RPE ${activity.rpe}/10` : ''}</p>
        </div>
        <span class="history-value">${escapeHtml(formatDistance(activity.distanceKm))}</span>
        <button class="text-button" type="button" data-show-activity-detail="${escapeHtml(activity.id)}">Ver desglose</button>
        ${activity.route?.filter(Array.isArray).length > 1 ? `<button class="text-button" type="button" data-show-activity-route="${escapeHtml(activity.id)}">Ver recorrido</button>` : ''}
        <button class="text-button distance-remove" type="button" data-remove-distance="${escapeHtml(activity.id)}" aria-label="Quitar registro de ${escapeHtml(DISTANCE_ACTIVITY_LABELS[activity.type] || 'actividad')}">Quitar</button>
      </div>
    `).join('')
    : '<p class="empty-note">Tus recorridos registrados van a aparecer acá.</p>';
}

const CARDIO_EFFORT_LABELS = {
  1: 'Muy suave', 2: 'Muy suave', 3: 'Entero', 4: 'Entero',
  5: 'Buen trabajo', 6: 'Buen trabajo', 7: 'Exigente',
  8: 'Sin aire', 9: 'Sin aire', 10: 'Detonado',
};
const CARDIO_ROUTE_SOURCE_ID = 'cardio-detail-route-data';
const CARDIO_MARKER_SOURCE_ID = 'cardio-detail-marker-data';
const CARDIO_ROUTE_LAYER_ID = 'cardio-detail-route-lines';
const CARDIO_MARKER_LAYER_ID = 'cardio-detail-route-markers';


function getCardioWeatherDetails(context) {
  const details = {
    clear: ['☀️', 'Despejado'],
    cloudy: ['☁️', 'Nublado'],
    rainy: ['🌧️', 'Lluvia'],
    storm: ['⛈️', 'Tormenta'],
    cold: ['❄️', 'Frío'],
    temperate: ['🌤️', 'Templado'],
  };
  return details[context?.weather] || null;
}

function getCardioContextTime(context) {
  const date = context?.recordedAt ? new Date(context.recordedAt) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(date)
    : null;
}

function getCardioActivityRpe(activity) {
  const stored = Number(activity.rpe);
  return Number.isInteger(stored) && stored >= 1 && stored <= 10 ? stored : 5;
}

const CARDIO_SCENE_ENVIRONMENTS = new Set(['park', 'city', 'rural', 'route', 'ribera', 'coast']);

function applyCardioDetailSceneEnvironments({ activityId, start, end }) {
  const activity = state.distanceActivities.find((item) => item.id === activityId && !item.deletedAt);
  if (!activity || cardioDetailActivityId !== activityId) return;

  const previousStart = activity.startedAtContext;
  const previousEnd = activity.endedAtContext;
  let changed = false;
  const updateContext = (key, environment) => {
    if (!CARDIO_SCENE_ENVIRONMENTS.has(environment)) return;
    const context = activity[key] || {};
    if (context.sceneEnvironment === environment) return;
    activity[key] = { ...context, sceneEnvironment: environment };
    changed = true;
  };
  updateContext('startedAtContext', start);
  updateContext('endedAtContext', end);
  if (!changed) return;
  if (!persist()) {
    activity.startedAtContext = previousStart;
    activity.endedAtContext = previousEnd;
    return;
  }
  renderCardioDetailScene(activity, cardioDetailRpeDraft ?? getCardioActivityRpe(activity));
}

function renderCardioDetailScene(activity, rpe) {
  const start = activity.startedAtContext || {};
  const end = activity.endedAtContext || {};
  const hasJourneyContexts = Boolean(start.recordedAt && end.recordedAt);
  const times = { dawn: 'dawn', sunrise: 'sunrise', noon: 'noon', afternoon: 'noon', sunset: 'sunset', midnight: 'midnight' };
  const weatherTypes = {
    clear: 'sunny', temperate: 'temperate', sunny: 'sunny', hot: 'hot', cloudy: 'cloudy',
    windy: 'windy', cold: 'cold', rainy: 'rainy', storm: 'storm',
  };
  const sceneFor = (context) => ({
    activity: activity.type,
    rpe,
    environment: CARDIO_SCENE_ENVIRONMENTS.has(context.sceneEnvironment) ? context.sceneEnvironment : 'unknown',
    time: times[context.time] || 'noon',
    weather: weatherTypes[context.weather] || 'unknown',
    mode: 'full',
  });
  const hero = document.querySelector('.cardio-detail-hero');
  hero.classList.toggle('has-journey-transition', hasJourneyContexts);
  hero.dataset.sceneTransition = hasJourneyContexts ? 'start-end' : 'start-only';
  const scene = hasJourneyContexts
    ? { mode: 'journey', start: sceneFor(start), end: sceneFor(end) }
    : sceneFor(start);
  const container = document.querySelector('#cardioDetailSceneStart');
  let frame = container.querySelector('iframe');
  if (!frame) {
    frame = document.createElement('iframe');
    frame.title = `Escena de ${activity.type}`;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('tabindex', '-1');
    frame.loading = 'eager';
    frame.addEventListener('load', () => {
      frame.dataset.ready = 'true';
      sendCardioDetailScene(frame);
    }, { once: true });
    frame.src = `${import.meta.env.BASE_URL}foxlab-cardio-scene.html?embed=1`;
    container.replaceChildren(frame);
  }
  frame.dataset.scene = JSON.stringify(scene);
  sendCardioDetailScene(frame);
}

function sendCardioDetailScene(frame) {
  if (frame.dataset.ready !== 'true' || !frame.contentWindow || !frame.dataset.scene) return;
  frame.contentWindow.postMessage({
    type: 'foxlab-cardio-scene:update',
    scene: JSON.parse(frame.dataset.scene),
  }, '*');
}

function renderCardioDetailSplits(activity, rpe) {
  const isManual = cardioDetailMode === 'manual';
  const blocks = Array.isArray(activity.cardioBlocks) ? activity.cardioBlocks : [];
  const container = document.querySelector('#cardioDetailSplits');
  const modeNote = document.querySelector('#cardioDetailRpeNote');
  document.querySelector('#cardioDetailModeAuto').setAttribute('aria-pressed', String(!isManual));
  document.querySelector('#cardioDetailModeManual').setAttribute('aria-pressed', String(isManual));
  document.querySelector('#cardioDetailBlockForm').hidden = !isManual;

  let items = [];
  if (isManual) {
    items = blocks.map((block, index) => ({
      id: block.id,
      label: block.label || `Bloque ${index + 1}`,
      distanceKm: Number(block.distanceKm),
      durationSeconds: Number(block.durationSeconds),
      rpe: Number(block.rpe),
      isWarmup: Boolean(block.isWarmup),
    }));
    const scoredCount = calculateCardioBlocksRpe(blocks).scoredBlockCount;
    modeNote.textContent = scoredCount
      ? activity.cardioRpeOverride
        ? `RPE de bloques: promedio ponderado por el pico · ${scoredCount} bloques efectivos. El valor final está ajustado manualmente.`
        : `RPE calculado con bloques efectivos (promedio × 0,6 + pico × 0,4) · ${scoredCount} ${scoredCount === 1 ? 'bloque' : 'bloques'}. La entrada en calor no cuenta.`
      : 'Agregá bloques con RPE para calcular el esfuerzo. Las entradas en calor se muestran, pero no se incluyen.';
  } else {
    items = calculateCardioAutoSplits(
      activity.routeSamples || [],
      activity.type,
      activity.durationSeconds,
      activity.cardioBlockDistanceKm,
    ).map((split, index) => ({ ...split, id: `auto-${index}`, rpe }));
    modeNote.textContent = items.length
      ? `Tramos GPS · cada ${items[0].intervalKm} km. Se usa el RPE final elegido.`
      : 'No hay muestras GPS temporizadas suficientes para reconstruir los tramos de esta actividad.';
  }

  container.innerHTML = items.length
    ? items.map((item) => {
      const color = getCardioEffortColor(item.rpe, item.isWarmup);
      const label = item.isWarmup ? `${item.label} · entrada en calor` : item.label;
      const duration = Number.isFinite(item.durationSeconds) && item.durationSeconds > 0
        ? formatActivityDuration(item.durationSeconds)
        : 'Tiempo no registrado';
      const pace = Number.isFinite(item.distanceKm) && Number.isFinite(item.durationSeconds) && item.distanceKm > 0
        ? activity.type === 'cycling'
          ? formatSpeed(item.distanceKm, item.durationSeconds)
          : formatPace(item.distanceKm, item.durationSeconds)
        : 'Ritmo no disponible';
      const rpeText = Number.isInteger(item.rpe) && item.rpe >= 1 && item.rpe <= 10 ? `${item.rpe}/10` : '—';
      return `<article class="cardio-detail-split${item.isWarmup ? ' is-warmup' : ''}">
        <div class="cardio-detail-split-heading"><strong>${escapeHtml(label)}</strong><span>${formatDistance(item.distanceKm)} · ${escapeHtml(duration)} · ${escapeHtml(pace)}</span></div>
        <div class="cardio-detail-split-meter"><span><i style="width:${Math.max(0, Math.min(100, Number(item.rpe) * 10))}%;background:${color}"></i></span><strong>RPE ${rpeText}</strong></div>
        ${isManual ? `<div class="cardio-detail-block-actions"><button type="button" data-edit-cardio-block="${escapeHtml(item.id)}">Editar</button><button type="button" data-remove-cardio-block="${escapeHtml(item.id)}">Quitar</button></div>` : ''}
      </article>`;
    }).join('')
    : `<p class="cardio-detail-map-empty">${isManual ? 'Todavía no hay bloques cargados.' : 'No se registraron datos suficientes para el desglose automático.'}</p>`;
}

function renderCardioActivityDetail() {
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity || activity.deletedAt) {
    closeCardioActivityDetail();
    return;
  }
  const rpe = cardioDetailRpeDraft || getCardioActivityRpe(activity);
  const start = activity.startedAtContext || null;
  const end = activity.endedAtContext || null;
  const startWeather = getCardioWeatherDetails(start);
  const endWeather = getCardioWeatherDetails(end);
  const startTime = getCardioContextTime(start);
  const endTime = getCardioContextTime(end);
  const activityLabel = DISTANCE_ACTIVITY_LABELS[activity.type] || 'Actividad';
  const contextAvailable = Boolean(start?.recordedAt);

  document.querySelector('#cardioDetailTitle').textContent = activityLabel;
  document.querySelector('#cardioDetailMeta').textContent = `${activityLabel} · ${activity.method === 'gps' ? 'GPS' : 'Registro manual'}${activity.plannedRouteName ? ` · Plan: ${activity.plannedRouteName}` : ''}`;
  document.querySelector('#cardioDetailActivityBadge').textContent = `${activityLabel}${activity.plannedRouteName ? ` · ${activity.plannedRouteName}` : ''}`;
  document.querySelector('#cardioDetailRpeBadge').textContent = `RPE ${rpe} · ${CARDIO_EFFORT_LABELS[rpe]}`;
  document.querySelector('#cardioDetailRpeSlider').value = String(rpe);
  document.querySelector('#cardioDetailCity').textContent = start?.city ? `📍 ${start.city}` : '📍 Localidad no registrada';
  document.querySelector('#cardioDetailWeather').textContent = contextAvailable
    ? `${startWeather?.[0] || '◇'}${startWeather ? ` ${startWeather[1]}` : ' Sin clima registrado'}${end?.recordedAt ? ` → ${endWeather?.[0] || '◇'}${endWeather ? ` ${endWeather[1]}` : ' Sin clima registrado'} · ${startTime || '—'} → ${endTime || '—'}` : ` · ${startTime || '—'} → hora de fin no registrada`}`
    : 'Clima y horarios de inicio/fin no registrados en esta actividad.';
  document.querySelector('#cardioDetailDate').textContent = activity.date === dateKey()
    ? 'Hoy'
    : formatDate(activity.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  document.querySelector('#cardioDetailDistance').textContent = formatDistance(activity.distanceKm);
  document.querySelector('#cardioDetailDuration').textContent = activity.durationSeconds == null
    ? 'No registrada'
    : formatActivityDuration(activity.durationSeconds);
  document.querySelector('#cardioDetailPaceLabel').textContent = activity.type === 'cycling' ? 'Velocidad' : 'Ritmo';
  document.querySelector('#cardioDetailPace').textContent = activity.durationSeconds == null
    ? '—'
    : activity.type === 'cycling'
      ? formatSpeed(activity.distanceKm, activity.durationSeconds)
      : formatPace(activity.distanceKm, activity.durationSeconds);
  renderCardioDetailScene(activity, rpe);
  renderCardioDetailSplits(activity, rpe);

  const hasRoute = getCardioActivityRoute(activity).length > 0;
  const map = document.querySelector('#cardioDetailMap');
  const empty = document.querySelector('#cardioDetailMapEmpty');
  map.hidden = !hasRoute;
  empty.hidden = hasRoute;
  empty.textContent = activity.method !== 'gps'
    ? 'Este registro manual no tiene una ruta GPS asociada.'
    : 'Esta actividad no tiene una ruta GPS guardada en este dispositivo.';
  if (hasRoute) renderCardioDetailMap(activity, cardioDetailRpeDraft || getCardioActivityRpe(activity), cardioDetailMode);
}

function persistCardioDetailChanges(changes) {
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity) return false;
  const previous = { ...activity };
  Object.assign(activity, changes, { updatedAt: new Date().toISOString() });
  if (persist()) return true;
  Object.assign(activity, previous);
  return false;
}

function openCardioActivityDetail(activityId, trigger) {
  const activity = state.distanceActivities.find((item) => item.id === activityId && !item.deletedAt);
  if (!activity) return;
  cardioDetailActivityId = activity.id;
  resetCardioDetailEnvironmentLookup();
  cardioDetailRpeDraft = getCardioActivityRpe(activity);
  cardioDetailMode = activity.cardioRpeMode === 'manual' ? 'manual' : 'auto';
  cardioDetailReturnFocus = trigger;
  const overlay = document.querySelector('#cardioDetailOverlay');
  overlay.hidden = false;
  document.body.classList.add('dialog-open');
  renderCardioActivityDetail();
  requestAnimationFrame(() => {
    resizeCardioDetailMap();
    document.querySelector('#cardioDetailClose').focus({ preventScroll: true });
  });
}

function closeCardioActivityDetail() {
  const overlay = document.querySelector('#cardioDetailOverlay');
  if (overlay.hidden) return;
  overlay.hidden = true;
  document.querySelector('#cardioDetailSceneStart').replaceChildren();
  document.querySelector('.cardio-detail-hero').classList.remove('has-journey-transition');
  resetCardioDetailEnvironmentLookup();
  cardioDetailActivityId = null;
  cardioDetailRpeDraft = null;
  document.body.classList.remove('dialog-open');
  cardioDetailReturnFocus?.focus?.({ preventScroll: true });
  cardioDetailReturnFocus = null;
}

function saveDistanceActivity({
  type,
  distanceKm,
  durationSeconds,
  method,
  route = [],
  routeSamples = [],
  cardioBlockDistanceKm = null,
  startedAtContext = null,
  endedAtContext = null,
  plannedRouteId = '',
  plannedRouteName = '',
  rpe = null,
  caloriesKcal,
}) {
  const now = new Date().toISOString();
  const estimatedCaloriesKcal = caloriesKcal === undefined
    ? estimateActivityCalories({ type, distanceKm, durationSeconds, weightKg: getLatestWeightKg(state.measurements) })
    : caloriesKcal;
  const activity = {
    id: makeId('distance'),
    type,
    distanceKm,
    durationSeconds: durationSeconds ?? null,
    method,
    ...(estimatedCaloriesKcal == null ? {} : { caloriesKcal: estimatedCaloriesKcal }),
    ...(rpe == null ? {} : { rpe }),
    ...(route.filter(Array.isArray).length > 1 ? { route } : {}),
    ...(routeSamples.filter(Boolean).length > 1 ? { routeSamples } : {}),
    ...(Number.isFinite(Number(cardioBlockDistanceKm)) && Number(cardioBlockDistanceKm) >= 0.1
      ? { cardioBlockDistanceKm: Number(cardioBlockDistanceKm) }
      : {}),
    ...(startedAtContext ? { startedAtContext } : {}),
    ...(endedAtContext ? { endedAtContext } : {}),
    ...(plannedRouteId && plannedRouteName ? { plannedRouteId, plannedRouteName } : {}),
    date: dateKey(),
    createdAt: now,
    updatedAt: now,
  };
  state.distanceActivities.push(activity);
  if (!persist()) {
    state.distanceActivities.pop();
    return false;
  }
  renderAll();
  showToast(method === 'gps' ? 'Recorrido guardado.' : 'Registro manual guardado.');
  return true;
}

// En segundo plano la pantalla no se ve: se apaga la brújula (genera decenas de eventos por segundo) y no se redibuja nada.
// Las lecturas GPS siguen llegando y guardándose; al volver se actualiza todo de una vez.
document.addEventListener('visibilitychange', () => {
  const tracker = distanceTracker;
  if (!tracker?.started || tracker.paused) return;
  if (document.hidden) {
    if (tracker.headingHandler) {
      stopDistanceHeadingTracking(tracker);
      tracker.headingPausedForBackground = true;
    }
    return;
  }
  if (tracker.headingPausedForBackground) {
    tracker.headingPausedForBackground = false;
    startDistanceHeadingTracking(tracker);
  }
  renderDistanceTracker();
  updateDistanceTrackerDisplay();
  if (tracker.currentLocation) {
    setMapDisplay(
      tracker.route,
      'Recorrido GPS real en curso · planificado en línea punteada',
      false,
      tracker.plannedRoute?.stops || [],
      tracker.plannedRoute?.points || [],
      tracker.currentLocation,
      tracker.currentLocationAccuracy,
      tracker.currentHeadingDegrees,
    );
  }
});

function clearDistanceTracker() {
  stopDistanceHeadingTracking(distanceTracker);
  stopGpsWatch(distanceTracker?.watchId);
  clearInterval(distanceTrackerTimer);
  distanceTrackerTimer = undefined;
  distanceTracker = null;
  distanceCompletion = null;
}

function prepareDistanceGps() {
  if (routineActivitySession || distanceCompletion) {
    showToast('Terminá o cancelá la rutina en curso antes de iniciar una salida GPS.');
    return;
  }
  if (distanceTracker) {
    if (distanceTracker.started && distanceTracker.paused) startDistanceGps();
    else navigate('inicio');
    return;
  }
  const activityType = document.querySelector('#distanceActivityType').value;
  if (!DISTANCE_ACTIVITY_LABELS[activityType]) {
    showToast('Elegí trote, caminata o ciclismo antes de iniciar.');
    focusDistanceActivityType();
    return;
  }
  const cardioBlockDistanceInput = document.querySelector('#distanceBlockDistanceKm');
  const cardioBlockDistanceKm = Number(cardioBlockDistanceInput.value);
  if (!cardioBlockDistanceInput.checkValidity() || !Number.isFinite(cardioBlockDistanceKm)
    || cardioBlockDistanceKm < 0.1 || cardioBlockDistanceKm > 100) {
    showToast('Elegí una distancia de bloque entre 0,1 y 100 km.');
    cardioBlockDistanceInput.focus();
    return;
  }
  const plannedRoute = state.plannedRoutes.find((route) => route.id === document.querySelector('#distancePlannedRoute').value);
  const plannedRoutePoints = plannedRoute?.points?.filter((point) => Array.isArray(point)
    && Number.isFinite(point[0]) && Number.isFinite(point[1])) || [];
  distanceTracker = {
    type: activityType,
    cardioBlockDistanceKm,
    completedBlockCount: 0,
    lastBlockAnnouncement: '',
    plannedRoute: plannedRoute ? {
      id: plannedRoute.id,
      name: plannedRoute.name,
      mode: plannedRoute.mode,
      distanceKm: plannedRoute.distanceKm,
      points: plannedRoutePoints,
      cumulativeDistancesKm: getRouteCumulativeDistancesKm(plannedRoutePoints),
      instructions: Array.isArray(plannedRoute.instructions) ? plannedRoute.instructions : [],
      stops: plannedRoute.stops || [],
    } : null,
    routeProgressKm: 0,
    currentLocation: null,
    currentLocationAccuracy: null,
    distanceMeters: 0,
    elapsedMs: 0,
    startedAt: null,
    started: false,
    lastPosition: null,
    route: [],
    routeSamples: [],
    startedAtContext: null,
    endedAtContext: null,
    awaitingFirstPosition: false,
    currentSpeedKmh: null,
    maxSpeedKmh: 0,
    currentHeadingDegrees: null,
    headingHandler: null,
    headingSource: null,
    headingPermissionGranted: false,
    headingPermissionPending: false,
    headingPermissionState: 'unknown',
    headingUpdatedAt: 0,
    gpsHeadingUpdatedAt: 0,
    headingNoticeShown: false,
    watchId: null,
    paused: false,
    status: '',
  };
  renderDistanceTracker();
  renderMascot();
  navigate('inicio');
  showToast(`${DISTANCE_ACTIVITY_LABELS[activityType]} lista. Tocá “${DISTANCE_START_LABELS[activityType]}” cuando quieras empezar.`);
}

function stopDistanceHeadingTracking(tracker) {
  if (!tracker?.headingHandler) return;
  window.removeEventListener('deviceorientation', tracker.headingHandler, true);
  window.removeEventListener('deviceorientationabsolute', tracker.headingHandler, true);
  tracker.headingHandler = null;
}

function setDistanceTrackerHeading(tracker, heading, source) {
  if (!Number.isFinite(heading)) return false;
  const now = Date.now();
  if (source === 'compass' && tracker.headingSource === 'gps' && now - tracker.gpsHeadingUpdatedAt < 8000) return false;
  const previous = tracker.currentHeadingDegrees;
  const difference = previous === null
    ? 360
    : Math.abs(((heading - previous + 540) % 360) - 180);
  if (difference < 1.5 && now - tracker.headingUpdatedAt < 350) {
    if (source === 'gps') {
      tracker.headingSource = 'gps';
      tracker.headingUpdatedAt = now;
      tracker.gpsHeadingUpdatedAt = now;
    }
    return false;
  }
  const sourceChanged = tracker.headingSource !== null && tracker.headingSource !== source;
  tracker.currentHeadingDegrees = smoothHeadingDegrees(previous, heading, sourceChanged ? 0.7 : source === 'gps' ? 0.45 : 0.2);
  tracker.headingUpdatedAt = now;
  tracker.headingSource = source;
  if (source === 'gps') tracker.gpsHeadingUpdatedAt = now;
  return true;
}

function startDistanceHeadingTracking(tracker) {
  const OrientationEvent = window.DeviceOrientationEvent;
  if (!OrientationEvent) {
    if (!tracker.headingNoticeShown) {
      showToast('La brújula no está disponible; la flecha usará el rumbo GPS mientras te movés.');
      tracker.headingNoticeShown = true;
    }
    return;
  }
  if (tracker.headingHandler || tracker.headingPermissionPending) return;

  const listenForHeading = () => {
    if (distanceTracker !== tracker || tracker.paused || !tracker.started || tracker.headingHandler) return;
    tracker.headingHandler = (event) => {
      if (distanceTracker !== tracker || tracker.paused || !tracker.started) return;
      const heading = getDeviceHeadingDegrees(event);
      if (!setDistanceTrackerHeading(tracker, heading, 'compass')) return;
      if (!tracker.currentLocation) return;
      setMapDisplay(
        tracker.route,
        mapDisplay.title,
        false,
        tracker.plannedRoute?.stops || [],
        tracker.plannedRoute?.points || [],
        tracker.currentLocation,
        tracker.currentLocationAccuracy,
        heading,
      );
      renderMascot();
    };
    window.addEventListener('deviceorientation', tracker.headingHandler, true);
    window.addEventListener('deviceorientationabsolute', tracker.headingHandler, true);
  };

  if (tracker.headingPermissionGranted) {
    listenForHeading();
    return;
  }

  const requestPermission = OrientationEvent.requestPermission;
  if (typeof requestPermission !== 'function') {
    tracker.headingPermissionGranted = true;
    listenForHeading();
    return;
  }

  tracker.headingPermissionPending = true;
  try {
    Promise.resolve(requestPermission.call(OrientationEvent)).then((permission) => {
      tracker.headingPermissionPending = false;
      if (distanceTracker !== tracker) return;
      if (permission !== 'granted') {
        tracker.headingPermissionState = 'denied';
        if (!tracker.headingNoticeShown) {
          showToast('Sin permiso de brújula; la flecha usará el rumbo GPS mientras te movés.');
          tracker.headingNoticeShown = true;
        }
        return;
      }
      tracker.headingPermissionGranted = true;
      tracker.headingPermissionState = 'granted';
      listenForHeading();
    }).catch(() => {
      tracker.headingPermissionPending = false;
      tracker.headingPermissionState = 'error';
      if (distanceTracker === tracker && !tracker.headingNoticeShown) {
        showToast('No se pudo acceder a la brújula; la flecha usará el rumbo GPS mientras te movés.');
        tracker.headingNoticeShown = true;
      }
    });
  } catch {
    tracker.headingPermissionPending = false;
    tracker.headingPermissionState = 'error';
    if (!tracker.headingNoticeShown) {
      showToast('No se pudo acceder a la brújula; la flecha usará el rumbo GPS mientras te movés.');
      tracker.headingNoticeShown = true;
    }
  }
}

function startDistanceGps() {
  if (routineActivitySession || distanceCompletion) {
    showToast('Terminá o cancelá la rutina en curso antes de iniciar una salida GPS.');
    return;
  }
  if (!distanceTracker) {
    showToast('Primero prepará una salida GPS desde Rutina.');
    return;
  }
  if (!canTrackInBackground() && (!navigator.geolocation || !window.isSecureContext)) {
    showToast('El GPS necesita HTTPS y permiso de ubicación. El enlace HTTP con la IP de la red local no habilita GPS; usá la dirección HTTPS con el certificado local instalado.');
    return;
  }
  if (distanceTracker.started && !distanceTracker.paused) return;

  const tracker = distanceTracker;
  if (!tracker.startedAtContext) tracker.startedAtContext = captureDistanceActivityContext();
  tracker.started = true;
  tracker.startedAt = Date.now();
  tracker.awaitingFirstPosition = true;
  if (tracker.route.length && tracker.route[tracker.route.length - 1] !== null) {
    tracker.route.push(null);
    tracker.routeSamples.push(null);
  }
  tracker.lastPosition = null;
  tracker.currentSpeedKmh = null;
  tracker.signalLost = false;
  tracker.lastFixAt = null;
  tracker.paused = false;
  tracker.status = 'Buscando señal GPS…';
  startDistanceHeadingTracking(tracker);
  tracker.watchId = startGpsWatch(tracker.type, (position) => {
    if (distanceTracker !== tracker) return;
    tracker.lastFixAt = Date.now();
    if (tracker.signalLost) {
      // Volvió la señal tras un corte: el nuevo tramo no se une con el anterior para no sumar distancia que no se midió.
      tracker.signalLost = false;
      tracker.lastPosition = null;
      if (tracker.route.length && tracker.route[tracker.route.length - 1] !== null) {
        tracker.route.push(null);
        tracker.routeSamples.push(null);
      }
    }
    const { latitude, longitude, accuracy } = position.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy) || accuracy > 500) {
      tracker.status = 'Señal GPS imprecisa; buscando una ubicación mejor…';
      renderDistanceTracker();
      return;
    }

    const current = { latitude, longitude, accuracy, timestamp: position.timestamp };
    const locationPoint = [latitude, longitude];
    tracker.currentLocation = locationPoint;
    tracker.currentLocationAccuracy = accuracy;
    if (!isGpsAccuracyAcceptable(accuracy)) {
      tracker.status = 'Ubicación aproximada; buscando una señal GPS más precisa…';
      setMapDisplay(
        tracker.route,
        'Ubicación GPS aproximada · buscando una señal más precisa',
        false,
        tracker.plannedRoute?.stops || [],
        tracker.plannedRoute?.points || [],
        locationPoint,
        accuracy,
        tracker.currentHeadingDegrees,
      );
      renderDistanceTracker();
      return;
    }

    const hasGpsCourse = Number.isFinite(position.coords.heading)
      && position.coords.heading >= 0
      && position.coords.heading <= 360
      && Number.isFinite(position.coords.speed)
      && position.coords.speed >= 0.8;
    if (hasGpsCourse) setDistanceTrackerHeading(tracker, position.coords.heading, 'gps');

    if (tracker.plannedRoute) {
      const progressKm = getRouteProgressKm(tracker.plannedRoute, locationPoint);
      if (progressKm != null) tracker.routeProgressKm = keepRouteProgressMonotonic(tracker.routeProgressKm, progressKm);
    }
    tracker.awaitingFirstPosition = false;
    const isFirstLocation = !tracker.route.some((point) => Array.isArray(point));
    if (tracker.lastPosition) {
      const previous = tracker.lastPosition;
      const segment = calculateGpsSegment(previous, current);
      if (segment.discardedForSpeed) {
        tracker.lastPosition = current;
        tracker.status = 'Se descartó una lectura GPS imprecisa; el registro sigue activo.';
        renderDistanceTracker();
        return;
      }
      if (segment.accepted) {
        const minimumBearingDistance = Math.max(5, (previous.accuracy + current.accuracy) * 0.5);
        if (!hasGpsCourse && segment.segmentMeters >= minimumBearingDistance) {
          const movementHeading = calculateBearingDegreesBetweenPoints(
            [previous.latitude, previous.longitude],
            locationPoint,
          );
          if (movementHeading !== null) setDistanceTrackerHeading(tracker, movementHeading, 'gps');
        }
        tracker.distanceMeters = accumulateDistanceMeters(tracker.distanceMeters, segment.segmentMeters);
        tracker.lastPosition = current;
        tracker.route.push(locationPoint);
        tracker.routeSamples.push({
          point: locationPoint,
          distanceMeters: tracker.distanceMeters,
          elapsedSeconds: millisecondsToSeconds(getDistanceElapsedMs()),
        });
        announceCompletedCardioBlock(tracker);
        tracker.currentSpeedKmh = segment.speedKmh;
        tracker.maxSpeedKmh = updateMaximumSpeedKmh(tracker.maxSpeedKmh, tracker.currentSpeedKmh);
      } else {
        tracker.currentSpeedKmh = 0;
      }
    } else {
      tracker.lastPosition = current;
      if (isFirstLocation || tracker.route[tracker.route.length - 1] === null) {
        tracker.route.push(locationPoint);
        tracker.routeSamples.push({
          point: locationPoint,
          distanceMeters: tracker.distanceMeters,
          elapsedSeconds: millisecondsToSeconds(getDistanceElapsedMs()),
        });
      }
    }
    tracker.status = 'GPS activo · recorrido en marcha.';
    setMapDisplay(
      tracker.route,
      'Recorrido GPS real en curso · planificado en línea punteada',
      isFirstLocation,
      tracker.plannedRoute?.stops || [],
      tracker.plannedRoute?.points || [],
      tracker.currentLocation,
      tracker.currentLocationAccuracy,
      tracker.currentHeadingDegrees,
    );
    renderDistanceTracker();
  }, (error) => {
    if (distanceTracker !== tracker) return;
    if (!isFatalGpsError(error)) {
      // Señal perdida o tiempo agotado (túnel, edificio, el sistema frenó la app un rato): es temporal.
      // El recorrido y el cronómetro siguen, y se retoma solo cuando vuelva la señal.
      tracker.signalLost = true;
      tracker.status = 'Sin señal GPS por ahora. El recorrido sigue activo y se retoma solo cuando vuelva la señal; si no vuelve, revisá que la ubicación del dispositivo esté activada.';
      renderDistanceTracker();
      return;
    }
    tracker.elapsedMs = getDistanceElapsedMs();
    tracker.startedAt = null;
    tracker.paused = true;
    tracker.lastPosition = null;
    stopDistanceHeadingTracking(tracker);
    stopGpsWatch(tracker.watchId);
    tracker.watchId = null;
    clearInterval(distanceTrackerTimer);
    distanceTrackerTimer = undefined;
    tracker.status = 'No se concedió permiso de ubicación. Podés probar de nuevo o cargar la distancia manualmente.';
    renderDistanceTracker();
    renderMascot();
  }, { onNotificationsDenied: () => showToast('Sin permiso de notificaciones Android no muestra el aviso de seguimiento, pero el GPS sigue registrando.') });
  clearInterval(distanceTrackerTimer);
  distanceTrackerTimer = setInterval(updateDistanceTrackerDisplay, 1000);
  renderDistanceTracker();
  navigate('inicio');
}

function pauseDistanceGps() {
  if (!distanceTracker?.started || distanceTracker.paused) return;
  distanceTracker.elapsedMs = getDistanceElapsedMs();
  distanceTracker.startedAt = null;
  distanceTracker.paused = true;
  distanceTracker.lastPosition = null;
  distanceTracker.currentSpeedKmh = null;
  stopDistanceHeadingTracking(distanceTracker);
  stopGpsWatch(distanceTracker.watchId);
  distanceTracker.watchId = null;
  clearInterval(distanceTrackerTimer);
  distanceTrackerTimer = undefined;
  distanceTracker.status = 'Recorrido pausado.';
  renderDistanceTracker();
  renderMascot();
}

function finishDistanceGps() {
  if (!distanceTracker?.started) return;
  const tracker = distanceTracker;
  tracker.endedAtContext = captureDistanceActivityContext();
  const durationSeconds = roundMillisecondsToSeconds(getDistanceElapsedMs());
  const distanceKm = roundDistanceKm(metersToKilometers(tracker.distanceMeters));
  const route = tracker.route;
  pauseDistanceGps();
  setMapDisplay(
    route,
    distanceKm > 0
      ? 'Recorrido GPS real finalizado · planificado en línea punteada'
      : 'Sin distancia GPS registrada · ruta planificada como referencia',
    true,
    tracker.plannedRoute?.stops || [],
    tracker.plannedRoute?.points || [],
    tracker.currentLocation,
    tracker.currentLocationAccuracy,
    tracker.currentHeadingDegrees,
  );
  clearDistanceTracker();
  distanceCompletion = {
    tracker,
    distanceKm,
    durationSeconds,
    caloriesKcal: estimateActivityCalories({
      type: tracker.type,
      distanceKm,
      durationSeconds,
      weightKg: getLatestWeightKg(state.measurements),
    }),
    startedAtContext: tracker.startedAtContext,
    endedAtContext: tracker.endedAtContext,
    routeSamples: tracker.routeSamples,
    cardioBlockDistanceKm: tracker.cardioBlockDistanceKm,
  };
  renderDistanceTracker();
  renderMascot();
  showToast(distanceKm > 0
    ? 'Recorrido finalizado. Elegí cómo te sentiste para guardarlo.'
    : 'Recorrido finalizado sin distancia GPS. Podés guardar la duración y el esfuerzo.');
}

function saveDistanceCompletion(rpe) {
  const completion = distanceCompletion;
  if (!completion) return;
  const { tracker, distanceKm, durationSeconds } = completion;
  if (!saveDistanceActivity({
    type: tracker.type,
    distanceKm,
    durationSeconds,
    method: 'gps',
    route: tracker.route,
    routeSamples: completion.routeSamples || tracker.routeSamples,
    cardioBlockDistanceKm: completion.cardioBlockDistanceKm || tracker.cardioBlockDistanceKm,
    startedAtContext: completion.startedAtContext || tracker.startedAtContext,
    endedAtContext: completion.endedAtContext || tracker.endedAtContext,
    plannedRouteId: tracker.plannedRoute?.id,
    plannedRouteName: tracker.plannedRoute?.name,
    rpe,
    caloriesKcal: completion.caloriesKcal,
  })) return;
  distanceCompletion = null;
  renderMascot();
}

function clearUnfinishedDistanceMap(tracker) {
  const plannedRoute = tracker?.plannedRoute;
  const plannedPoints = plannedRoute?.points || [];
  setMapDisplay(
    [],
    plannedRoute
      ? `${plannedRoute.name} · plan de referencia punteado; el GPS guardará tu recorrido real`
      : 'Elegí una ruta guardada para verla acá o iniciá la salida GPS para registrar tu recorrido real.',
    Boolean(plannedRoute),
    plannedRoute?.stops || [],
    plannedPoints,
  );
}

async function cancelDistanceActivity() {
  const completion = distanceCompletion;
  const tracker = distanceTracker;
  if (!completion && !tracker) return;

  if (completion) {
    if (!(await confirmInApp({
      title: 'Descartar recorrido',
      message: 'El recorrido finalizado no se va a guardar en el historial.',
      confirmLabel: 'Descartar recorrido',
      danger: true,
    }))) return;
    if (distanceCompletion !== completion) return;
    distanceCompletion = null;
    clearUnfinishedDistanceMap(completion.tracker);
    renderMascot();
    showToast('Recorrido descartado.');
    return;
  }
  if (!(await confirmInApp({
    title: 'Descartar recorrido',
    message: 'El recorrido en curso se va a descartar y no se guardará en el historial.',
    confirmLabel: 'Descartar recorrido',
    danger: true,
  }))) return;
  if (distanceTracker !== tracker) return;
  clearDistanceTracker();
  clearUnfinishedDistanceMap(tracker);
  renderDistanceTracker();
  renderMascot();
}

function getWeeklyFoxSceneData(assignment) {
  const routine = state.routines.find((item) => item.id === assignment && !item.deletedAt);
  const location = FOX_ENVIRONMENTS[state.profile.foxEnvironment] ? state.profile.foxEnvironment : 'park';
  if (assignment === 'rest') {
    return { activity: 'bedtime', location: 'indoor', time: 'midnight', weather: 'temperate' };
  }
  if (!routine) return { activity: 'welcome', location, time: 'afternoon', weather: 'temperate' };
  const { activityType } = getRoutineActivityContext(null, routine);
  return {
    activity: activityType === 'cycling' || activityType === 'running' || activityType === 'walking'
      ? activityType
      : 'workout_active',
    location: activityType === 'workout' ? 'indoor' : location,
    time: 'afternoon',
    weather: 'temperate',
  };
}

function renderWeeklyFoxScene(dayId, assignment, idPrefix = 'weekly') {
  const scene = renderDailyScene({
    ...getWeeklyFoxSceneData(assignment),
    showCalendar: false,
    streak: 0,
    outfit: 'sporty',
  });
  const prefix = `${idPrefix}-${dayId}`;
  return scene
    .replace(/viewBox="0 0 320 230"/, 'viewBox="0 0 320 230" preserveAspectRatio="xMidYMid slice"')
    .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`);
}

function getWeeklyPlanActivityLabel(assignment, routine) {
  if (assignment === 'rest') return 'Recuperación';
  if (!routine) return 'Día libre';
  const { activityType } = getRoutineActivityContext(null, routine);
  return DISTANCE_ACTIVITY_LABELS[activityType] || 'Fuerza / rutina';
}

function updateWeeklyRoutineCarouselControls() {
  const dayList = document.querySelector('#weeklyRoutineDays');
  const controls = document.querySelector('#weeklyRoutineCarouselControls');
  const pages = document.querySelector('#weeklyRoutinePages');
  if (!dayList || !controls || !pages) return;
  const width = dayList.clientWidth;
  const pageCount = width > 0 && dayList.scrollWidth > width + 1
    ? Math.ceil(dayList.scrollWidth / width)
    : 1;
  const currentPage = width > 0 ? Math.min(pageCount - 1, Math.round(dayList.scrollLeft / width)) : 0;
  controls.hidden = pageCount <= 1;
  if (Number(pages.dataset.pageCount) !== pageCount) {
    pages.dataset.pageCount = String(pageCount);
    pages.innerHTML = Array.from({ length: pageCount }, (_, index) => `
      <button class="weekly-routine-page" type="button" data-weekly-routine-page="${index}" aria-label="Mostrar página ${index + 1} de ${pageCount}" aria-current="${index === currentPage}"></button>
    `).join('');
  }
  pages.querySelectorAll('[data-weekly-routine-page]').forEach((button) => {
    button.setAttribute('aria-current', String(Number(button.dataset.weeklyRoutinePage) === currentPage));
  });
  document.querySelector('#weeklyRoutinePrevious').disabled = currentPage <= 0;
  document.querySelector('#weeklyRoutineNext').disabled = currentPage >= pageCount - 1;
}

function scrollWeeklyRoutineCarousel(direction) {
  const dayList = document.querySelector('#weeklyRoutineDays');
  if (!dayList?.clientWidth) return;
  const pageCount = Math.max(1, Math.ceil(dayList.scrollWidth / dayList.clientWidth));
  const currentPage = Math.min(pageCount - 1, Math.round(dayList.scrollLeft / dayList.clientWidth));
  const targetPage = Math.max(0, Math.min(pageCount - 1, currentPage + direction));
  dayList.scrollTo({ left: targetPage * dayList.clientWidth, behavior: 'smooth' });
}

function renderWeeklyRoutinePlanner() {
  const dayList = document.querySelector('#weeklyRoutineDays');
  if (!dayList) return;
  renderUpcomingDays();
  const todayId = getWeeklyDayId();
  if (!WEEK_DAYS.some((day) => day.id === selectedWeeklyPlanDayId)) selectedWeeklyPlanDayId = todayId;
  const routines = state.routines.filter((routine) => !routine.deletedAt);
  const plannedCount = WEEK_DAYS.filter((day) => {
    const assignment = state.weeklyRoutinePlan[day.id];
    return assignment === 'rest' || routines.some((routine) => routine.id === assignment);
  }).length;
  const daysPerWeek = normalizeOptionalProfileNumber(state.profile.daysPerWeek, 1, 7, true);
  document.querySelector('#weeklyRoutineSummary').textContent = daysPerWeek
    ? `${plannedCount}/7 planificados · referencia: ${daysPerWeek} días/sem`
    : `${plannedCount}/7 planificados`;
  dayList.innerHTML = WEEK_DAYS.map((day) => {
    const assignment = state.weeklyRoutinePlan[day.id];
    const routine = routines.find((item) => item.id === assignment);
    const time = state.weeklyRoutinePlanTime[day.id];
    const label = assignment === 'rest' ? 'Descanso' : routine?.name || 'Sin asignar';
    const currentDay = day.id === todayId;
    return `<button class="weekly-routine-day" type="button" data-weekly-routine-day="${day.id}" aria-label="${escapeHtml(day.label)}: ${escapeHtml(label)}${time ? `, ${escapeHtml(time)}` : ''}${currentDay ? ', hoy' : ''}" aria-current="${currentDay ? 'date' : 'false'}" aria-pressed="${day.id === selectedWeeklyPlanDayId}">
      <span class="weekly-routine-fox-scene" aria-hidden="true">${renderWeeklyFoxScene(day.id, assignment)}</span>
      <span class="weekly-routine-day-heading"><span class="weekly-routine-day-name">${day.short}</span>${currentDay ? '<span class="weekly-routine-day-today">Hoy</span>' : ''}</span>
      <span class="weekly-routine-day-copy"><strong>${escapeHtml(label)}</strong><small>${escapeHtml(getWeeklyPlanActivityLabel(assignment, routine))}${time ? ` · ${escapeHtml(time)}` : ''}</small></span>
    </button>`;
  }).join('');
  updateWeeklyRoutineCarouselControls();

  const selectedDay = WEEK_DAYS.find((day) => day.id === selectedWeeklyPlanDayId);
  const selectedAssignment = state.weeklyRoutinePlan[selectedDay.id];
  const selectedRoutine = routines.find((routine) => routine.id === selectedAssignment);
  const select = document.querySelector('#weeklyRoutineAssignment');
  select.innerHTML = `<option value="">Sin asignar</option><option value="rest">Descanso</option>${routines.map((routine) => `<option value="${escapeHtml(routine.id)}">${escapeHtml(routine.name)}</option>`).join('')}`;
  select.value = selectedAssignment === 'rest' || selectedRoutine ? selectedAssignment : '';
  const timeInput = document.querySelector('#weeklyRoutineTime');
  timeInput.value = state.weeklyRoutinePlanTime[selectedDay.id] || '';
  timeInput.disabled = !selectedRoutine;
  document.querySelector('#weeklyRoutineEditorLabel').textContent = `Plan para ${selectedDay.label}`;
  const status = document.querySelector('#weeklyRoutineStatus');
  status.textContent = selectedAssignment === 'rest'
    ? 'Este día queda reservado para descansar.'
    : selectedRoutine
      ? `La rutina “${selectedRoutine.name}” se repite este día cada semana.${timeInput.value ? ` Horario ${timeInput.value}: calentamiento desde 15 min antes; si no empezás en 30 min, el zorrito queda impaciente.` : ''}`
      : routines.length
        ? 'Este día todavía no tiene nada asignado. El plan se repite todas las semanas.'
        : 'Todavía no hay rutinas para asignar. Podés crear una en “Rutinas de entrenamiento” o marcar este día como descanso.';
}

function renderRoutine() {
  const summary = document.querySelector('#routineSummary');
  const list = document.querySelector('#routineList');
  const routine = getActiveRoutine();
  const selector = document.querySelector('#routineSelector');
  const nameInput = document.querySelector('#routineName');
  const executionMode = document.querySelector('#routineExecutionMode');
  const availableRoutines = state.routines.filter((item) => !item.deletedAt);
  document.querySelector('#routineManagerCurrentName').textContent = routine?.name || 'Sin rutina seleccionada';
  document.querySelector('#routineManagerCount').textContent = `${availableRoutines.length} guardadas`;
  selector.innerHTML = availableRoutines.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join('');
  selector.value = routine?.id || '';
  selector.disabled = Boolean(routineActivitySession) || !availableRoutines.length;
  executionMode.value = routine?.executionMode === 'per_exercise' ? 'per_exercise' : 'per_set';
  executionMode.disabled = Boolean(routineActivitySession) || !routine;
  nameInput.value = routine?.name || '';
  nameInput.disabled = Boolean(routineActivitySession) || !routine;
  document.querySelector('#routineNameForm button').disabled = Boolean(routineActivitySession) || !routine;
  document.querySelector('#createRoutine').disabled = Boolean(routineActivitySession);
  document.querySelector('#deleteRoutine').disabled = Boolean(routineActivitySession) || availableRoutines.length <= 1;
  document.querySelector('#showExerciseForm').disabled = Boolean(routineActivitySession) || !routine || !document.querySelector('#routineExercisesDisclosure').open;
  renderDistanceTracker();
  const setsTotal = state.exercises.reduce((total, exercise) => total + Number(exercise.sets || 0), 0);
  renderRoutePlanner();
  const modeLabel = routine?.executionMode === 'per_exercise' ? 'por ejercicio' : 'por serie';
  summary.innerHTML = routine
    ? `<strong>${escapeHtml(routine.name)}</strong> · ${state.exercises.length} ejercicios · ${setsTotal} series · ejecución ${modeLabel}`
    : 'Creá una rutina para agregar ejercicios y empezar.';
  if (!routine) {
    list.innerHTML = '<article class="panel empty-note">Todavía no hay rutinas guardadas. Creá una para empezar.</article>';
    renderRoutineActivity();
    return;
  }
  if (!state.exercises.length) {
    list.innerHTML = '<article class="panel empty-note">Tu rutina está vacía. Agregá un ejercicio para empezar.</article>';
    renderRoutineActivity();
    return;
  }
  list.innerHTML = state.exercises.map((exercise, index) => {
    const inputStep = exercise.unit === 'reps' ? '1' : '0.1';
    const inputType = (exercise.unit === 'seconds' || exercise.unit === 'minutes' || exercise.unit === 'km') ? 'decimal' : 'number';
    const sets = Array.from({ length: Number(exercise.sets) }, (_, setIndex) => `
      <div class="set-cell">
        <label for="${exercise.id}-set-${setIndex}">Serie ${setIndex + 1} · ${UNIT_LABELS[exercise.unit]}</label>
        <input id="${exercise.id}-set-${setIndex}" type="number" min="0" step="${inputStep}" inputmode="${inputType === 'decimal' ? 'decimal' : 'numeric'}" placeholder="${escapeHtml(exercise.goal)}" data-exercise-id="${escapeHtml(exercise.id)}" data-set="${setIndex + 1}" aria-label="${escapeHtml(exercise.name)}, serie ${setIndex + 1}, resultado en ${UNIT_NAMES[exercise.unit]}">
      </div>
      <div class="set-cell">
        <label for="${exercise.id}-rpe-${setIndex}">RPE · opcional</label>
        <select id="${exercise.id}-rpe-${setIndex}" data-rpe-exercise="${escapeHtml(exercise.id)}" data-rpe-set="${setIndex + 1}" aria-label="${escapeHtml(exercise.name)}, serie ${setIndex + 1}, esfuerzo percibido">
          <option value="">—</option>${Array.from({ length: 10 }, (_, n) => `<option value="${n + 1}">${n + 1}</option>`).join('')}
        </select>
      </div>`).join('');
    return `<article class="panel exercise-card" data-card="${escapeHtml(exercise.id)}">
      <div class="exercise-top"><span class="exercise-number">${String(index + 1).padStart(2, '0')}</span><div class="exercise-title"><div><h2>${escapeHtml(exercise.name)}</h2><p>${exercise.sets} series · ${formatValue(exercise.goal, exercise.unit)} por serie${exercise.category === 'warmup' ? ' · Entrada en calor / movilidad' : ''} · descanso entre series ${exercise.restBetweenSets} seg · entre ejercicios ${exercise.restBetweenExercises} seg</p></div></div><button class="subtle-button remove-exercise" type="button" data-remove="${escapeHtml(exercise.id)}" aria-label="Quitar ${escapeHtml(exercise.name)} de la rutina" title="Quitar ejercicio">×</button></div>
      <div class="set-grid">${sets}</div>
      <label class="exercise-note"><input type="text" maxlength="240" placeholder="Nota para este ejercicio (opcional)" data-note="${escapeHtml(exercise.id)}" aria-label="Nota para ${escapeHtml(exercise.name)}"></label>
      <details class="exercise-edit"><summary>Editar series, duración o descansos</summary><form class="edit-exercise-form" data-edit="${escapeHtml(exercise.id)}">
        <div class="form-grid">
          <label class="field field-wide">Nombre<input name="name" required maxlength="60" value="${escapeHtml(exercise.name)}"></label>
          <label class="field field-wide">Descripción del ejercicio (opcional)<textarea name="description" rows="3" maxlength="500">${escapeHtml(exercise.description || '')}</textarea></label>
          <label class="field">Tipo de ejercicio<select name="category"><option value="effective" ${exercise.category !== 'warmup' ? 'selected' : ''}>Serie efectiva</option><option value="warmup" ${exercise.category === 'warmup' ? 'selected' : ''}>Entrada en calor / movilidad</option></select></label>
          <label class="field">Series<input name="sets" type="number" min="1" max="20" required value="${escapeHtml(exercise.sets)}"></label>
          <label class="field">Duración u objetivo por serie<input name="goal" type="number" min="0.1" step="any" required value="${escapeHtml(exercise.goal)}"></label>
          <label class="field">Unidad<select name="unit">${Object.entries(UNIT_NAMES).map(([key, label]) => `<option value="${key}" ${exercise.unit === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
          <label class="field">Descanso entre series (seg)<input name="restBetweenSets" type="number" min="0" max="3600" required value="${escapeHtml(exercise.restBetweenSets)}"></label>
          <label class="field">Descanso entre ejercicios (seg)<input name="restBetweenExercises" type="number" min="0" max="3600" required value="${escapeHtml(exercise.restBetweenExercises)}"></label>
        </div><button class="button button-secondary edit-save" type="submit">Actualizar ejercicio</button>
      </form></details>
    </article>`;
  }).join('');
  renderRoutineActivity();
}

function getRoutineCurrentExercise(session = routineActivitySession) {
  const routine = session && state.routines.find((item) => item.id === session.routineId);
  return routine?.exercises.find((item) => item.id === session.exerciseIds[session.exerciseIndex]) || null;
}

function isTimedRoutineExercise(exercise) {
  return Boolean(exercise && ['seconds', 'minutes'].includes(exercise.unit) && Number(exercise.goal) > 0);
}

function getRoutinePhaseElapsedMs() {
  if (!routineActivitySession) return 0;
  return calculateElapsedDurationMs(routineActivitySession.phaseElapsedMs, routineActivitySession.phaseStartedAt);
}

function getRoutinePhaseRemainingMs() {
  if (!routineActivitySession || routineActivitySession.phaseRemainingMs == null) return null;
  return calculateRemainingDurationMs(routineActivitySession.phaseRemainingMs, getRoutinePhaseElapsedMs());
}

function getRoutineClockText() {
  const session = routineActivitySession;
  if (!session) return '0:00';
  if (session.phase === 'ready') return '—';
  if (session.phase === 'completed') return '✓';
  if (session.phase === 'effort') return 'RPE';
  if (session.phase === 'activity' && !isTimedRoutineExercise(getRoutineCurrentExercise())) {
    return formatActivityDuration(floorMillisecondsToSeconds(getRoutinePhaseElapsedMs()));
  }
  return formatActivityDuration(ceilMillisecondsToSeconds(getRoutinePhaseRemainingMs() || 0));
}

function stopRoutineTimer() {
  clearInterval(routineActivityTimer);
  routineActivityTimer = undefined;
}

function scheduleRoutineTimer() {
  stopRoutineTimer();
  if (!routineActivitySession || routineActivitySession.paused || ['ready', 'completed', 'effort'].includes(routineActivitySession.phase)) return;
  routineActivityTimer = setInterval(updateRoutineActivityTimer, 200);
}

function playWhistle(count = 1) {
  if (typeof Audio === 'undefined') return;
  if (!whistleAudio) {
    whistleAudio = new Audio(new URL('./silbato-inicio.mp3', window.location.href).toString());
    whistleAudio.preload = 'auto';
  }
  whistleQueue.push(count);
  playNextWhistle();
}

function playNextWhistle() {
  if (!whistleAudio || whistlePlaying || !whistleQueue.length) return;
  whistlePlaying = true;
  const sequenceId = ++whistleSequenceId;
  let remaining = whistleQueue.shift();
  const playNext = () => {
    if (sequenceId !== whistleSequenceId) return;
    whistleAudio.currentTime = 0;
    whistleAudio.onended = () => {
      if (sequenceId !== whistleSequenceId) return;
      remaining -= 1;
      if (remaining > 0) whistleReplayTimeout = setTimeout(playNext, 180);
      else {
        whistlePlaying = false;
        whistleAudio.onended = null;
        playNextWhistle();
      }
    };
    const playback = whistleAudio.play();
    if (playback?.catch) {
      playback.catch(() => {
        if (sequenceId !== whistleSequenceId) return;
        whistlePlaying = false;
        whistleQueue = [];
        showToast('No se pudo reproducir el silbato. Revisá el volumen del dispositivo.');
      });
    }
  };
  playNext();
}

function stopWhistle() {
  whistleSequenceId += 1;
  whistleQueue = [];
  whistlePlaying = false;
  clearTimeout(whistleReplayTimeout);
  whistleReplayTimeout = undefined;
  if (!whistleAudio) return;
  whistleAudio.pause();
  whistleAudio.onended = null;
  whistleAudio.currentTime = 0;
}

function setRoutinePhase(session, phase, durationMs = null) {
  if (routineActivitySession !== session) return;
  stopRoutineTimer();
  session.phase = phase;
  session.phaseRemainingMs = durationMs;
  session.phaseElapsedMs = 0;
  session.phaseStartedAt = ['ready', 'completed'].includes(phase) ? null : Date.now();
  session.paused = false;
  scheduleRoutineTimer();
  renderRoutineActivity();
  renderMascot();
}

function startRoutineSet(session, { sound = true } = {}) {
  const exercise = getRoutineCurrentExercise(session);
  if (!exercise) return finishRoutineActivity(session);
  const durationMs = isTimedRoutineExercise(exercise)
    ? normalizeDurationSecondsToMs(Number(exercise.goal) * (exercise.unit === 'minutes' ? 60 : 1))
    : null;
  setRoutinePhase(session, 'activity', durationMs);
  if (sound) playWhistle(1);
}

function completeRoutineRest(session, phase) {
  if (routineActivitySession !== session) return;
  if (phase === 'rest-between-sets') {
    session.setIndex += 1;
  } else {
    session.exerciseIndex = session.pendingExerciseIndex ?? session.exerciseIndex + 1;
    session.setIndex = 0;
  }
  delete session.pendingExerciseIndex;
  startRoutineSet(session);
}

function startRoutineRest(session, phase, durationSeconds, nextExerciseIndex = null, { sound = true } = {}) {
  const durationMs = normalizeDurationSecondsToMs(durationSeconds);
  if (!durationMs) return completeRoutineRest(session, phase);
  if (phase === 'rest-between-exercises') session.pendingExerciseIndex = nextExerciseIndex;
  setRoutinePhase(session, phase, durationMs);
  if (sound) playWhistle(2);
}

function finishRoutineActivity(session = routineActivitySession) {
  if (!session || routineActivitySession !== session) return;
  stopRoutineTimer();
  session.rpeSummary = calculateRoutineRpe(session.rpeEntries || []);
  session.finalRpe = session.rpeSummary.value;
  rpePreviewValue = session.finalRpe ?? 5;
  rpePreviewConfirmed = session.finalRpe != null;
  session.phase = 'completed';
  session.phaseRemainingMs = 0;
  session.phaseElapsedMs = 0;
  session.phaseStartedAt = null;
  session.paused = false;
  playWhistle(3);
  renderRoutineActivity();
  renderMascot();
  showToast('Rutina completada. Guardá tus resultados para conservar el entrenamiento.');
}

function completeRoutineSet() {
  const session = routineActivitySession;
  if (!session || session.phase !== 'activity' || session.paused) return;
  const exercise = getRoutineCurrentExercise(session);
  if (!exercise) return finishRoutineActivity(session);
  const elapsedSeconds = calculateNonnegativeElapsedSeconds(getRoutinePhaseElapsedMs());
  const resultValue = isTimedRoutineExercise(exercise)
    ? calculateTimedExerciseResult(exercise.goal, exercise.unit, elapsedSeconds)
    : null;
  stopRoutineTimer();
  session.pendingResult = { exerciseId: exercise.id, setIndex: session.setIndex, value: resultValue };
  session.phase = 'effort';
  session.phaseRemainingMs = null;
  session.phaseElapsedMs = 0;
  session.phaseStartedAt = null;
  session.paused = false;
  playWhistle(2);
  renderRoutineActivity();
  renderMascot();
}

function completeRoutineRpe(rpeValue = null) {
  const session = routineActivitySession;
  if (!session || session.phase !== 'effort' || !session.pendingResult) return;
  const exercise = getRoutineCurrentExercise(session);
  if (!exercise || exercise.id !== session.pendingResult.exerciseId) return;
  const setNumber = session.pendingResult.setIndex + 1;
  const resultInput = document.querySelector(`[data-exercise-id="${CSS.escape(exercise.id)}"][data-set="${setNumber}"]`);
  const rpeInput = document.querySelector(`[data-rpe-exercise="${CSS.escape(exercise.id)}"][data-rpe-set="${setNumber}"]`);
  const resultControl = document.querySelector('[data-result-input]');
  if (!isTimedRoutineExercise(exercise) && !resultControl?.value.trim()) {
    showToast('Ingresá el resultado logrado antes de continuar.');
    resultControl?.focus();
    return;
  }
  const resultValue = isTimedRoutineExercise(exercise)
    ? session.pendingResult.value
    : Number(resultControl.value);
  if (!Number.isFinite(resultValue) || resultValue < 0 || (exercise.unit === 'reps' && !Number.isInteger(resultValue))) {
    showToast(exercise.unit === 'reps'
      ? 'Ingresá una cantidad entera de repeticiones logradas.'
      : 'Ingresá un resultado válido igual o mayor a cero.');
    document.querySelector('[data-result-input]')?.focus();
    return;
  }
  if (!resultInput || !rpeInput) {
    showToast('No se encontró el registro de esta serie. Volvé a la rutina y revisá sus ejercicios.');
    return;
  }
  resultInput.value = String(resultValue);
  rpeInput.value = rpeValue == null ? '' : String(rpeValue);
  session.rpeEntries ||= [];
  session.rpeEntries.push({
    category: exercise.category === 'warmup' ? 'warmup' : 'effective',
    rpe: rpeValue == null ? null : Number(rpeValue),
  });
  session.completedSets += 1;
  delete session.pendingResult;
  const lastSet = session.setIndex >= Number(exercise.sets) - 1;
  if (!lastSet && session.executionMode === 'per_exercise') {
    session.setIndex += 1;
    startRoutineSet(session);
    return;
  }
  if (!lastSet) {
    startRoutineRest(session, 'rest-between-sets', exercise.restBetweenSets, null, { sound: false });
    return;
  }
  const nextExerciseIndex = session.exerciseIndex + 1;
  if (nextExerciseIndex >= session.exerciseIds.length) {
    finishRoutineActivity(session);
    return;
  }
  startRoutineRest(session, 'rest-between-exercises', exercise.restBetweenExercises, nextExerciseIndex, { sound: false });
}

function handleRoutinePhaseEnd(session, phase) {
  if (routineActivitySession !== session || session.paused) return;
  if (phase === 'preparation') {
    startRoutineSet(session);
  } else if (phase === 'activity') {
    completeRoutineSet();
  } else {
    completeRoutineRest(session, phase);
  }
}

function updateRoutineActivityTimer() {
  const session = routineActivitySession;
  if (!session || session.paused || ['ready', 'completed', 'effort'].includes(session.phase)) return;
  const clockText = getRoutineClockText();
  const timer = document.querySelector('#routineActivityTimer');
  if (timer.textContent !== clockText) {
    timer.textContent = clockText;
    if (activePage === 'inicio') renderFoxStatusCard(getFoxActivityContext(), { renderScene: false });
  }
  const remainingMs = getRoutinePhaseRemainingMs();
  if (remainingMs != null && remainingMs <= 0) handleRoutinePhaseEnd(session, session.phase);
}

function startRoutinePreparation() {
  const session = routineActivitySession;
  if (!session || session.phase !== 'ready') return;
  setRoutinePhase(session, 'preparation', ROUTINE_PREPARATION_MS);
  showToast('Preparación: la primera serie empieza en 10 segundos.');
}

function renderRoutineActivity() {
  const session = routineActivitySession;
  const panel = document.querySelector('#routineActivityPanel');
  const startButton = document.querySelector('#startRoutineActivity');
  const addButton = document.querySelector('#showExerciseForm');
  const exerciseForm = document.querySelector('#exerciseForm');
  const exerciseList = document.querySelector('#routineList');
  const exercisesDisclosure = document.querySelector('#routineExercisesDisclosure');
  const sessionRoutine = session && state.routines.find((routine) => routine.id === session.routineId);
  const exercise = getRoutineCurrentExercise(session);
  const hasRoutine = Boolean(getActiveRoutine());

  if (session && session.phase !== 'completed' && (!sessionRoutine || !exercise)) {
    stopRoutineTimer();
    routineActivitySession = null;
    completedRoutineSummary = null;
    return renderRoutineActivity();
  }

  panel.hidden = !session;
  startButton.hidden = Boolean(session);
  startButton.disabled = Boolean(session) || state.exercises.length === 0;
  document.querySelector('#routineSelector').disabled = Boolean(session) || !hasRoutine;
  document.querySelector('#routineExecutionMode').disabled = Boolean(session) || !hasRoutine;
  document.querySelector('#routineName').disabled = Boolean(session) || !hasRoutine;
  document.querySelector('#routineNameForm button').disabled = Boolean(session) || !hasRoutine;
  document.querySelector('#createRoutine').disabled = Boolean(session);
  document.querySelector('#deleteRoutine').disabled = Boolean(session) || state.routines.filter((routine) => !routine.deletedAt).length <= 1;
  addButton.disabled = Boolean(session) || !exercisesDisclosure.open || !hasRoutine;
  if (session && !exerciseForm.hidden) exerciseForm.hidden = true;
  exerciseList.querySelectorAll('[data-remove]').forEach((button) => {
    button.disabled = Boolean(session);
  });
  exerciseList.querySelectorAll('.exercise-edit').forEach((details) => {
    if (session && details.open) details.open = false;
    details.querySelector('summary')?.setAttribute('aria-disabled', String(Boolean(session)));
  });
  exerciseList.querySelectorAll('[data-card]').forEach((card) => {
    card.classList.toggle('is-active-exercise', Boolean(session && card.dataset.card === exercise?.id));
  });

  if (!session || !exercise) return;
  const phaseLabels = {
    ready: 'RUTINA LISTA',
    preparation: 'PREPARACIÓN',
    activity: 'SERIE EN CURSO',
    'rest-between-sets': 'DESCANSO ENTRE SERIES',
    'rest-between-exercises': 'DESCANSO ENTRE EJERCICIOS',
    effort: 'ESFUERZO PERCIBIDO',
    completed: 'RUTINA COMPLETADA',
  };
  const isRest = session.phase.startsWith('rest-');
  const isRunning = !session.paused && !['ready', 'effort', 'completed'].includes(session.phase);
  const clockLabel = session.phase === 'ready'
    ? 'Preparación'
    : session.phase === 'preparation'
      ? 'Comienza en'
      : session.phase === 'activity'
        ? isTimedRoutineExercise(exercise) ? 'Tiempo restante' : 'Tiempo de serie'
        : isRest ? 'Descanso restante' : session.phase === 'effort' ? 'RPE' : 'Estado';
  const nextExercise = session.exerciseIndex + 1 < session.exerciseIds.length
    ? sessionRoutine.exercises.find((item) => item.id === session.exerciseIds[session.exerciseIndex + 1])
    : null;

  panel.classList.remove('is-ready', 'is-preparation', 'is-activity', 'is-rest', 'is-effort', 'is-completed');
  panel.classList.add(session.phase === 'preparation' ? 'is-preparation'
    : session.phase === 'activity' ? 'is-activity'
      : isRest ? 'is-rest' : session.phase === 'effort' ? 'is-effort' : session.phase === 'completed' ? 'is-completed' : 'is-ready');
  document.querySelector('#routineActivityEyebrow').textContent = session.paused ? 'SECUENCIA EN PAUSA' : phaseLabels[session.phase];
  document.querySelector('#routineActivityExercise').textContent = session.phase === 'completed'
    ? `${sessionRoutine.name} completada`
    : exercise.name;
  document.querySelector('#routineActivityProgress').textContent = session.phase === 'completed'
    ? `${session.completedSets} series completadas · ${session.exerciseIds.length} ejercicios`
    : `Ejercicio ${session.exerciseIndex + 1} de ${session.exerciseIds.length} · Serie ${session.setIndex + 1} de ${exercise.sets} · ${formatValue(exercise.goal, exercise.unit)} por serie`;
  document.querySelector('#routineActivityClockLabel').textContent = clockLabel;
  document.querySelector('#routineActivityStatus').textContent = session.paused
    ? 'Secuencia pausada. Reanudá cuando quieras continuar.'
    : session.phase === 'ready'
      ? 'Tocá Iniciar para empezar con 10 segundos de preparación.'
      : session.phase === 'preparation'
        ? 'Al llegar a cero, sonará el silbato y empezará la primera serie.'
        : session.phase === 'activity'
          ? isTimedRoutineExercise(exercise)
            ? 'La serie termina automáticamente al llegar a cero; también podés completarla antes.'
            : 'Al terminar la serie, tocá Completar serie para iniciar el descanso correspondiente.'
          : session.phase === 'effort'
            ? 'Registrá el resultado logrado y elegí una tarjeta para guardar el esfuerzo percibido.'
          : isRest
            ? `El próximo bloque empieza automáticamente.${session.phase === 'rest-between-exercises' && nextExercise ? ` Sigue: ${nextExercise.name}.` : ''}`
            : session.finalRpe == null
              ? 'Rutina finalizada. Elegí el esfuerzo total en el resumen y guardá los resultados para conservar el entrenamiento.'
              : `Rutina finalizada · RPE total ${session.finalRpe}/10. Guardá los resultados para conservar el entrenamiento.`;
  document.querySelector('#routineActivityPanel').dataset.phase = session.phase;
  document.querySelector('#routineActivityStart').hidden = session.phase !== 'ready';
  document.querySelector('#routineActivityPause').hidden = !isRunning || session.paused;
  document.querySelector('#routineActivityResume').hidden = !session.paused;
  document.querySelector('#routineActivityCompleteSet').hidden = session.phase !== 'activity' || session.paused;
  document.querySelector('#routineActivitySkip').hidden = session.phase !== 'activity' || session.paused;
  document.querySelector('#routineActivitySkipRest').hidden = !isRest || session.paused;
  document.querySelector('#routineActivityExtendRest').hidden = !isRest || session.paused;
  document.querySelector('#routineActivityCancel').hidden = session.phase === 'completed';
  document.querySelector('#routineActivityClose').hidden = session.phase !== 'completed';
  document.querySelector('#routineActivityTimer').textContent = getRoutineClockText();
}

function startRoutineActivity() {
  if (routineActivitySession) return;
  if (distanceTracker || distanceCompletion) {
    showToast('Terminá o pausá y descartá la salida GPS antes de preparar una rutina.');
    return;
  }
  if (!state.exercises.length) {
    showToast('Agregá al menos un ejercicio antes de iniciar la actividad.');
    return;
  }
  if (activeWorkoutSession) {
    showToast('Guardá o descartá los resultados sin guardar antes de preparar otra rutina.');
    return;
  }
  const routine = getActiveRoutine();
  if (!routine) return;
  routineActivitySession = {
    routineId: routine.id,
    routineName: routine.name,
    executionMode: routine.executionMode === 'per_exercise' ? 'per_exercise' : 'per_set',
    exerciseIds: routine.exercises.map((exercise) => exercise.id),
    exerciseIndex: 0,
    setIndex: 0,
    completedSets: 0,
    rpeEntries: [],
    rpeSummary: null,
    finalRpe: null,
    phase: 'ready',
    phaseRemainingMs: null,
    phaseElapsedMs: 0,
    phaseStartedAt: null,
    paused: false,
  };
  completedRoutineSummary = null;
  activeWorkoutSession = { startedAt: new Date().toISOString(), routineId: routine.id };
  renderRoutineActivity();
  navigate('inicio');
  showToast(`${routine.name} está lista. Tocá Iniciar cuando quieras.`);
}

function pauseRoutineActivity() {
  const session = routineActivitySession;
  if (!session || session.paused || ['ready', 'completed'].includes(session.phase)) return;
  const remainingMs = getRoutinePhaseRemainingMs();
  if (remainingMs != null) {
    session.phaseRemainingMs = remainingMs;
    session.phaseElapsedMs = 0;
  } else {
    session.phaseElapsedMs = getRoutinePhaseElapsedMs();
  }
  session.phaseStartedAt = null;
  session.paused = true;
  stopRoutineTimer();
  renderRoutineActivity();
  renderMascot();
}

function resumeRoutineActivity() {
  const session = routineActivitySession;
  if (!session || !session.paused) return;
  session.phaseStartedAt = Date.now();
  session.paused = false;
  scheduleRoutineTimer();
  renderRoutineActivity();
  renderMascot();
}

function skipRoutineExercise() {
  const session = routineActivitySession;
  if (!session || session.phase !== 'activity' || session.paused) return;
  const nextExerciseIndex = session.exerciseIndex + 1;
  if (nextExerciseIndex >= session.exerciseIds.length) {
    session.completedSets += Math.max(1, Number(getRoutineCurrentExercise(session)?.sets || 1) - session.setIndex);
    finishRoutineActivity(session);
    return;
  }
  const currentExercise = getRoutineCurrentExercise(session);
  session.completedSets += Math.max(1, Number(currentExercise?.sets || 1) - session.setIndex);
  startRoutineRest(session, 'rest-between-exercises', currentExercise?.restBetweenExercises, nextExerciseIndex);
}

function skipRoutineRest() {
  const session = routineActivitySession;
  if (!session || !session.phase.startsWith('rest-') || session.paused) return;
  completeRoutineRest(session, session.phase);
}

function extendRoutineRest() {
  const session = routineActivitySession;
  if (!session || !session.phase.startsWith('rest-') || session.paused) return;
  session.phaseRemainingMs += ROUTINE_REST_EXTENSION_MS;
  updateRoutineActivityTimer();
  renderRoutineActivity();
  renderMascot();
}

function closeCompletedRoutine() {
  if (!routineActivitySession || routineActivitySession.phase !== 'completed') return;
  completedRoutineSummary = {
    routineName: routineActivitySession.routineName,
    finalRpe: routineActivitySession.finalRpe,
    rpeSummary: routineActivitySession.rpeSummary,
  };
  stopRoutineTimer();
  routineActivitySession = null;
  renderRoutineActivity();
  renderMascot();
}

async function cancelRoutineActivity() {
  if (!routineActivitySession || !(await confirmInApp({
    title: 'Cancelar rutina',
    message: 'Se va a detener la secuencia y borrar los resultados que todavía no guardaste.',
    confirmLabel: 'Cancelar rutina',
    danger: true,
  }))) return;
  stopRoutineTimer();
  stopWhistle();
  routineActivitySession = null;
  completedRoutineSummary = null;
  document.querySelectorAll('[data-exercise-id], [data-rpe-exercise], [data-note]').forEach((input) => {
    input.value = '';
  });
  activeWorkoutSession = null;
  renderRoutineActivity();
  renderMascot();
  showToast('Rutina cancelada.');
}

function renderHistory() {
  renderStats(document.querySelector('#historyStats'));
  const selector = document.querySelector('#historyExercise');
  const previous = selector.value;
  const catalog = getExerciseCatalog();
  selector.innerHTML = catalog.length
    ? catalog.map((exercise) => `<option value="${escapeHtml(exercise.id)}">${escapeHtml(exercise.name)}</option>`).join('')
    : '<option value="">Sin ejercicios</option>';
  if (catalog.some((exercise) => exercise.id === previous)) selector.value = previous;
  renderExerciseChart();

  const workouts = [...state.workouts].sort((a, b) => `${b.date}${b.createdAt || ''}`.localeCompare(`${a.date}${a.createdAt || ''}`)).slice(0, 8);
  const recordMap = new Map();
  for (const entry of getAllEntries()) {
    const previous = recordMap.get(entry.exerciseId);
    if (!previous || Number(entry.value) > Number(previous.value)) recordMap.set(entry.exerciseId, entry);
  }
  const records = [...recordMap.values()].sort((a, b) => a.exerciseName.localeCompare(b.exerciseName, 'es'));
  document.querySelector('#personalRecords').innerHTML = records.length
    ? records.map((entry) => `<div class="history-row"><div><h3>${escapeHtml(entry.exerciseName)}</h3><p>Mejor resultado por serie</p></div><span class="history-value">${escapeHtml(formatValue(entry.value, entry.unit))}</span></div>`).join('')
    : '<p class="empty-note">Tus mejores resultados van a aparecer acá a medida que registres entrenamientos.</p>';
  const history = document.querySelector('#workoutHistory');
  history.innerHTML = workouts.length ? workouts.map((workout) => `
    <div class="history-row"><div><h3>${(workout.entries || []).length} series registradas</h3><p>${formatDate(workout.date, { weekday: 'short', day: 'numeric', month: 'short' })}</p></div><span class="history-value">✓</span></div>
  `).join('') : '<p class="empty-note">Todavía no hay entrenamientos guardados.</p>';
  renderDistanceHistory();

  const measurements = [...state.measurements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  document.querySelector('#weightHistory').innerHTML = measurements.length
    ? `<div class="weight-list">${measurements.map((item) => `<span class="weight-chip">${escapeHtml(formatValue(item.value, 'kg'))} · ${formatDate(item.date)}</span>`).join('')}</div>`
    : '<p class="empty-note">Aún no registraste mediciones.</p>';
}

function renderExerciseChart() {
  const selector = document.querySelector('#historyExercise');
  const chart = document.querySelector('#exerciseChart');
  const title = document.querySelector('#chartTitle');
  const caption = document.querySelector('#chartCaption');
  const exercise = getExerciseCatalog().find((item) => item.id === selector.value);
  if (!exercise) {
    title.textContent = 'Elegí un ejercicio';
    chart.innerHTML = '<div class="chart-empty">Agregá un ejercicio y registrá algunas series para ver tu evolución.</div>';
    caption.textContent = '';
    document.querySelector('#exerciseLog').innerHTML = '';
    return;
  }
  title.textContent = exercise.name;
  const entries = getAllEntries().filter((entry) => entry.exerciseId === exercise.id)
    .sort((a, b) => `${a.date}${a.createdAt || ''}`.localeCompare(`${b.date}${b.createdAt || ''}`))
    .slice(-12);
  if (!entries.length) {
    chart.innerHTML = '<div class="chart-empty">Cuando registres este ejercicio, tus resultados van a aparecer acá.</div>';
    caption.textContent = `Resultado por serie en ${UNIT_NAMES[exercise.unit].toLowerCase()}.`;
    document.querySelector('#exerciseLog').innerHTML = '';
    return;
  }
  const values = entries.map((entry) => Number(entry.value));
  const width = 720;
  const height = 190;
  const padX = 25;
  const padY = 22;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);
  const points = values.map((value, index) => {
    const x = padX + (values.length === 1 ? (width - 2 * padX) / 2 : index * (width - 2 * padX) / (values.length - 1));
    const y = height - padY - ((value - min) / range) * (height - 2 * padY);
    return { x, y, value };
  });
  const path = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  const guides = [0, 1, 2].map((n) => {
    const y = padY + n * (height - 2 * padY) / 2;
    return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="#edf0eb" stroke-width="1"/>`;
  }).join('');
  chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Evolución de ${escapeHtml(exercise.name)}: ${values.map((value) => formatValue(value, exercise.unit)).join(', ')}">
    ${guides}<path d="${path}" fill="none" stroke="#34715d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${points.map((point, index) => `<circle cx="${point.x}" cy="${point.y}" r="5" fill="#fff" stroke="#34715d" stroke-width="3"><title>${formatValue(point.value, exercise.unit)} · ${formatDate(entries[index].date)}</title></circle>`).join('')}
    <text x="${padX}" y="${height - 2}" fill="#89948e" font-size="10">${formatDate(entries[0].date)}</text>
    <text x="${width - padX}" y="${height - 2}" text-anchor="end" fill="#89948e" font-size="10">${formatDate(entries[entries.length - 1].date)}</text>
  </svg>`;
  caption.textContent = `${entries.length} resultados recientes · ${UNIT_NAMES[exercise.unit]} por serie. El gráfico no representa cargas ni aplica una progresión automática.`;
  document.querySelector('#exerciseLog').innerHTML = [...entries].reverse().slice(0, 8).map((entry) => `
    <div class="exercise-log-entry">
      <strong>${formatValue(entry.value, entry.unit)} · serie ${entry.set}</strong>
      <span>${formatDate(entry.date, { weekday: 'short', day: 'numeric', month: 'short' })}${entry.rpe ? ` · RPE ${entry.rpe}/10` : ''}</span>
      ${entry.note ? `<p>${escapeHtml(entry.note)}</p>` : ''}
    </div>`).join('');
}

function renderProfile() {
  const form = document.querySelector('#profileForm');
  form.elements.name.value = state.profile.name || '';
  form.elements.foxName.value = state.profile.foxName || '';
  form.elements.age.value = state.profile.age || '';
  form.elements.height.value = state.profile.height || '';
  form.elements.activityLevel.value = state.profile.activityLevel || '';
  form.elements.goal.value = state.profile.goal || '';
  form.elements.daysPerWeek.value = state.profile.daysPerWeek || '';
  form.elements.sleepReferenceHours.value = state.profile.sleepReferenceHours || '';
  form.elements.foxEnvironment.value = FOX_ENVIRONMENTS[state.profile.foxEnvironment]
    ? state.profile.foxEnvironment
    : 'park';
  updateCloudUI();
}

function getProfileOnboardingDraft() {
  return {
    name: state.profile.name || '',
    foxName: state.profile.foxName || '',
    age: state.profile.age || '',
    height: state.profile.height || '',
    initialWeight: '',
    activityLevel: state.profile.activityLevel || '',
    goal: state.profile.goal || '',
    daysPerWeek: state.profile.daysPerWeek || '',
    sleepReferenceHours: state.profile.sleepReferenceHours || '',
  };
}

function readProfileOnboardingDraft() {
  const form = document.querySelector('#profileOnboardingForm');
  const readNumber = (name) => {
    const value = form.elements[name].value.trim();
    return value === '' ? '' : Number(value);
  };
  profileOnboardingDraft = {
    name: form.elements.name.value.trim().slice(0, 60),
    foxName: form.elements.foxName.value.trim().slice(0, 40),
    age: readNumber('age'),
    height: readNumber('height'),
    initialWeight: readNumber('initialWeight'),
    activityLevel: form.elements.activityLevel.value,
    goal: form.elements.goal.value,
    daysPerWeek: form.elements.useDaysPerWeek.checked ? readNumber('daysPerWeek') : '',
    sleepReferenceHours: form.elements.useSleepReferenceHours.checked ? readNumber('sleepReferenceHours') : '',
  };
  return profileOnboardingDraft;
}

function renderProfileOnboardingStep() {
  const stepCount = 4;
  document.querySelectorAll('#profileOnboardingForm [data-onboarding-step]').forEach((section) => {
    section.hidden = Number(section.dataset.onboardingStep) !== profileOnboardingStep;
  });
  document.querySelector('#profileOnboardingCounter').textContent = `Paso ${profileOnboardingStep} de ${stepCount}`;
  const progress = document.querySelector('.profile-onboarding-progress');
  progress.setAttribute('aria-valuenow', String(profileOnboardingStep));
  document.querySelector('#profileOnboardingProgress').style.width = `${profileOnboardingStep / stepCount * 100}%`;
  document.querySelector('#profileOnboardingBack').hidden = profileOnboardingStep === 1;
  document.querySelector('#profileOnboardingNext').textContent = profileOnboardingStep === stepCount
    ? 'Guardar y empezar →'
    : 'Continuar →';

  const draft = profileOnboardingDraft || getProfileOnboardingDraft();
  const name = String(draft.name || '').trim();
  const foxName = String(draft.foxName || '').trim();
  const form = document.querySelector('#profileOnboardingForm');
  const sleepInput = form.elements.sleepReferenceHours;
  const daysInput = form.elements.daysPerWeek;
  form.elements.useSleepReferenceHours.checked = draft.sleepReferenceHours !== '';
  form.elements.useDaysPerWeek.checked = draft.daysPerWeek !== '';
  sleepInput.value = String(draft.sleepReferenceHours || 7);
  daysInput.value = String(draft.daysPerWeek || 3);
  sleepInput.disabled = !form.elements.useSleepReferenceHours.checked;
  daysInput.disabled = !form.elements.useDaysPerWeek.checked;
  document.querySelector('#profileOnboardingSleepValue').textContent = form.elements.useSleepReferenceHours.checked
    ? `${sleepInput.value} h / noche`
    : 'Sin definir';
  document.querySelector('#profileOnboardingDaysValue').textContent = form.elements.useDaysPerWeek.checked
    ? `${daysInput.value} ${daysInput.value === '1' ? 'día' : 'días'} / sem`
    : 'Sin definir';
  const speechTitle = document.querySelector('#profileOnboardingFoxTitle');
  const speechText = document.querySelector('#profileOnboardingFoxText');
  speechTitle.textContent = foxName ? `¡Hola! Soy ${foxName}` : '¡Hola! Soy tu zorrito';
  speechText.textContent = [
    `Antes de arrancar${name ? `, ${name}` : ''}, contame un poco sobre vos. Los datos personales son opcionales.`,
    'Elegí la opción que mejor te represente hoy. Podés cambiarla cuando quieras.',
    'Marcá solo las referencias que te sirvan; no cambian automáticamente tu rutina.',
    `¡Todo listo${name ? `, ${name}` : ''}! Revisá lo que quieras guardar.`,
  ][profileOnboardingStep - 1];
  document.querySelector('#profileOnboardingSummary').innerHTML = [
    ['Tu nombre', name],
    ['Tu zorrito', foxName],
    ['Edad', draft.age !== '' && Number.isFinite(Number(draft.age)) ? `${draft.age} años` : ''],
    ['Altura', draft.height !== '' && Number.isFinite(Number(draft.height)) ? `${draft.height} cm` : ''],
    ['Peso inicial', draft.initialWeight !== '' && Number.isFinite(Number(draft.initialWeight)) ? `${draft.initialWeight} kg · medición de hoy` : ''],
    ['Actividad', PROFILE_ACTIVITY_LEVELS[draft.activityLevel] || ''],
    ['Prioridad', PROFILE_GOALS[draft.goal] || ''],
    ['Días por semana', draft.daysPerWeek !== '' && Number.isFinite(Number(draft.daysPerWeek)) ? `${draft.daysPerWeek} días` : ''],
    ['Sueño habitual', draft.sleepReferenceHours !== '' && Number.isFinite(Number(draft.sleepReferenceHours)) ? `${draft.sleepReferenceHours} h` : ''],
  ].filter(([, value]) => value).map(([label, value]) => `
    <div class="profile-onboarding-summary-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>
  `).join('') || '<p class="small muted">No agregaste datos personales. Podés completar el perfil más adelante.</p>';
}

function renderProfileOnboarding() {
  const onboarding = document.querySelector('#profileOnboarding');
  const appShell = document.querySelector('#appShell');
  const isComplete = Boolean(state.profile.onboardingCompletedAt);
  if (isComplete) {
    const wasOpen = !onboarding.hidden;
    onboarding.hidden = true;
    appShell.inert = false;
    appShell.removeAttribute('aria-hidden');
    document.body.classList.remove('profile-onboarding-open');
    profileOnboardingDraft = null;
    if (wasOpen) requestAnimationFrame(() => document.querySelector('#welcomeTitle')?.focus());
    return;
  }

  const wasHidden = onboarding.hidden;
  if (wasHidden) {
    profileOnboardingStep = 1;
    profileOnboardingDraft = null;
  }
  if (!profileOnboardingDraft) {
    profileOnboardingDraft = getProfileOnboardingDraft();
    const form = document.querySelector('#profileOnboardingForm');
    for (const [name, value] of Object.entries(profileOnboardingDraft)) {
      if (form.elements[name]) form.elements[name].value = value;
    }
    form.elements.useSleepReferenceHours.checked = profileOnboardingDraft.sleepReferenceHours !== '';
    form.elements.useDaysPerWeek.checked = profileOnboardingDraft.daysPerWeek !== '';
    form.elements.sleepReferenceHours.value = String(profileOnboardingDraft.sleepReferenceHours || 7);
    form.elements.daysPerWeek.value = String(profileOnboardingDraft.daysPerWeek || 3);
  }
  onboarding.hidden = false;
  appShell.inert = true;
  appShell.setAttribute('aria-hidden', 'true');
  document.body.classList.add('profile-onboarding-open');
  document.querySelector('#profileOnboardingFox').innerHTML = renderFoxOnly({
    activity: 'welcome',
    weather: 'temperate',
    time: foxTimeOfDay(),
    location: 'park',
    palette: 'editorial',
  });
  document.querySelector('#profileOnboardingError').hidden = true;
  renderProfileOnboardingStep();
  if (wasHidden) requestAnimationFrame(() => document.querySelector('#profileOnboardingForm [data-onboarding-step="1"] input[name="name"]')?.focus());
}

function focusProfileOnboardingStep() {
  const section = document.querySelector(`#profileOnboardingForm [data-onboarding-step="${profileOnboardingStep}"]`);
  const target = section.querySelector('input, select') || document.querySelector('#profileOnboardingNext');
  requestAnimationFrame(() => target.focus());
}

function validateProfileOnboardingStep(step) {
  const section = document.querySelector(`#profileOnboardingForm [data-onboarding-step="${step}"]`);
  const invalidField = [...section.querySelectorAll('input, select')].find((field) => field.value && !field.checkValidity());
  if (!invalidField) return true;
  profileOnboardingStep = step;
  renderProfileOnboardingStep();
  document.querySelector('#profileOnboardingError').textContent = 'Ese dato está fuera del rango permitido. Corregilo o dejalo en blanco.';
  document.querySelector('#profileOnboardingError').hidden = false;
  invalidField.focus();
  return false;
}

function saveProfileOnboarding({ skip = false } = {}) {
  readProfileOnboardingDraft();
  if (!skip) {
    for (let step = 1; step <= 3; step++) {
      if (!validateProfileOnboardingStep(step)) return;
    }
  }
  const draft = profileOnboardingDraft;
  const updatedAt = new Date().toISOString();
  const previousProfile = state.profile;
  const previousMeasurementCount = state.measurements.length;
  state.profile = {
    ...state.profile,
    name: String(draft.name || '').trim().slice(0, 60),
    foxName: String(draft.foxName || '').trim().slice(0, 40),
    age: normalizeOptionalProfileNumber(draft.age, 13, 100, true),
    height: normalizeOptionalProfileNumber(draft.height, 80, 250),
    activityLevel: PROFILE_ACTIVITY_LEVELS[draft.activityLevel] ? draft.activityLevel : '',
    goal: PROFILE_GOALS[draft.goal] ? draft.goal : '',
    daysPerWeek: normalizeOptionalProfileNumber(draft.daysPerWeek, 1, 7, true),
    sleepReferenceHours: normalizeOptionalProfileNumber(draft.sleepReferenceHours, 1, 24),
    onboardingCompletedAt: updatedAt,
    updatedAt,
  };
  const initialWeight = normalizeOptionalProfileNumber(draft.initialWeight, 1, 500);
  if (initialWeight !== '') {
    state.measurements.push({
      id: makeId('measurement'),
      date: dateKey(),
      value: initialWeight,
      updatedAt,
    });
  }
  if (!persist()) {
    state.profile = previousProfile;
    state.measurements.length = previousMeasurementCount;
    showToast('No se pudo guardar el perfil inicial. Tus datos no se modificaron.');
    return;
  }
  renderAll();
  showToast('Perfil inicial guardado. ¡Vamos a tu ritmo!');
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 }).format(value);
}

function formatIngredientQuantity(value, unit) {
  const formatted = Number(value).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  return `${formatted} ${INGREDIENT_UNITS[unit] || unit}`;
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function renderIngredientCatalog() {
  const ingredients = state.ingredients.filter((ingredient) => ingredient.active !== false);
  document.querySelector('#ingredientList').innerHTML = ingredients.length
    ? ingredients.map((ingredient) => `<article class="catalog-item">
        <div><strong>${escapeHtml(ingredient.name)}</strong><small>Envase: ${formatIngredientQuantity(ingredient.packageSize, ingredient.unit)} · ${formatCurrency(Number(ingredient.packagePrice))}${ingredient.nutrition ? ` · Rótulo por ${formatIngredientQuantity(ingredient.nutrition.basisAmount, ingredient.nutrition.basisUnit)}` : ''}</small></div>
        <div class="catalog-item-actions"><button class="button button-secondary" type="button" data-edit-ingredient="${escapeHtml(ingredient.id)}">Editar</button></div>
      </article>`).join('')
    : '<p class="catalog-empty">Todavía no cargaste ingredientes. Agregá el tamaño y el precio de los envases para calcular las compras.</p>';
  refreshRecipeIngredientRows();
}

function renderPortionCalculator() {
  const select = document.querySelector('#portionProduct');
  const amountField = document.querySelector('#portionAmount');
  const calculateButton = document.querySelector('#calculatePortion');
  const products = state.ingredients.filter((ingredient) => ingredient.active !== false
    && ingredient.nutrition
    && NUTRIENT_FIELDS.some(({ key }) => ingredient.nutrition[key] !== null && ingredient.nutrition[key] !== undefined && ingredient.nutrition[key] !== ''));
  const currentId = select.value;
  const currentAmount = amountField.value;
  select.innerHTML = `<option value="">Elegí un producto</option>${products.map((product) => `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)}</option>`).join('')}`;
  select.value = products.some((product) => product.id === currentId) ? currentId : '';
  const selectedProduct = products.find((product) => product.id === select.value);
  amountField.disabled = !selectedProduct;
  calculateButton.disabled = !selectedProduct;
  if (!selectedProduct) {
    amountField.value = '';
    document.querySelector('#portionUnit').textContent = '';
    document.querySelector('#portionContext').textContent = 'Primero cargá los datos de un producto desde “Ingredientes y envases”.';
    document.querySelector('#portionResult').innerHTML = '';
    return;
  }
  document.querySelector('#portionResult').innerHTML = '';
  const nutrition = selectedProduct.nutrition;
  const unit = nutrition.basisUnit;
  if (currentId !== selectedProduct.id || !currentAmount) {
    amountField.value = nutrition.servingAmount || nutrition.basisAmount;
    document.querySelector('#portionResult').innerHTML = '';
  } else amountField.value = currentAmount;
  document.querySelector('#portionUnit').textContent = unit;
  const basis = formatIngredientQuantity(nutrition.basisAmount, unit);
  const serving = Number(nutrition.servingAmount) > 0
    ? ` La porción del envase es ${formatIngredientQuantity(nutrition.servingAmount, unit)}.`
    : '';
  const note = nutrition.note ? ` Presentación: ${nutrition.note}.` : '';
  document.querySelector('#portionContext').textContent = `Los datos cargados son por ${basis}.${serving}${note}`;
}

function calculatePortion(event) {
  event.preventDefault();
  const product = state.ingredients.find((ingredient) => ingredient.id === document.querySelector('#portionProduct').value);
  const amount = Number(document.querySelector('#portionAmount').value);
  if (!product?.nutrition || !Number.isFinite(amount) || amount <= 0) {
    showToast('Elegí un producto e ingresá una cantidad válida.');
    return;
  }
  const nutrition = product.nutrition;
  const basisAmount = Number(nutrition.basisAmount);
  if (!Number.isFinite(basisAmount) || basisAmount <= 0) {
    showToast('Revisá la cantidad base del rótulo.');
    return;
  }
  const values = NUTRIENT_FIELDS
    .filter(({ key }) => nutrition[key] !== null && nutrition[key] !== undefined && nutrition[key] !== '')
    .map(({ key, label, unit }) => {
      const value = scaleNutrientValue(nutrition[key], amount, basisAmount);
      return `<div class="nutrition-value"><span>${label}</span><strong>${value.toLocaleString('es-AR', { maximumFractionDigits: 2 })} ${unit}</strong></div>`;
    }).join('');
  const servingSize = Number(nutrition.servingAmount);
  const servingCount = calculateServingCount(amount, servingSize);
  const servingText = Number.isFinite(servingSize) && servingSize > 0
    ? `Equivale a ${servingCount.toLocaleString('es-AR', { maximumFractionDigits: 2 })} ${servingCount === 1 ? 'porción indicada' : 'porciones indicadas'} en el envase.`
    : `Base informada: ${formatIngredientQuantity(basisAmount, nutrition.basisUnit)}.`;
  document.querySelector('#portionResult').innerHTML = `<article class="portion-result-card">
    <strong>${formatIngredientQuantity(amount, nutrition.basisUnit)} de ${escapeHtml(product.name)}</strong>
    <p>${servingText}${nutrition.note ? ` Presentación: ${escapeHtml(nutrition.note)}.` : ''}</p>
    <div class="nutrition-values">${values}</div>
  </article>`;
}

document.querySelector('#portionProduct').addEventListener('change', (event) => {
  const product = state.ingredients.find((ingredient) => ingredient.id === event.currentTarget.value);
  const amountField = document.querySelector('#portionAmount');
  amountField.value = product?.nutrition?.servingAmount || product?.nutrition?.basisAmount || '';
  document.querySelector('#portionResult').innerHTML = '';
  renderPortionCalculator();
});
document.querySelector('#portionCalculatorForm').addEventListener('submit', calculatePortion);

function renderRecipeCatalog() {
  const recipes = state.recipes.filter((recipe) => recipe.active !== false);
  const ingredientById = new Map(state.ingredients.map((ingredient) => [ingredient.id, ingredient]));
  document.querySelector('#recipeList').innerHTML = recipes.length
    ? recipes.map((recipe) => {
      const ingredients = (recipe.ingredients || []).map((item) => {
        const ingredient = ingredientById.get(item.ingredientId);
        return ingredient ? `${formatIngredientQuantity(item.quantity, ingredient.unit)} ${escapeHtml(ingredient.name)}` : 'Ingrediente no disponible';
      }).join(' · ');
      return `<article class="catalog-item">
        <div><strong>${escapeHtml(recipe.name)}</strong><small>Rinde ${escapeHtml(recipe.servings)} porciones${ingredients ? ` · ${ingredients}` : ''}</small></div>
        <div class="catalog-item-actions"><button class="button button-secondary" type="button" data-edit-recipe="${escapeHtml(recipe.id)}">Editar</button><button class="button button-secondary" type="button" data-archive-recipe="${escapeHtml(recipe.id)}">Archivar</button></div>
      </article>`;
    }).join('')
    : '<p class="catalog-empty">Todavía no hay preparaciones guardadas. Cargá ingredientes y armá tu primera receta.</p>';
}

function getMonthlyIngredientNeeds() {
  const month = monthKey(displayedMealMonth);
  const ingredientById = new Map(state.ingredients.map((ingredient) => [ingredient.id, ingredient]));
  const recipeById = new Map(state.recipes.map((recipe) => [recipe.id, recipe]));
  const needs = new Map();
  let plannedMeals = 0;
  let missingRecipes = 0;
  let missingIngredients = 0;

  for (const [date, plan] of Object.entries(state.mealPlans)) {
    if (!date.startsWith(month) || !plan || plan.deleted) continue;
    for (const slot of MEAL_SLOTS) {
      const selection = plan.selections?.[slot];
      if (!selection?.recipeId) continue;
      plannedMeals += 1;
      const recipe = recipeById.get(selection.recipeId);
      const servings = Number(selection.servings);
      if (!recipe || !Number.isFinite(servings) || servings <= 0 || Number(recipe.servings) <= 0) {
        missingRecipes += 1;
        continue;
      }
      for (const recipeIngredient of recipe.ingredients || []) {
        const ingredient = ingredientById.get(recipeIngredient.ingredientId);
        if (!ingredient) {
          missingIngredients += 1;
          continue;
        }
        const quantity = Number(recipeIngredient.quantity) * servings / Number(recipe.servings);
        if (!Number.isFinite(quantity) || quantity <= 0) continue;
        const current = needs.get(ingredient.id) || { ingredient, quantity: 0 };
        current.quantity += quantity;
        needs.set(ingredient.id, current);
      }
    }
  }

  const items = [...needs.values()].map(({ ingredient, quantity }) => {
    const packageSize = Number(ingredient.packageSize);
    const packagePrice = Number(ingredient.packagePrice);
    const validPackage = Number.isFinite(packageSize) && packageSize > 0 && Number.isFinite(packagePrice) && packagePrice >= 0;
    const packages = validPackage ? Math.ceil(quantity / packageSize - 1e-10) : 0;
    return {
      ingredient,
      quantity,
      packages,
      packageSize,
      cost: validPackage ? packages * packagePrice : 0,
      priced: validPackage,
    };
  }).sort((left, right) => left.ingredient.name.localeCompare(right.ingredient.name, 'es'));
  return { items, plannedMeals, missingRecipes, missingIngredients };
}

function renderMonthlyShopping() {
  const label = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(displayedMealMonth);
  const monthLabel = label.charAt(0).toUpperCase() + label.slice(1);
  document.querySelector('#shoppingMonthDescription').textContent = `Estimación para ${monthLabel}. Se consolidan ingredientes repetidos y se cuentan envases completos.`;
  const summary = getMonthlyIngredientNeeds();
  const total = summary.items.reduce((sum, item) => sum + item.cost, 0);
  const totalElement = document.querySelector('#monthlyEstimatedTotal');
  totalElement.textContent = formatCurrency(total);
  document.querySelector('#monthlyShoppingList').innerHTML = summary.items.length
    ? `${summary.items.map((item) => `<article class="shopping-row">
        <strong>${escapeHtml(item.ingredient.name)}</strong>
        <span>Necesitás ${formatIngredientQuantity(item.quantity, item.ingredient.unit)}${item.priced ? ` · ${item.packages} envase${item.packages === 1 ? '' : 's'} de ${formatIngredientQuantity(item.packageSize, item.ingredient.unit)}` : ' · falta configurar el envase o precio'}</span>
        <span class="shopping-row-cost">${item.priced ? formatCurrency(item.cost) : 'Sin precio'}</span>
      </article>`).join('')}
      <p class="shopping-note">${summary.plannedMeals} comida${summary.plannedMeals === 1 ? '' : 's'} con preparación${summary.missingRecipes ? ` · ${summary.missingRecipes} preparación${summary.missingRecipes === 1 ? '' : 'es'} no disponible${summary.missingRecipes === 1 ? '' : 's'}` : ''}${summary.missingIngredients ? ` · ${summary.missingIngredients} ingrediente${summary.missingIngredients === 1 ? '' : 's'} no disponible${summary.missingIngredients === 1 ? '' : 's'}` : ''}. Los precios son referencias que cargás vos.</p>`
    : '<p class="shopping-empty">Todavía no hay preparaciones asignadas en este mes. Al planificarlas, acá vas a ver cuánto comprar y el costo estimado.</p>';
}

function renderMealRecipeOptions(selectedId = '') {
  return `<option value="">Sin preparación</option>${state.recipes
    .filter((recipe) => recipe.active !== false || recipe.id === selectedId)
    .map((recipe) => `<option value="${escapeHtml(recipe.id)}"${recipe.active === false ? ' disabled' : ''}>${escapeHtml(recipe.name)}${recipe.active === false ? ' (archivada)' : ''}</option>`)
    .join('')}`;
}

function renderMealPlanner() {
  const monthLabel = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(displayedMealMonth);
  const formattedMonth = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
  document.querySelector('#mealMonthLabel').textContent = formattedMonth;
  document.querySelector('#mealDisclosureMonth').textContent = formattedMonth;

  const firstDay = new Date(displayedMealMonth.getFullYear(), displayedMealMonth.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const calendarStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - offset);
  const today = dateKey();
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart.getFullYear(), calendarStart.getMonth(), calendarStart.getDate() + index);
    const key = dateKey(date);
    const plan = state.mealPlans[key];
    const mealCount = plan && !plan.deleted
      ? ['breakfast', 'lunch', 'snack', 'dinner'].filter((meal) => String(plan[meal] || '').trim()).length
      : 0;
    const outsideMonth = date.getMonth() !== displayedMealMonth.getMonth();
    const label = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    return `<button class="meal-calendar-day${outsideMonth ? ' outside-month' : ''}${key === today ? ' today' : ''}${key === selectedMealDate ? ' selected' : ''}${mealCount ? ' has-meals' : ''}" type="button" data-meal-date="${key}" aria-label="${escapeHtml(label)}${mealCount ? `, ${mealCount} comidas planificadas` : ', sin comidas planificadas'}" aria-pressed="${key === selectedMealDate}">
      <span class="meal-day-number">${date.getDate()}</span>${mealCount ? `<span class="meal-day-count">${mealCount} ${mealCount === 1 ? 'comida' : 'comidas'}</span>` : '<span class="meal-day-empty" aria-hidden="true"></span>'}
    </button>`;
  });
  document.querySelector('#mealCalendar').innerHTML = days.join('');

  const selectedDate = new Date(`${selectedMealDate}T12:00:00`);
  const selectedLabel = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate);
  document.querySelector('#selectedMealDate').textContent = selectedLabel.charAt(0).toUpperCase() + selectedLabel.slice(1);
  const plan = state.mealPlans[selectedMealDate];
  const isSaved = plan && !plan.deleted;
  const form = document.querySelector('#mealPlanForm');
  for (const slot of MEAL_SLOTS) {
    const selection = isSaved ? plan.selections?.[slot] : null;
    const recipeSelect = form.elements[`recipe-${slot}`];
    recipeSelect.innerHTML = renderMealRecipeOptions(selection?.recipeId || '');
    recipeSelect.value = selection?.recipeId || '';
    form.elements[`servings-${slot}`].value = selection?.servings || 1;
    form.elements[slot].value = isSaved && typeof plan[slot] === 'string' ? plan[slot] : '';
  }
  const mealCount = isSaved ? MEAL_SLOTS.filter((slot) => String(plan[slot] || '').trim() || plan.selections?.[slot]?.recipeId).length : 0;
  document.querySelector('#mealDayStatus').textContent = mealCount
    ? `${mealCount} ${mealCount === 1 ? 'comida planificada' : 'comidas planificadas'}`
    : 'Día sin plan';
  renderMonthlyShopping();
}

function renderAll() {
  renderDate();
  renderHome();
  renderHydration();
  renderSleep();
  renderRoutine();
  renderWeeklyRoutinePlanner();
  renderHistory();
  renderIngredientCatalog();
  renderPortionCalculator();
  renderRecipeCatalog();
  renderMealPlanner();
  renderProfile();
  renderMascot();
  renderProfileOnboarding();
  if (storageWarning) showAlert(storageWarning);
}

function updateCloudUI(message = '', isError = false) {
  const status = document.querySelector('#cloudStatus');
  const loginForm = document.querySelector('#cloudLoginForm');
  const signedIn = document.querySelector('#cloudSignedIn');
  status.classList.toggle('error', isError);
  if (!isFirebaseConfigured) {
    status.textContent = 'Firebase todavía no está configurado. Completá las variables VITE_FIREBASE_* y reiniciá la app para activar la sincronización.';
    loginForm.hidden = true;
    signedIn.hidden = true;
    return;
  }
  if (!cloudUser) {
    status.textContent = message || (navigator.onLine
      ? 'Firebase está configurado. Iniciá sesión con tu usuario personal para sincronizar.'
      : 'Sin conexión. Tus datos locales siguen disponibles; la sincronización se activa al reconectarte.');
    loginForm.hidden = false;
    signedIn.hidden = true;
    return;
  }
  status.textContent = message || (navigator.onLine
    ? lastCloudSync ? `Conectado · última sincronización ${lastCloudSync}.` : 'Sesión iniciada. Preparando la primera sincronización…'
    : 'Sin conexión. Los cambios se guardan en este dispositivo y se sincronizan al reconectarte.');
  loginForm.hidden = true;
  signedIn.hidden = false;
  document.querySelector('#cloudAccount').textContent = cloudUser.email || 'Sesión personal iniciada';
  document.querySelector('#syncNow').disabled = cloudSyncing || !navigator.onLine;
}

function scheduleCloudSync() {
  if (!cloudUser || !navigator.onLine) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    syncCloudData();
  }, 800);
}

async function syncCloudData() {
  if (!cloudUser) return;
  if (!navigator.onLine) {
    updateCloudUI('Sin conexión: tus cambios siguen guardados localmente.');
    return;
  }
  if (cloudSyncing) {
    cloudSyncRequested = true;
    return;
  }
  const ownerUid = localStorage.getItem(LOCAL_OWNER_KEY);
  if (ownerUid && ownerUid !== cloudUser.uid) {
    updateCloudUI('Este navegador ya está asociado a otra cuenta de Firebase. Cerrá sesión y usá la misma cuenta personal que en tu otro dispositivo.', true);
    return;
  }
  cloudSyncing = true;
  updateCloudUI('Sincronizando datos con Firebase…');
  const startingRevision = localRevision;
  const localSnapshot = JSON.parse(JSON.stringify(state));
  try {
    const { synchronizeUserData } = await loadFirebaseApi();
    const synced = await synchronizeUserData(cloudUser.uid, localSnapshot);
    localStorage.setItem(LOCAL_OWNER_KEY, cloudUser.uid);
    if (synced.resetRequired) {
      clearDistanceTracker();
      state = createDefaultState();
      state.generation = synced.generation;
      state.exercises = state.exercises.map((exercise) => ({ ...exercise, updatedAt: new Date().toISOString() }));
      if (!persist({ syncCloud: false })) throw new Error('No se pudo actualizar la copia local después del borrado remoto.');
      renderAll();
      updateCloudUI('Firebase indica que los datos fueron borrados. La app quedó vacía en este dispositivo.');
      cloudSyncRequested = true;
      return;
    }
    if (localRevision !== startingRevision) {
      updateCloudUI('Llegó un cambio mientras sincronizábamos; guardando la versión más reciente…');
      cloudSyncRequested = true;
      return;
    }
    state = synced;
    bindActiveRoutineExercises();
    if (!persist({ syncCloud: false })) throw new Error('No se pudo actualizar la copia local después de sincronizar.');
    lastCloudSync = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
    renderAll();
    updateCloudUI(`Sincronizado · ${lastCloudSync}.`);
  } catch (error) {
    updateCloudUI(`No se pudo sincronizar: ${error.message}`, true);
  } finally {
    cloudSyncing = false;
    document.querySelector('#syncNow').disabled = !cloudUser || !navigator.onLine;
    if (cloudSyncRequested) {
      cloudSyncRequested = false;
      scheduleCloudSync();
    }
  }
}

function configureCloudSync() {
  updateCloudUI();
  if (!isFirebaseConfigured || firebaseAuthSetupPromise) return;
  firebaseAuthSetupPromise = loadFirebaseApi().then(async ({ watchAuth, logout, completeGoogleSignInRedirect }) => {
    try {
      await completeGoogleSignInRedirect();
    } catch (error) {
      updateCloudUI(`No se pudo completar el acceso con Google: ${error.message}`, true);
    }
    watchAuth((user) => {
      cloudUser = user;
      if (user) {
        const ownerUid = localStorage.getItem(LOCAL_OWNER_KEY);
        if (ownerUid && ownerUid !== user.uid) {
          cloudUser = null;
          updateCloudUI('Este navegador ya está asociado a otra cuenta de Firebase. Para proteger tus datos, iniciá sesión con tu cuenta personal original.', true);
          logout().catch((error) => updateCloudUI(`No se pudo cerrar la sesión: ${error.message}`, true));
          return;
        }
        updateCloudUI();
        syncCloudData();
        return;
      }
      updateCloudUI();
    });
  }).catch((error) => {
    firebaseAuthSetupPromise = undefined;
    updateCloudUI(`No se pudo iniciar Firebase: ${error.message}`, true);
  });
}

document.querySelector('#cloudLoginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!isFirebaseConfigured) return;
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  updateCloudUI('Abriendo el acceso seguro de Google…');
  try {
    const { beginGoogleSignIn } = await loadFirebaseApi();
    await beginGoogleSignIn();
  } catch (error) {
    updateCloudUI(`No se pudo iniciar sesión: ${error.message}`, true);
  } finally {
    submit.disabled = false;
  }
});

document.querySelector('#cloudLogout').addEventListener('click', async () => {
  try {
    const { logout } = await loadFirebaseApi();
    await logout();
    updateCloudUI('Sesión cerrada. Tus datos locales siguen en este dispositivo.');
  } catch (error) {
    updateCloudUI(`No se pudo cerrar la sesión: ${error.message}`, true);
  }
});

document.querySelector('#syncNow').addEventListener('click', () => syncCloudData());
window.addEventListener('online', () => {
  updateCloudUI();
  configureCloudSync();
  syncCloudData();
});
window.addEventListener('offline', () => updateCloudUI());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') syncCloudData();
});

function shiftMealMonth(offset) {
  displayedMealMonth = new Date(displayedMealMonth.getFullYear(), displayedMealMonth.getMonth() + offset, 1);
  const day = Math.min(Number(selectedMealDate.slice(-2)), new Date(displayedMealMonth.getFullYear(), displayedMealMonth.getMonth() + 1, 0).getDate());
  selectedMealDate = dateKey(new Date(displayedMealMonth.getFullYear(), displayedMealMonth.getMonth(), day));
  renderMealPlanner();
}

document.querySelector('#previousMealMonth').addEventListener('click', () => shiftMealMonth(-1));
document.querySelector('#nextMealMonth').addEventListener('click', () => shiftMealMonth(1));
document.querySelector('#todayMealMonth').addEventListener('click', () => {
  selectedMealDate = dateKey();
  const now = new Date();
  displayedMealMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  renderMealPlanner();
});
document.querySelector('#mealCalendar').addEventListener('click', (event) => {
  const dayButton = event.target.closest('[data-meal-date]');
  if (!dayButton) return;
  selectedMealDate = dayButton.dataset.mealDate;
  const selectedDate = new Date(`${selectedMealDate}T12:00:00`);
  displayedMealMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  renderMealPlanner();
});
document.querySelector('#mealPlanForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const meals = Object.fromEntries(MEAL_SLOTS.map((slot) => [slot, form.elements[slot].value.trim()]));
  const selections = {};
  for (const slot of MEAL_SLOTS) {
    const recipeId = form.elements[`recipe-${slot}`].value;
    if (!recipeId) continue;
    const servings = Number(form.elements[`servings-${slot}`].value);
    if (!Number.isFinite(servings) || servings <= 0) {
      showToast(`Indicá cuántas porciones de ${MEAL_SLOT_LABELS[slot].toLowerCase()} querés planificar.`);
      form.elements[`servings-${slot}`].focus();
      return;
    }
    selections[slot] = { recipeId, servings };
  }
  const hasMeals = Object.values(meals).some(Boolean) || Object.keys(selections).length > 0;
  const existingPlan = state.mealPlans[selectedMealDate];
  if (!hasMeals && (!existingPlan || existingPlan.deleted)) {
    showToast('Elegí una preparación o anotá algo para guardar el día.');
    return;
  }
  if (!hasMeals && !(await confirmInApp({
    title: 'Borrar el plan del día',
    message: 'Se van a quitar las comidas guardadas para esta fecha.',
    confirmLabel: 'Borrar comidas',
    danger: true,
  }))) return;
  state.mealPlans[selectedMealDate] = {
    ...meals,
    selections,
    updatedAt: new Date().toISOString(),
    deleted: !hasMeals,
  };
  if (persist()) {
    renderMealPlanner();
    renderMascot();
    showToast(hasMeals ? 'Plan del día guardado.' : 'Se borró el plan de este día.');
  }
});

function ingredientSelectOptions() {
  const ingredients = state.ingredients.filter((ingredient) => ingredient.active !== false);
  return `<option value="">Elegí un ingrediente</option>${ingredients.map((ingredient) => `<option value="${escapeHtml(ingredient.id)}">${escapeHtml(ingredient.name)} (${escapeHtml(INGREDIENT_UNITS[ingredient.unit] || ingredient.unit)})</option>`).join('')}`;
}

function refreshRecipeIngredientRows() {
  document.querySelectorAll('#recipeIngredients select[name="ingredientId"]').forEach((select) => {
    const selectedId = select.value;
    select.innerHTML = ingredientSelectOptions();
    select.value = selectedId;
  });
}

function addRecipeIngredientRow(ingredientId = '', quantity = '') {
  const row = document.createElement('div');
  row.className = 'recipe-ingredient-row';
  row.innerHTML = `<label class="field">Ingrediente<select name="ingredientId" required>${ingredientSelectOptions()}</select></label>
    <label class="field">Cantidad<input name="quantity" type="number" min="0.01" step="any" required value="${escapeHtml(quantity)}" placeholder="Ej. 200"></label>
    <button class="button button-secondary" type="button" data-remove-recipe-ingredient aria-label="Quitar ingrediente">×</button>`;
  document.querySelector('#recipeIngredients').append(row);
  row.querySelector('select').value = ingredientId;
}

function resetIngredientForm() {
  const form = document.querySelector('#ingredientForm');
  form.reset();
  form.elements.ingredientId.value = '';
  form.elements.unit.disabled = false;
  document.querySelector('#ingredientSubmit').textContent = 'Guardar ingrediente';
  document.querySelector('#cancelIngredientEdit').hidden = true;
  form.elements.name.focus();
}

function resetRecipeForm() {
  const form = document.querySelector('#recipeForm');
  form.reset();
  form.elements.recipeId.value = '';
  form.elements.servings.value = '2';
  document.querySelector('#recipeSubmit').textContent = 'Guardar preparación';
  document.querySelector('#cancelRecipeEdit').hidden = true;
  document.querySelector('#recipeIngredients').replaceChildren();
  addRecipeIngredientRow();
}

document.querySelector('#addRecipeIngredient').addEventListener('click', () => addRecipeIngredientRow());
document.querySelector('#recipeIngredients').addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove-recipe-ingredient]');
  if (!removeButton) return;
  const rows = document.querySelectorAll('#recipeIngredients .recipe-ingredient-row');
  if (rows.length === 1) {
    rows[0].querySelector('select').value = '';
    rows[0].querySelector('input').value = '';
    return;
  }
  removeButton.closest('.recipe-ingredient-row').remove();
});

document.querySelector('#ingredientForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const id = form.elements.ingredientId.value;
  const name = form.elements.name.value.trim();
  const unit = form.elements.unit.value;
  const packageSize = Number(form.elements.packageSize.value);
  const packagePrice = Number(form.elements.packagePrice.value);
  const nutritionValues = Object.fromEntries(NUTRIENT_FIELDS.map(({ key }) => {
    const raw = form.elements[key].value.trim();
    return [key, raw ? Number(raw) : null];
  }));
  const hasNutritionData = Object.values(nutritionValues).some((value) => value !== null);
  const nutritionBasisAmount = Number(form.elements.nutritionBasisAmount.value);
  const servingAmountRaw = form.elements.servingAmount.value.trim();
  const servingAmount = servingAmountRaw ? Number(servingAmountRaw) : null;
  const nutritionNote = form.elements.nutritionNote.value.trim();
  if (!name || !Number.isFinite(packageSize) || packageSize <= 0 || !Number.isFinite(packagePrice) || packagePrice < 0) {
    showToast('Revisá el nombre, el contenido del envase y su precio.');
    return;
  }
  if (Object.values(nutritionValues).some((value) => value !== null && (!Number.isFinite(value) || value < 0))
    || (hasNutritionData && (!Number.isFinite(nutritionBasisAmount) || nutritionBasisAmount <= 0))
    || (servingAmount !== null && (!Number.isFinite(servingAmount) || servingAmount <= 0))) {
    showToast('Revisá los valores nutricionales y la cantidad indicada en el rótulo.');
    return;
  }
  const duplicate = state.ingredients.find((ingredient) => ingredient.id !== id
    && ingredient.unit === unit
    && ingredient.name.trim().toLocaleLowerCase('es-AR') === name.toLocaleLowerCase('es-AR'));
  if (duplicate) {
    showToast('Ese ingrediente ya está cargado con la misma medida. Editalo desde la lista.');
    return;
  }
  const ingredient = {
    id: id || makeId('ingredient'),
    name,
    unit,
    packageSize,
    packagePrice,
    nutrition: hasNutritionData ? {
      ...nutritionValues,
      basisAmount: nutritionBasisAmount,
      basisUnit: form.elements.nutritionBasisUnit.value,
      servingAmount,
      note: nutritionNote,
    } : null,
    active: true,
    updatedAt: new Date().toISOString(),
  };
  const index = state.ingredients.findIndex((item) => item.id === ingredient.id);
  if (index >= 0) state.ingredients[index] = ingredient;
  else state.ingredients.push(ingredient);
  if (persist()) {
    resetIngredientForm();
    renderAll();
    showToast(id ? 'Ingrediente actualizado.' : 'Ingrediente guardado.');
  }
});

document.querySelector('#cancelIngredientEdit').addEventListener('click', resetIngredientForm);
document.querySelector('#ingredientList').addEventListener('click', (event) => {
  const button = event.target.closest('[data-edit-ingredient]');
  if (!button) return;
  const ingredient = state.ingredients.find((item) => item.id === button.dataset.editIngredient);
  if (!ingredient) return;
  const form = document.querySelector('#ingredientForm');
  form.elements.ingredientId.value = ingredient.id;
  form.elements.name.value = ingredient.name;
  form.elements.unit.value = ingredient.unit;
  form.elements.packageSize.value = ingredient.packageSize;
  form.elements.packagePrice.value = ingredient.packagePrice;
  const nutrition = ingredient.nutrition || {};
  form.elements.nutritionBasisAmount.value = nutrition.basisAmount ?? 100;
  form.elements.nutritionBasisUnit.value = nutrition.basisUnit || 'g';
  for (const { key } of NUTRIENT_FIELDS) form.elements[key].value = nutrition[key] ?? '';
  form.elements.servingAmount.value = nutrition.servingAmount ?? '';
  form.elements.nutritionNote.value = nutrition.note || '';
  form.elements.unit.disabled = state.recipes.some((recipe) => recipe.ingredients?.some((item) => item.ingredientId === ingredient.id));
  document.querySelector('#ingredientSubmit').textContent = 'Actualizar ingrediente';
  document.querySelector('#cancelIngredientEdit').hidden = false;
  document.querySelector('#ingredientCatalogDisclosure').open = true;
  form.elements.name.focus();
});

document.querySelector('#recipeForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const id = form.elements.recipeId.value;
  const name = form.elements.name.value.trim();
  const servings = Number(form.elements.servings.value);
  const ingredientsById = new Map();
  for (const row of document.querySelectorAll('#recipeIngredients .recipe-ingredient-row')) {
    const ingredientId = row.querySelector('[name="ingredientId"]').value;
    const quantity = Number(row.querySelector('[name="quantity"]').value);
    if (!ingredientId || !Number.isFinite(quantity) || quantity <= 0) {
      showToast('Completá cada ingrediente y su cantidad.');
      return;
    }
    ingredientsById.set(ingredientId, (ingredientsById.get(ingredientId) || 0) + quantity);
  }
  if (!name || !Number.isFinite(servings) || servings <= 0 || !ingredientsById.size) {
    showToast('Completá el nombre, el rendimiento y al menos un ingrediente.');
    return;
  }
  const recipe = {
    id: id || makeId('recipe'),
    name,
    servings,
    ingredients: [...ingredientsById].map(([ingredientId, quantity]) => ({ ingredientId, quantity })),
    active: true,
    updatedAt: new Date().toISOString(),
  };
  const index = state.recipes.findIndex((item) => item.id === recipe.id);
  if (index >= 0) state.recipes[index] = recipe;
  else state.recipes.push(recipe);
  if (persist()) {
    resetRecipeForm();
    renderAll();
    showToast(id ? 'Preparación actualizada.' : 'Preparación guardada.');
  }
});

document.querySelector('#cancelRecipeEdit').addEventListener('click', resetRecipeForm);
document.querySelector('#recipeList').addEventListener('click', async (event) => {
  const editButton = event.target.closest('[data-edit-recipe]');
  if (editButton) {
    const recipe = state.recipes.find((item) => item.id === editButton.dataset.editRecipe);
    if (!recipe) return;
    const form = document.querySelector('#recipeForm');
    form.elements.recipeId.value = recipe.id;
    form.elements.name.value = recipe.name;
    form.elements.servings.value = recipe.servings;
    document.querySelector('#recipeIngredients').replaceChildren();
    for (const ingredient of recipe.ingredients || []) addRecipeIngredientRow(ingredient.ingredientId, ingredient.quantity);
    document.querySelector('#recipeSubmit').textContent = 'Actualizar preparación';
    document.querySelector('#cancelRecipeEdit').hidden = false;
    form.elements.name.focus();
    return;
  }
  const archiveButton = event.target.closest('[data-archive-recipe]');
  if (!archiveButton || !(await confirmInApp({
    title: 'Archivar preparación',
    message: 'Se conservará en los días ya planificados y en el cálculo de compras, pero no aparecerá para nuevas planificaciones.',
    confirmLabel: 'Archivar',
    danger: true,
  }))) return;
  const recipe = state.recipes.find((item) => item.id === archiveButton.dataset.archiveRecipe);
  if (!recipe) return;
  recipe.active = false;
  recipe.updatedAt = new Date().toISOString();
  if (persist()) {
    renderAll();
    showToast('Preparación archivada.');
  }
});

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function finishAppConfirmation(confirmed) {
  if (!appConfirmResolve) return;
  const resolve = appConfirmResolve;
  appConfirmResolve = null;
  document.querySelector('#appConfirmOverlay').hidden = true;
  document.body.classList.remove('dialog-open');
  if (appConfirmPreviousFocus?.isConnected) appConfirmPreviousFocus.focus();
  appConfirmPreviousFocus = null;
  resolve(confirmed);
}

function confirmInApp({ title, message, confirmLabel = 'Confirmar', danger = false }) {
  if (appConfirmResolve) finishAppConfirmation(false);
  const overlay = document.querySelector('#appConfirmOverlay');
  const acceptButton = document.querySelector('#appConfirmAccept');
  document.querySelector('#appConfirmTitle').textContent = title;
  document.querySelector('#appConfirmMessage').textContent = message;
  acceptButton.textContent = confirmLabel;
  acceptButton.className = `button ${danger ? 'button-danger' : 'button-primary'}`;
  appConfirmPreviousFocus = document.activeElement;
  document.body.classList.add('dialog-open');
  overlay.hidden = false;
  requestAnimationFrame(() => document.querySelector('#appConfirmCancel').focus());
  return new Promise((resolve) => {
    appConfirmResolve = resolve;
  });
}

document.querySelector('#appConfirmCancel').addEventListener('click', () => finishAppConfirmation(false));
document.querySelector('#appConfirmAccept').addEventListener('click', () => finishAppConfirmation(true));
document.querySelector('#appConfirmOverlay').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) finishAppConfirmation(false);
});
document.addEventListener('keydown', (event) => {
  const overlay = document.querySelector('#appConfirmOverlay');
  if (overlay.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    finishAppConfirmation(false);
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = [...overlay.querySelectorAll('button:not([disabled])')];
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

function fieldValidationMessage(field) {
  if (field.validity.valueMissing) return 'Completá este campo.';
  if (field.validity.typeMismatch) return 'Ingresá un valor con el formato indicado.';
  if (field.validity.rangeUnderflow) return `El valor mínimo es ${field.min}.`;
  if (field.validity.rangeOverflow) return `El valor máximo es ${field.max}.`;
  if (field.validity.stepMismatch) return 'Ingresá un valor dentro del intervalo permitido.';
  if (field.validity.tooLong) return `Usá como máximo ${field.maxLength} caracteres.`;
  if (field.validity.patternMismatch) return 'Revisá el formato indicado.';
  return 'Revisá el dato ingresado.';
}

function clearFieldValidation(field) {
  const errorId = field.dataset.validationError;
  if (!errorId) return;
  document.getElementById(errorId)?.remove();
  const describedBy = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
  if (describedBy.length) field.setAttribute('aria-describedby', describedBy.join(' '));
  else field.removeAttribute('aria-describedby');
  field.removeAttribute('aria-invalid');
  delete field.dataset.validationError;
}

function showFieldValidation(field, message) {
  const container = field.closest('.field') || field.parentElement;
  if (!container) {
    showToast(message);
    return;
  }
  let error = field.dataset.validationError ? document.getElementById(field.dataset.validationError) : null;
  if (!error) {
    error = document.createElement('span');
    error.className = 'field-error';
    error.id = makeId('field-error');
    error.setAttribute('role', 'alert');
    container.append(error);
    field.dataset.validationError = error.id;
  }
  error.textContent = message;
  field.setAttribute('aria-invalid', 'true');
  const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  describedBy.add(error.id);
  field.setAttribute('aria-describedby', [...describedBy].join(' '));
}

document.addEventListener('invalid', (event) => {
  const field = event.target;
  if (!(field instanceof HTMLElement) || !('validity' in field)) return;
  event.preventDefault();
  showFieldValidation(field, fieldValidationMessage(field));
  if (field.form?.querySelector(':invalid') === field) field.focus();
}, true);
document.addEventListener('input', (event) => {
  if (event.target instanceof HTMLElement && 'validity' in event.target && event.target.validity.valid) clearFieldValidation(event.target);
});
document.addEventListener('change', (event) => {
  if (event.target instanceof HTMLElement && 'validity' in event.target && event.target.validity.valid) clearFieldValidation(event.target);
});

function navigate(page, { keepScroll = false } = {}) {
  const target = document.querySelector(`#page-${page}`);
  if (!target) return;
  activePage = page;
  document.querySelectorAll('.page').forEach((section) => {
    const active = section === target;
    section.classList.toggle('active', active);
    section.hidden = !active;
  });
  document.querySelectorAll('[data-page]').forEach((button) => {
    const active = button.dataset.page === page;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (!keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  renderMascot();
  if (page === 'rutina') {
    requestAnimationFrame(() => {
      updateWeeklyRoutineCarouselControls();
      ensureDistanceMap();
      resizeFoxLabMap('distance');
      drawDistanceMap();
    });
  }
  if (page === 'rutas') {
    requestAnimationFrame(() => {
      ensureRoutePlannerMap(handleRoutePlannerMapClick);
      resizeFoxLabMap('routePlanner');
      drawRoutePlannerMap();
    });
  }
}

document.querySelectorAll('[data-page]').forEach((button) => button.addEventListener('click', () => navigate(button.dataset.page)));
document.querySelectorAll('[data-go]').forEach((button) => button.addEventListener('click', () => navigate(button.dataset.go)));
document.querySelector('#upcomingDaysList')?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-upcoming-day]');
  if (!button) return;
  selectedWeeklyPlanDayId = button.dataset.upcomingDay;
  renderWeeklyRoutinePlanner();
  navigate('rutina', { keepScroll: true });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelector('#weeklyRoutineDays')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
});
document.querySelector('#startRoutineActivity').addEventListener('click', startRoutineActivity);
document.querySelector('#routineActivityStart').addEventListener('click', startRoutinePreparation);
document.querySelector('#routineActivityPause').addEventListener('click', pauseRoutineActivity);
document.querySelector('#routineActivityResume').addEventListener('click', resumeRoutineActivity);
document.querySelector('#routineActivityCompleteSet').addEventListener('click', completeRoutineSet);
document.querySelector('#routineActivitySkip').addEventListener('click', skipRoutineExercise);
document.querySelector('#routineActivitySkipRest').addEventListener('click', skipRoutineRest);
document.querySelector('#routineActivityExtendRest').addEventListener('click', extendRoutineRest);
document.querySelector('#routineActivityCancel').addEventListener('click', cancelRoutineActivity);
document.querySelector('#routineActivityClose').addEventListener('click', closeCompletedRoutine);
document.querySelector('#routineExercisesDisclosure').addEventListener('toggle', (event) => {
  document.querySelector('#showExerciseForm').disabled = !event.currentTarget.open || Boolean(routineActivitySession) || !getActiveRoutine();
});
document.querySelector('#weeklyRoutineDays').addEventListener('click', (event) => {
  const dayButton = event.target.closest('[data-weekly-routine-day]');
  if (!dayButton) return;
  selectedWeeklyPlanDayId = dayButton.dataset.weeklyRoutineDay;
  renderWeeklyRoutinePlanner();
});
document.querySelector('#weeklyRoutineDays').addEventListener('scroll', updateWeeklyRoutineCarouselControls, { passive: true });
document.querySelector('#weeklyRoutinePrevious').addEventListener('click', () => scrollWeeklyRoutineCarousel(-1));
document.querySelector('#weeklyRoutineNext').addEventListener('click', () => scrollWeeklyRoutineCarousel(1));
document.querySelector('#weeklyRoutinePages').addEventListener('click', (event) => {
  const pageButton = event.target.closest('[data-weekly-routine-page]');
  const dayList = document.querySelector('#weeklyRoutineDays');
  if (!pageButton || !dayList.clientWidth) return;
  dayList.scrollTo({
    left: Number(pageButton.dataset.weeklyRoutinePage) * dayList.clientWidth,
    behavior: 'smooth',
  });
});
window.addEventListener('resize', updateWeeklyRoutineCarouselControls);
document.querySelector('#weeklyRoutineAssignment').addEventListener('change', (event) => {
  const day = WEEK_DAYS.find((item) => item.id === selectedWeeklyPlanDayId);
  const assignment = event.currentTarget.value;
  const routine = state.routines.find((item) => item.id === assignment && !item.deletedAt);
  if (assignment && assignment !== 'rest' && !routine) {
    renderWeeklyRoutinePlanner();
    showToast('Esa rutina ya no está disponible. Elegí otra opción.');
    return;
  }
  const previousPlan = state.weeklyRoutinePlan;
  const previousTimes = state.weeklyRoutinePlanTime;
  const previousUpdatedAt = state.weeklyRoutinePlanUpdatedAt;
  state.weeklyRoutinePlan = { ...previousPlan, [day.id]: assignment };
  state.weeklyRoutinePlanTime = {
    ...previousTimes,
    [day.id]: assignment && assignment !== 'rest' ? previousTimes[day.id] : '',
  };
  state.weeklyRoutinePlanUpdatedAt = { ...previousUpdatedAt, [day.id]: new Date().toISOString() };
  if (persist()) {
    renderWeeklyRoutinePlanner();
    renderMascot();
    showToast(assignment
      ? `Plan guardado para ${day.label}: ${assignment === 'rest' ? 'descanso' : routine.name}.`
      : `${day.label} quedó sin planificar.`);
  } else {
    state.weeklyRoutinePlan = previousPlan;
    state.weeklyRoutinePlanTime = previousTimes;
    state.weeklyRoutinePlanUpdatedAt = previousUpdatedAt;
    renderWeeklyRoutinePlanner();
  }
});
document.querySelector('#weeklyRoutineTime').addEventListener('change', (event) => {
  const day = WEEK_DAYS.find((item) => item.id === selectedWeeklyPlanDayId);
  const value = event.currentTarget.value;
  const assignment = state.weeklyRoutinePlan[day.id];
  const routine = state.routines.find((item) => item.id === assignment && !item.deletedAt);
  if (value && !routine) {
    renderWeeklyRoutinePlanner();
    showToast('Elegí una rutina para asignar un horario.');
    return;
  }
  if (value && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    renderWeeklyRoutinePlanner();
    showToast('Ingresá un horario válido.');
    return;
  }
  const previousTimes = state.weeklyRoutinePlanTime;
  const previousUpdatedAt = state.weeklyRoutinePlanUpdatedAt;
  state.weeklyRoutinePlanTime = { ...previousTimes, [day.id]: value };
  state.weeklyRoutinePlanUpdatedAt = { ...previousUpdatedAt, [day.id]: new Date().toISOString() };
  if (persist()) {
    renderWeeklyRoutinePlanner();
    renderMascot();
    showToast(value ? `Horario ${value} guardado para ${day.label}.` : `Horario quitado para ${day.label}.`);
  } else {
    state.weeklyRoutinePlanTime = previousTimes;
    state.weeklyRoutinePlanUpdatedAt = previousUpdatedAt;
    renderWeeklyRoutinePlanner();
  }
});
document.querySelector('#routineSelector').addEventListener('change', (event) => {
  const nextRoutine = state.routines.find((routine) => routine.id === event.currentTarget.value && !routine.deletedAt);
  if (!nextRoutine) return;
  if (routineActivitySession || activeWorkoutSession) {
    event.currentTarget.value = state.selectedRoutineId;
    showToast(routineActivitySession
      ? 'Terminá o cancelá la rutina en curso antes de cambiarla.'
      : 'Guardá el entrenamiento en curso antes de cambiar de rutina.');
    return;
  }
  const previousRoutine = getActiveRoutine();
  state.selectedRoutineId = nextRoutine.id;
  state.exercises = nextRoutine.exercises;
  if (persist()) {
    document.querySelector('#routineExercisesDisclosure').open = true;
    renderAll();
    showToast(`Rutina seleccionada: ${nextRoutine.name}.`);
  } else if (previousRoutine) {
    state.selectedRoutineId = previousRoutine.id;
    state.exercises = previousRoutine.exercises;
    event.currentTarget.value = previousRoutine.id;
  }
});
document.querySelector('#createRoutine').addEventListener('click', () => {
  if (routineActivitySession || activeWorkoutSession) {
    showToast('Guardá o terminá el entrenamiento en curso antes de crear otra rutina.');
    return;
  }
  const name = `Rutina ${state.routines.filter((routine) => !routine.deletedAt).length + 1}`;
  const routine = { id: makeId('routine'), name, exercises: [], executionMode: 'per_set', updatedAt: new Date().toISOString() };
  state.routines.push(routine);
  state.selectedRoutineId = routine.id;
  state.exercises = routine.exercises;
  if (persist()) {
    document.querySelector('#routineManagementDisclosure').open = true;
    document.querySelector('#routineExercisesDisclosure').open = true;
    renderAll();
    document.querySelector('#routineName').focus();
    document.querySelector('#routineName').select();
    showToast('Rutina creada. Poné un nombre y agregale ejercicios.');
  } else {
    state.routines = state.routines.filter((item) => item.id !== routine.id);
    bindActiveRoutineExercises();
    renderAll();
  }
});
document.querySelector('#routineNameForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if (routineActivitySession) return;
  const routine = getActiveRoutine();
  const name = String(new FormData(event.currentTarget).get('name') || '').trim();
  if (!routine || !name) {
    showToast('Escribí un nombre para la rutina.');
    return;
  }
  const previousName = routine.name;
  routine.name = name.slice(0, 60);
  routine.updatedAt = new Date().toISOString();
  if (persist()) {
    renderAll();
    showToast('Nombre de rutina guardado.');
  } else {
    routine.name = previousName;
    renderAll();
  }
});
document.querySelector('#routineExecutionMode').addEventListener('change', (event) => {
  const routine = getActiveRoutine();
  if (!routine || routineActivitySession) return;
  const previousMode = routine.executionMode;
  routine.executionMode = event.currentTarget.value === 'per_exercise' ? 'per_exercise' : 'per_set';
  routine.updatedAt = new Date().toISOString();
  if (persist()) {
    renderAll();
    showToast(`Modo de ejecución: ${routine.executionMode === 'per_set' ? 'por serie' : 'por ejercicio'}.`);
  } else {
    routine.executionMode = previousMode;
    renderAll();
  }
});
document.querySelector('#deleteRoutine').addEventListener('click', async () => {
  const routine = getActiveRoutine();
  if (!routine || routineActivitySession || state.routines.filter((item) => !item.deletedAt).length <= 1) return;
  if (activeWorkoutSession) {
    showToast('Guardá el entrenamiento en curso antes de eliminar esta rutina.');
    return;
  }
  if (!(await confirmInApp({
    title: 'Eliminar rutina',
    message: `Se eliminará "${routine.name}" y sus ejercicios. Los entrenamientos anteriores se conservan.`,
    confirmLabel: 'Eliminar rutina',
    danger: true,
  }))) return;
  const previousSelectedRoutineId = state.selectedRoutineId;
  const previousDeletedExercises = state.deletedExercises;
  const previousUpdatedAt = routine.updatedAt;
  const previousWeeklyRoutinePlan = { ...state.weeklyRoutinePlan };
  const previousWeeklyRoutinePlanTime = { ...state.weeklyRoutinePlanTime };
  const previousWeeklyRoutinePlanUpdatedAt = { ...state.weeklyRoutinePlanUpdatedAt };
  const now = new Date().toISOString();
  routine.deletedAt = now;
  routine.updatedAt = now;
  for (const day of WEEK_DAYS) {
    if (state.weeklyRoutinePlan[day.id] === routine.id) {
      state.weeklyRoutinePlan[day.id] = '';
      state.weeklyRoutinePlanTime[day.id] = '';
      state.weeklyRoutinePlanUpdatedAt[day.id] = now;
    }
  }
  for (const exercise of routine.exercises) {
    state.deletedExercises = state.deletedExercises.filter((item) => item.id !== exercise.id);
    state.deletedExercises.push({ id: exercise.id, updatedAt: now });
  }
  const nextRoutine = state.routines.find((item) => !item.deletedAt);
  state.selectedRoutineId = nextRoutine.id;
  state.exercises = nextRoutine.exercises;
  if (persist()) {
    renderAll();
    showToast('Rutina eliminada; el historial anterior se conservó.');
  } else {
    delete routine.deletedAt;
    routine.updatedAt = previousUpdatedAt;
    state.deletedExercises = previousDeletedExercises;
    state.selectedRoutineId = previousSelectedRoutineId;
    state.weeklyRoutinePlan = previousWeeklyRoutinePlan;
    state.weeklyRoutinePlanTime = previousWeeklyRoutinePlanTime;
    state.weeklyRoutinePlanUpdatedAt = previousWeeklyRoutinePlanUpdatedAt;
    bindActiveRoutineExercises();
    renderAll();
  }
});
document.querySelector('#showExerciseForm').addEventListener('click', () => {
  if (routineActivitySession || !document.querySelector('#routineExercisesDisclosure').open) return;
  const form = document.querySelector('#exerciseForm');
  form.hidden = false;
  form.querySelector('[name="name"]').focus();
});
document.querySelector('#hideExerciseForm').addEventListener('click', () => {
  document.querySelector('#exerciseForm').hidden = true;
});

document.querySelector('#exerciseForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!document.querySelector('#routineExercisesDisclosure').open) return;
  if (routineActivitySession) {
    showToast('Cancelá la rutina en curso antes de modificar sus ejercicios.');
    return;
  }
  const data = new FormData(event.currentTarget);
  const exercise = {
    id: makeId('ex'),
    name: String(data.get('name')).trim(),
    description: String(data.get('description') || '').trim().slice(0, 500),
    category: data.get('category') === 'warmup' ? 'warmup' : 'effective',
    sets: Number(data.get('sets')),
    goal: Number(data.get('goal')),
    unit: String(data.get('unit')),
    restBetweenSets: Number(data.get('restBetweenSets')),
    restBetweenExercises: Number(data.get('restBetweenExercises')),
    updatedAt: new Date().toISOString(),
  };
  if (!exercise.name || !UNIT_LABELS[exercise.unit] || exercise.sets < 1 || exercise.sets > 20 || exercise.goal <= 0 || (exercise.unit === 'reps' && !Number.isInteger(exercise.goal)) || exercise.restBetweenSets < 0 || exercise.restBetweenSets > 3600 || exercise.restBetweenExercises < 0 || exercise.restBetweenExercises > 3600) {
    showToast('Revisá los datos del ejercicio.');
    return;
  }
  state.exercises.push(exercise);
  const routine = getActiveRoutine();
  if (routine) routine.updatedAt = exercise.updatedAt;
  state.deletedExercises = state.deletedExercises.filter((item) => item.id !== exercise.id);
  if (persist()) {
    event.currentTarget.reset();
    event.currentTarget.hidden = true;
    renderAll();
    showToast('Ejercicio agregado a tu rutina.');
  }
});

document.querySelector('#routineList').addEventListener('click', async (event) => {
  if (routineActivitySession && event.target.closest('.exercise-edit summary')) {
    event.preventDefault();
    showToast('Cancelá la rutina en curso antes de editar sus ejercicios.');
    return;
  }
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  if (routineActivitySession) {
    showToast('Cancelá la rutina en curso antes de quitar ejercicios.');
    return;
  }
  const exercise = state.exercises.find((item) => item.id === button.dataset.remove);
  if (!exercise || !(await confirmInApp({
    title: 'Quitar ejercicio',
    message: `¿Querés quitar "${exercise.name}" de la rutina? Los registros anteriores se conservan.`,
    confirmLabel: 'Quitar ejercicio',
    danger: true,
  }))) return;
  const now = new Date().toISOString();
  state.exercises = state.exercises.filter((item) => item.id !== button.dataset.remove);
  state.deletedExercises = state.deletedExercises.filter((item) => item.id !== exercise.id);
  state.deletedExercises.push({ id: exercise.id, updatedAt: now });
  const routine = getActiveRoutine();
  if (routine) routine.updatedAt = now;
  if (persist()) {
    renderAll();
    showToast('Ejercicio quitado. El historial se conservó.');
  }
});

document.querySelector('#routineList').addEventListener('submit', (event) => {
  const form = event.target.closest('[data-edit]');
  if (!form) return;
  event.preventDefault();
  if (routineActivitySession) {
    showToast('Cancelá la rutina en curso antes de editar sus ejercicios.');
    return;
  }
  const exercise = state.exercises.find((item) => item.id === form.dataset.edit);
  if (!exercise) return;
  const data = new FormData(form);
  const updated = {
    ...exercise,
    name: String(data.get('name')).trim(),
    description: String(data.get('description') || '').trim().slice(0, 500),
    category: data.get('category') === 'warmup' ? 'warmup' : 'effective',
    sets: Number(data.get('sets')),
    goal: Number(data.get('goal')),
    unit: String(data.get('unit')),
    restBetweenSets: Number(data.get('restBetweenSets')),
    restBetweenExercises: Number(data.get('restBetweenExercises')),
    updatedAt: new Date().toISOString(),
  };
  const hasHistory = getAllEntries().some((entry) => entry.exerciseId === exercise.id);
  if (hasHistory && updated.unit !== exercise.unit) {
    showToast('La unidad queda fija cuando hay registros. Agregá otro ejercicio para usar una unidad distinta.');
    return;
  }
  if (!updated.name || !UNIT_LABELS[updated.unit] || updated.sets < 1 || updated.sets > 20 || updated.goal <= 0 || (updated.unit === 'reps' && !Number.isInteger(updated.goal)) || updated.restBetweenSets < 0 || updated.restBetweenSets > 3600 || updated.restBetweenExercises < 0 || updated.restBetweenExercises > 3600) {
    showToast('Revisá los datos del ejercicio.');
    return;
  }
  Object.assign(exercise, updated);
  const routine = getActiveRoutine();
  if (routine) routine.updatedAt = updated.updatedAt;
  if (persist()) {
    renderAll();
    showToast('Objetivo actualizado.');
  }
});

document.querySelector('#routineList').addEventListener('input', (event) => {
  const input = event.target.closest('[data-exercise-id]');
  if (!input) return;
  const hasResults = [...document.querySelectorAll('[data-exercise-id]')].some((setInput) => setInput.value !== '');
  if (!hasResults) {
    if (activeWorkoutSession) {
      activeWorkoutSession = null;
      renderMascot();
    }
    return;
  }
  if (!activeWorkoutSession) {
    activeWorkoutSession = { startedAt: new Date().toISOString() };
    renderMascot();
    return;
  }
  renderFoxStatusCard(getFoxActivityContext(), { renderScene: false });
});

function saveWorkout() {
  if (routineActivitySession && routineActivitySession.phase !== 'completed') {
    showToast('Completá la secuencia o cancelala antes de guardar el entrenamiento.');
    return;
  }
  const entries = [];
  for (const input of document.querySelectorAll('[data-exercise-id]')) {
    if (input.value === '') continue;
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < 0) {
      showToast('Los resultados deben ser números iguales o mayores a cero.');
      return;
    }
    const exerciseId = input.dataset.exerciseId;
    const setNumber = input.dataset.set;
    const rpe = document.querySelector(`[data-rpe-exercise="${CSS.escape(exerciseId)}"][data-rpe-set="${setNumber}"]`)?.value || '';
    const exercise = state.exercises.find((item) => item.id === exerciseId);
    if (!exercise) continue;
    if (exercise.unit === 'reps' && !Number.isInteger(value)) {
      showToast('Las repeticiones se registran como números enteros.');
      return;
    }
    entries.push({
      exerciseId,
      exerciseName: exercise.name,
      category: exercise.category === 'warmup' ? 'warmup' : 'effective',
      set: Number(setNumber),
      value,
      unit: exercise.unit,
      rpe: rpe ? Number(rpe) : null,
      note: document.querySelector(`[data-note="${CSS.escape(exerciseId)}"]`)?.value.trim() || '',
    });
  }
  if (!entries.length) {
    showToast('Cargá al menos un resultado para guardar.');
    return;
  }
  const routine = getActiveRoutine();
  const savedRoutineSummary = routineActivitySession?.phase === 'completed'
    ? { finalRpe: routineActivitySession.finalRpe, rpeSummary: routineActivitySession.rpeSummary }
    : completedRoutineSummary;
  state.workouts.push({
    id: makeId('workout'),
    date: dateKey(),
    createdAt: new Date().toISOString(),
    routineId: routine?.id,
    routineName: routine?.name,
    finalRpe: savedRoutineSummary?.finalRpe ?? null,
    rpeSummary: savedRoutineSummary?.rpeSummary ?? null,
    entries,
  });
  if (persist()) {
    clearInterval(routineActivityTimer);
    routineActivityTimer = undefined;
    routineActivitySession = null;
    completedRoutineSummary = null;
    activeWorkoutSession = null;
    renderAll();
    navigate('historial');
    showToast(`${entries.length} series guardadas. ¡Buen trabajo!`);
  } else {
    state.workouts.pop();
  }
}

document.querySelector('#distanceManualForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const distanceKm = Number(values.get('distanceKm'));
  const durationMinutesValue = String(values.get('durationMinutes') || '').trim();
  const durationMinutes = durationMinutesValue ? Number(durationMinutesValue) : null;
  const type = document.querySelector('#distanceActivityType').value;
  if (!DISTANCE_ACTIVITY_LABELS[type]) {
    showToast('Elegí trote, caminata o ciclismo antes de guardar.');
    focusDistanceActivityType();
    return;
  }
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 10000) {
    showToast('Ingresá una distancia válida, mayor a cero y de hasta 10.000 km.');
    return;
  }
  if (durationMinutes !== null && (!Number.isFinite(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440)) {
    showToast('La duración opcional debe estar entre 1 y 1.440 minutos.');
    return;
  }
  if (saveDistanceActivity({
    type,
    distanceKm: roundDistanceKm(distanceKm),
    durationSeconds: durationMinutes === null ? null : roundMinutesToSeconds(durationMinutes),
    method: 'manual',
  })) form.reset();
});

const immersiveActivity = document.querySelector('#foxImmersiveActivity');
immersiveActivity.addEventListener('click', handleImmersiveStageClick);
window.addEventListener('resize', repositionImmersiveRouteGuidance, { passive: true });
document.querySelector('#distanceGpsStart').addEventListener('click', prepareDistanceGps);
const distanceActivityOptions = document.querySelector('#distanceActivityOptions');
distanceActivityOptions.addEventListener('click', handleDistanceActivityOptionClick);
distanceActivityOptions.addEventListener('keydown', handleDistanceActivityOptionKeydown);
document.querySelector('#distanceActivityType').addEventListener('change', () => {
  const hadPlannedRoute = mapDisplay.plannedPoints?.length > 0;
  renderDistanceTracker();
  if (hadPlannedRoute && !document.querySelector('#distancePlannedRoute').value) {
    setMapDisplay([], 'Elegí una ruta guardada para verla como referencia; también podés salir sin plan.');
  }
});
document.querySelector('#distanceBlockDistanceKm').addEventListener('change', (event) => {
  const input = event.currentTarget;
  const distanceKm = Number(input.value);
  if (!input.checkValidity() || !Number.isFinite(distanceKm) || distanceKm < 0.1 || distanceKm > 100) {
    showToast('Elegí una distancia de bloque entre 0,1 y 100 km.');
    input.focus();
    return;
  }
  const activityType = document.querySelector('#distanceActivityType').value;
  const previousProfile = state.profile;
  const settings = normalizeCardioBlockDistances(state.profile.cardioBlockDistanceKm);
  settings[activityType] = Number(distanceKm.toFixed(2));
  state.profile = {
    ...state.profile,
    cardioBlockDistanceKm: settings,
    updatedAt: new Date().toISOString(),
  };
  if (persist()) {
    renderDistanceTracker();
    showToast(`Bloques de ${distanceKm} km guardados para ${DISTANCE_ACTIVITY_LABELS[activityType].toLowerCase()}.`);
  } else {
    state.profile = previousProfile;
    renderDistanceTracker();
  }
});
document.querySelector('#distancePlannedRoute').addEventListener('change', (event) => {
  const route = state.plannedRoutes.find((item) => item.id === event.currentTarget.value);
  if (route) {
    setMapDisplay(
      [],
      `${route.name} · plan de referencia punteado; el GPS guardará tu recorrido real`,
      true,
      route.stops || [],
      route.points || [],
    );
  } else {
    setMapDisplay([], 'Elegí una ruta guardada para verla como referencia; también podés salir sin plan.');
  }
});
document.querySelector('#distanceGpsPause').addEventListener('click', pauseDistanceGps);
document.querySelector('#distanceGpsFinish').addEventListener('click', finishDistanceGps);
document.querySelector('#foxActivityPause').addEventListener('click', () => {
  if (distanceTracker) pauseDistanceGps();
  else pauseRoutineActivity();
});
document.querySelector('#foxActivityResume').addEventListener('click', () => {
  if (distanceTracker) startDistanceGps();
  else resumeRoutineActivity();
});
document.querySelector('#foxActivityFinish').addEventListener('click', finishDistanceGps);
document.querySelector('#foxRoutineStart').addEventListener('click', () => {
  if (distanceTracker) startDistanceGps();
  else startRoutinePreparation();
});
document.querySelector('#foxRoutineCompleteSet').addEventListener('click', completeRoutineSet);
document.querySelector('#foxRoutineSkip').addEventListener('click', skipRoutineExercise);
document.querySelector('#foxRoutineSkipRest').addEventListener('click', skipRoutineRest);
document.querySelector('#foxRoutineExtendRest').addEventListener('click', extendRoutineRest);
document.querySelector('#foxRoutineCancel').addEventListener('click', cancelRoutineActivity);
document.querySelector('#foxRoutineClose').addEventListener('click', closeCompletedRoutine);
document.querySelector('#foxRoutineSave').addEventListener('click', saveWorkout);
document.querySelector('#distanceGpsCancel').addEventListener('click', cancelDistanceActivity);

document.querySelector('#centerDistanceMap').addEventListener('click', () => {
  ensureDistanceMap();
  centerFoxLabMapOnLocation('distance', showToast);
});

document.querySelector('#centerRoutePlannerMap').addEventListener('click', () => {
  ensureRoutePlannerMap(handleRoutePlannerMapClick);
  centerFoxLabMapOnLocation('routePlanner', showToast);
});

document.querySelector('#routePlannerMode').addEventListener('change', (event) => {
  routePlanner.mode = event.currentTarget.value;
  routePlanner.points = [];
  routePlanner.routePoints = [];
  routePlanner.routeOptions = [];
  routePlanner.selectedRouteOption = 0;
  routePlanner.origin = null;
  routePlanner.waypoints = [];
  routePlanner.destination = null;
  routePlanner.loop = false;
  routePlanner.selecting = '';
  routePlanner.drawing = false;
  routePlanner.distanceKm = null;
  routePlanner.durationSeconds = null;
  routePlanner.status = routePlanner.mode === 'draw'
    ? 'Empezá a dibujar y marcá puntos sobre el mapa.'
    : 'Primero elegí el inicio; después tocá ese lugar en el mapa.';
  setRoutePlannerMapDisplay([], routePlanner.status);
  renderRoutePlanner();
});

document.querySelector('#routePlannerActivity').addEventListener('change', (event) => {
  routePlanner.activity = event.currentTarget.value;
  if (routePlanner.mode === 'streets') {
    routePlanner.routePoints = [];
    routePlanner.routeOptions = [];
    routePlanner.selectedRouteOption = 0;
    routePlanner.distanceKm = null;
    routePlanner.durationSeconds = null;
    routePlanner.status = 'Cambió la actividad. Volvé a calcular el recorrido.';
    setRoutePlannerMapDisplay([], 'Referencias elegidas · recalculá por calles', true, getStreetRouteMapMarkers());
    renderRoutePlanner();
  }
});

document.querySelector('#routePlannerStartDraw').addEventListener('click', () => {
  if (distanceTracker && !distanceTracker.paused) {
    showToast('Pausá el GPS antes de planificar otra ruta.');
    return;
  }
  routePlanner.drawing = !routePlanner.drawing;
  if (routePlanner.drawing && !routePlanner.points.length) {
    routePlanner.routePoints = [];
    routePlanner.distanceKm = null;
    routePlanner.durationSeconds = null;
    routePlanner.status = 'Tocá varios puntos del mapa para dibujar el recorrido.';
    setRoutePlannerMapDisplay([], 'Trazá tu ruta tocando varios puntos del mapa.');
  } else if (routePlanner.drawing) routePlanner.status = 'Seguí tocando puntos para completar el trazado.';
  else routePlanner.status = routePlanner.points.length > 1 ? 'Recorrido listo. Revisá el mapa y guardá la ruta.' : 'Marcá al menos dos puntos para crear la ruta.';
  renderRoutePlanner();
});

document.querySelector('#routePlannerUndo').addEventListener('click', () => {
  routePlanner.points.pop();
  routePlanner.routePoints = [...routePlanner.points];
  routePlanner.distanceKm = routePlanner.points.length > 1 ? measureRouteKm(routePlanner.points) : null;
  routePlanner.status = `${routePlanner.points.length} puntos en el trazado.`;
  setRoutePlannerMapDisplay(routePlanner.routePoints, 'Trazado libre · distancia aproximada');
  renderRoutePlanner();
});

function clearRoutePlanner() {
  routePlanner.points = [];
  routePlanner.routePoints = [];
  routePlanner.routeOptions = [];
  routePlanner.selectedRouteOption = 0;
  routePlanner.origin = null;
  routePlanner.waypoints = [];
  routePlanner.destination = null;
  routePlanner.loop = false;
  routePlanner.selecting = '';
  routePlanner.drawing = false;
  routePlanner.distanceKm = null;
  routePlanner.durationSeconds = null;
  routePlanner.status = routePlanner.mode === 'draw'
    ? 'Empezá a dibujar y marcá puntos sobre el mapa.'
    : 'Primero elegí el inicio; después tocá ese lugar en el mapa.';
  setRoutePlannerMapDisplay([], routePlanner.status);
  renderRoutePlanner();
}

document.querySelector('#routePlannerClear').addEventListener('click', clearRoutePlanner);
document.querySelector('#routePlannerClearStreet').addEventListener('click', clearRoutePlanner);

document.querySelector('#routePlannerSaveDraw').addEventListener('click', () => savePlannedRoute('draw'));
function requestRoutePlannerPoint(selection, prompt) {
  routePlanner.replacing = null;
  const canceling = routePlanner.selecting === selection;
  routePlanner.selecting = canceling ? '' : selection;
  routePlanner.status = canceling ? 'Selección cancelada. Podés seguir armando el recorrido.' : prompt;
  renderRoutePlanner();
}

document.querySelector('#routePlannerChooseOrigin').addEventListener('click', () => {
  requestRoutePlannerPoint('origin', 'Tocá en el mapa el punto donde querés empezar.');
});
document.querySelector('#routePlannerAddWaypoint').addEventListener('click', () => {
requestRoutePlannerPoint('waypoint', 'Tocá en el mapa dónde querés agregar un punto de referencia.');
});
document.querySelector('#routePlannerUndoWaypoint').addEventListener('click', () => {
  routePlanner.waypoints.pop();
  routePlanner.routePoints = [];
  routePlanner.routeOptions = [];
  routePlanner.distanceKm = null;
  routePlanner.durationSeconds = null;
  routePlanner.status = routePlanner.waypoints.length
    ? `Se quitó la última referencia. Quedan ${routePlanner.waypoints.length}.`
    : 'Se quitó la última referencia.';
  if (routePlanner.selecting === 'waypoint') routePlanner.status += ' Tocá el mapa para seguir agregando.';
  setRoutePlannerMapDisplay([], 'Referencias elegidas · recalculá por calles', true, getStreetRouteMapMarkers());
  renderRoutePlanner();
});
document.querySelector('#routePlannerChooseDestination').addEventListener('click', () => {
  requestRoutePlannerPoint('destination', 'Tocá en el mapa el punto donde querés terminar.');
});
document.querySelector('#routePlannerLoop').addEventListener('change', (event) => {
  routePlanner.loop = event.currentTarget.checked;
  if (routePlanner.loop && routePlanner.destination) {
    routePlanner.waypoints.push(routePlanner.destination);
    routePlanner.destination = null;
  }
  routePlanner.routePoints = [];
  routePlanner.routeOptions = [];
  routePlanner.distanceKm = null;
  routePlanner.durationSeconds = null;
  routePlanner.status = routePlanner.loop
    ? routePlanner.waypoints.length
      ? 'Recorrido cerrado. Pasará por los puntos de referencia elegidos y volverá al inicio.'
      : 'Recorrido cerrado. Agregá al menos un punto de referencia antes de calcular.'
    : 'Recorrido abierto. Elegí un destino para calcular.';
  setRoutePlannerMapDisplay([], routePlanner.status, true, getStreetRouteMapMarkers());
  renderRoutePlanner();
});
document.querySelector('#routePlannerCalculate').addEventListener('click', calculateStreetRoute);
document.querySelector('#routePlannerOptions').addEventListener('click', (event) => {
  const optionButton = event.target.closest('[data-route-option-index]');
  if (!optionButton) return;
  const index = Number(optionButton.dataset.routeOptionIndex);
  const option = routePlanner.routeOptions[index];
  if (!option) return;
  routePlanner.selectedRouteOption = index;
  routePlanner.routePoints = option.points;
  routePlanner.distanceKm = option.distanceKm;
  routePlanner.durationSeconds = option.durationSeconds;
  routePlanner.status = `Ruta ${index + 1} seleccionada. Revisá las condiciones del camino antes de salir.`;
  setRoutePlannerMapDisplay(option.points, `Ruta ${index + 1} por calles · ${DISTANCE_ACTIVITY_LABELS[routePlanner.activity]}`, true, getStreetRouteMapMarkers());
  renderRoutePlanner();
});
document.querySelector('#routePlannerSaveStreets').addEventListener('click', () => savePlannedRoute('streets'));

// ---------- Edición de rutas guardadas ----------
// Editar cambia la ruta hacia adelante. Las actividades ya hechas no se tocan: guardan su propia distancia GPS
// y, para el plan punteado del historial, la ruta conserva sus versiones anteriores (ver planned-route-edit.js).

function invalidateStreetRoute(status) {
  routePlanner.routePoints = [];
  routePlanner.routeOptions = [];
  routePlanner.selectedRouteOption = 0;
  routePlanner.distanceKm = null;
  routePlanner.durationSeconds = null;
  routePlanner.status = status;
  setRoutePlannerMapDisplay([], 'Puntos elegidos · recalculá por calles', true, getStreetRouteMapMarkers());
  renderRoutePlanner();
}

function exitRouteEditing() {
  routePlanner.editingId = null;
  routePlanner.replacing = null;
  document.querySelector('#plannedRouteName').value = '';
  document.querySelector('#routePlannerActivityScope').value = 'activity';
  clearRoutePlanner();
}

function startEditingPlannedRoute(routeId) {
  if (distanceTracker || distanceCompletion) {
    showToast('Terminá y guardá la salida en curso antes de editar una ruta.');
    return;
  }
  const route = state.plannedRoutes.find((item) => item.id === routeId);
  if (!route) return;
  const isStreets = route.mode === 'streets';
  const points = (route.points || []).map((point) => [...point]);
  Object.assign(routePlanner, {
    mode: isStreets ? 'streets' : 'draw',
    activity: route.activity,
    editingId: route.id,
    replacing: null,
    selecting: '',
    drawing: false,
    loading: false,
    ...(isStreets ? getPlannerStateFromRoute(route) : { origin: null, waypoints: [], destination: null, loop: false }),
    points: isStreets ? [] : points,
    routePoints: points,
    routeOptions: isStreets
      ? [{ points, distanceKm: route.distanceKm, durationSeconds: route.durationSeconds ?? null, instructions: route.instructions || [] }]
      : [],
    selectedRouteOption: 0,
    distanceKm: route.distanceKm,
    durationSeconds: route.durationSeconds ?? null,
    status: isStreets
      ? `Editando “${route.name}”. Mové, quitá o sumá puntos y tocá “Recalcular ruta”. Tus actividades anteriores no cambian.`
      : `Editando “${route.name}”. Deshacé puntos o seguí dibujando. Tus actividades anteriores no cambian.`,
  });
  document.querySelector('#plannedRouteName').value = route.name;
  document.querySelector('#routePlannerActivity').value = route.activity;
  document.querySelector('#routePlannerActivityScope').value = route.activityScope === 'any' ? 'any' : 'activity';
  document.querySelector('#routePlannerMode').value = routePlanner.mode;
  const showEditedRoute = () => setRoutePlannerMapDisplay(
    points,
    `Editando ${route.name} · ${formatDistance(route.distanceKm)}`,
    true,
    isStreets ? getStreetRouteMapMarkers() : [],
  );
  showEditedRoute();
  renderRoutePlanner();
  navigate('rutas', { keepScroll: true });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    showEditedRoute();
    document.querySelector('#routePlannerPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

function updatePlannedRoute(mode, name) {
  const index = state.plannedRoutes.findIndex((item) => item.id === routePlanner.editingId);
  if (index === -1) {
    showToast('Esa ruta ya no existe.');
    exitRouteEditing();
    return;
  }
  const previous = state.plannedRoutes[index];
  const updated = commitRouteEdit(previous, {
    name,
    mode,
    activity: routePlanner.activity,
    activityScope: document.querySelector('#routePlannerActivityScope').value === 'any' ? 'any' : 'activity',
    points: routePlanner.routePoints,
    distanceKm: routePlanner.distanceKm,
    durationSeconds: routePlanner.durationSeconds,
    stops: mode === 'streets' ? getStreetRouteLocations() : [],
    instructions: mode === 'streets' ? routePlanner.routeOptions[routePlanner.selectedRouteOption]?.instructions || [] : [],
  }, state.distanceActivities, new Date().toISOString());
  state.plannedRoutes[index] = updated;
  if (!persist()) {
    state.plannedRoutes[index] = previous;
    return;
  }
  exitRouteEditing();
  renderAll();
  setRoutePlannerMapDisplay(updated.points, `${updated.name} · ${formatDistance(updated.distanceKm)}`, true, updated.stops || []);
  showToast('Ruta actualizada. Tus actividades anteriores conservan su distancia y su plan.');
}

document.querySelector('#routeEditCancel').addEventListener('click', () => {
  exitRouteEditing();
  showToast('Edición cancelada. La ruta quedó como estaba.');
});

document.querySelector('#routePlannerStops').addEventListener('click', (event) => {
  const button = event.target.closest('[data-stop-action]');
  if (!button || button.disabled || routePlanner.loading) return;
  const { stopKind: kind, stopAction: action } = button.dataset;
  const index = Number(button.dataset.stopIndex);
  if (action === 'move') {
    const cancel = routePlanner.replacing?.kind === kind && routePlanner.replacing.index === index;
    routePlanner.replacing = cancel ? null : { kind, index };
    routePlanner.selecting = cancel ? '' : kind;
    const target = kind === 'origin' ? 'el inicio' : kind === 'destination' ? 'el destino' : `la referencia ${index + 1}`;
    routePlanner.status = cancel
      ? 'Selección cancelada. Podés seguir armando el recorrido.'
      : `Tocá en el mapa el nuevo lugar para ${target}.`;
    renderRoutePlanner();
    return;
  }
  if (kind !== 'waypoint') return;
  if (routePlanner.replacing) {
    routePlanner.replacing = null;
    routePlanner.selecting = '';
  }
  if (action === 'remove') {
    routePlanner.waypoints = removeWaypoint(routePlanner.waypoints, index);
    invalidateStreetRoute(`Se quitó la referencia ${index + 1}. Recalculá la ruta para actualizar el recorrido.`);
  } else if (action === 'up' || action === 'down') {
    routePlanner.waypoints = moveWaypoint(routePlanner.waypoints, index, action === 'up' ? -1 : 1);
    invalidateStreetRoute('Se cambió el orden de las referencias. Recalculá la ruta para actualizar el recorrido.');
  }
});

document.querySelector('#plannedRouteList').addEventListener('click', async (event) => {
  const editButton = event.target.closest('[data-edit-planned-route]');
  if (editButton) {
    startEditingPlannedRoute(editButton.dataset.editPlannedRoute);
    return;
  }
  const viewButton = event.target.closest('[data-show-planned-route]');
  if (viewButton) {
    const route = state.plannedRoutes.find((item) => item.id === viewButton.dataset.showPlannedRoute);
    if (!route) return;
    const showRouteOnPlannerMap = () => setRoutePlannerMapDisplay(route.points, `${route.name} · ${formatDistance(route.distanceKm)}`, true, route.stops || []);
    showRouteOnPlannerMap();
    navigate('rutas', { keepScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      showRouteOnPlannerMap();
      document.querySelector('#routePlannerMap')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
    return;
  }
  const removeButton = event.target.closest('[data-remove-planned-route]');
  if (!removeButton) return;
  const route = state.plannedRoutes.find((item) => item.id === removeButton.dataset.removePlannedRoute);
  if (!route || !(await confirmInApp({
    title: 'Quitar ruta planificada',
    message: `Se va a borrar del dispositivo el plan “${route.name}”.`,
    confirmLabel: 'Quitar ruta',
    danger: true,
  }))) return;
  state.plannedRoutes = state.plannedRoutes.filter((item) => item.id !== route.id);
  if (routePlanner.editingId === route.id) exitRouteEditing();
  if (persist()) renderAll();
});

document.querySelector('#distanceHistory').addEventListener('click', async (event) => {
  const detailButton = event.target.closest('[data-show-activity-detail]');
  if (detailButton) {
    openCardioActivityDetail(detailButton.dataset.showActivityDetail, detailButton);
    return;
  }
  const viewButton = event.target.closest('[data-show-activity-route]');
  if (viewButton) {
    const activity = state.distanceActivities.find((item) => item.id === viewButton.dataset.showActivityRoute);
    if (!activity) return;
    const plannedRoute = resolveRouteVersionAt(state.plannedRoutes.find((route) => route.id === activity.plannedRouteId), activity.createdAt);
    setMapDisplay(
      activity.route,
      `${DISTANCE_ACTIVITY_LABELS[activity.type] || 'Actividad'} · ${formatDistance(activity.distanceKm)} · recorrido GPS real`,
      true,
      plannedRoute?.stops || [],
      plannedRoute?.points || [],
    );
    navigate('rutina');
    return;
  }
  const button = event.target.closest('[data-remove-distance]');
  if (!button) return;
  const activity = state.distanceActivities.find((item) => item.id === button.dataset.removeDistance);
  if (!activity || !(await confirmInApp({
    title: 'Quitar actividad',
    message: 'Se va a quitar este registro de distancia y borrar la ruta guardada en este dispositivo.',
    confirmLabel: 'Quitar registro',
    danger: true,
  }))) return;
  const previousUpdatedAt = activity.updatedAt;
  const previousDeletedAt = activity.deletedAt;
  const previousRoute = activity.route;
  const previousRouteSamples = activity.routeSamples;
  const now = new Date().toISOString();
  activity.deletedAt = now;
  delete activity.route;
  delete activity.routeSamples;
  activity.updatedAt = now;
  if (persist()) renderAll();
  else {
    activity.updatedAt = previousUpdatedAt;
    if (previousDeletedAt === undefined) delete activity.deletedAt;
    else activity.deletedAt = previousDeletedAt;
    if (previousRoute !== undefined) activity.route = previousRoute;
    if (previousRouteSamples !== undefined) activity.routeSamples = previousRouteSamples;
  }
});

const foxStatusScene = document.querySelector('#foxStatusScene');
foxStatusScene.addEventListener('click', () => {
  const activityId = foxStatusScene.dataset.cardioActivityId;
  if (activityId) openCardioActivityDetail(activityId, foxStatusScene);
});
foxStatusScene.addEventListener('keydown', (event) => {
  if (!['Enter', ' '].includes(event.key)) return;
  const activityId = foxStatusScene.dataset.cardioActivityId;
  if (!activityId) return;
  event.preventDefault();
  openCardioActivityDetail(activityId, foxStatusScene);
});

document.querySelector('#cardioDetailClose').addEventListener('click', closeCardioActivityDetail);
document.querySelector('#cardioDetailOverlay').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) closeCardioActivityDetail();
});
document.querySelector('#cardioDetailOverlay').addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeCardioActivityDetail();
    return;
  }
  if (event.key !== 'Tab') return;
  const overlay = event.currentTarget;
  const focusable = [...overlay.querySelectorAll('button:not(:disabled):not([hidden]), input:not(:disabled):not([hidden]), select:not(:disabled):not([hidden]), textarea:not(:disabled):not([hidden]), [tabindex]:not([tabindex="-1"])')]
    .filter((element) => element.getClientRects().length > 0);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
document.querySelector('#cardioDetailRpeSlider').addEventListener('input', (event) => {
  cardioDetailRpeDraft = Number(event.currentTarget.value);
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity) return;
  if (cardioDetailMode === 'manual') activity.cardioRpeOverride = true;
  document.querySelector('#cardioDetailRpeBadge').textContent = `RPE ${cardioDetailRpeDraft} · ${CARDIO_EFFORT_LABELS[cardioDetailRpeDraft]}`;
  renderCardioDetailScene(activity, cardioDetailRpeDraft);
  renderCardioDetailSplits(activity, cardioDetailRpeDraft);
  renderCardioDetailMap(activity, cardioDetailRpeDraft, cardioDetailMode);
});
document.querySelector('#cardioDetailRpeSlider').addEventListener('change', (event) => {
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity) return;
  const changes = { rpe: Number(event.currentTarget.value) };
  if (cardioDetailMode === 'manual') changes.cardioRpeOverride = true;
  if (!persistCardioDetailChanges(changes)) {
    cardioDetailRpeDraft = getCardioActivityRpe(activity);
    renderCardioActivityDetail();
  }
});
document.querySelector('#cardioDetailModeAuto').addEventListener('click', () => {
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity || cardioDetailMode === 'auto') return;
  const rpe = cardioDetailRpeDraft || getCardioActivityRpe(activity);
  if (!persistCardioDetailChanges({ cardioRpeMode: 'auto', rpe })) return;
  cardioDetailMode = 'auto';
  renderCardioActivityDetail();
});
document.querySelector('#cardioDetailModeManual').addEventListener('click', () => {
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity || cardioDetailMode === 'manual') return;
  const calculation = calculateCardioBlocksRpe(activity.cardioBlocks || []);
  const rpe = calculation.value && !activity.cardioRpeOverride
    ? calculation.value
    : cardioDetailRpeDraft || getCardioActivityRpe(activity);
  if (!persistCardioDetailChanges({ cardioRpeMode: 'manual', rpe })) return;
  cardioDetailMode = 'manual';
  cardioDetailRpeDraft = rpe;
  renderCardioActivityDetail();
});
document.querySelector('#cardioDetailBlockForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const distanceKm = Number(values.get('distanceKm'));
  const durationMinutes = Number(values.get('durationMinutes'));
  const rpe = Number(values.get('rpe'));
  const label = String(values.get('label') || '').trim().slice(0, 40);
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 1000
    || !Number.isFinite(durationMinutes) || durationMinutes <= 0 || durationMinutes > 1440
    || !Number.isInteger(rpe) || rpe < 1 || rpe > 10) {
    showToast('Revisá la distancia, duración y RPE del bloque.');
    return;
  }
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  if (!activity) return;
  const blocks = Array.isArray(activity.cardioBlocks) ? [...activity.cardioBlocks] : [];
  const editedId = form.dataset.editId;
  const block = {
    id: editedId || makeId('cardio-block'),
    label: label || `Bloque ${editedId ? blocks.findIndex((item) => item.id === editedId) + 1 : blocks.length + 1}`,
    distanceKm,
    durationSeconds: roundMinutesToSeconds(durationMinutes),
    rpe,
    isWarmup: values.get('isWarmup') === 'on',
  };
  if (editedId) {
    const index = blocks.findIndex((item) => item.id === editedId);
    if (index < 0) return;
    blocks[index] = block;
  } else blocks.push(block);
  const calculation = calculateCardioBlocksRpe(blocks);
  const changes = {
    cardioBlocks: blocks,
    cardioRpeMode: 'manual',
    cardioRpeOverride: false,
    ...(calculation.value ? { rpe: calculation.value } : {}),
  };
  if (!persistCardioDetailChanges(changes)) return;
  cardioDetailMode = 'manual';
  cardioDetailRpeDraft = calculation.value || cardioDetailRpeDraft || getCardioActivityRpe(activity);
  form.reset();
  delete form.dataset.editId;
  form.querySelector('[type="submit"]').textContent = 'Guardar bloque';
  document.querySelector('#cardioDetailCancelBlockEdit').hidden = true;
  renderCardioActivityDetail();
});
document.querySelector('#cardioDetailCancelBlockEdit').addEventListener('click', () => {
  const form = document.querySelector('#cardioDetailBlockForm');
  form.reset();
  delete form.dataset.editId;
  form.querySelector('[type="submit"]').textContent = 'Guardar bloque';
  document.querySelector('#cardioDetailCancelBlockEdit').hidden = true;
});
document.querySelector('#cardioDetailSplits').addEventListener('click', async (event) => {
  const editButton = event.target.closest('[data-edit-cardio-block]');
  const removeButton = event.target.closest('[data-remove-cardio-block]');
  if (!editButton && !removeButton) return;
  const activity = state.distanceActivities.find((item) => item.id === cardioDetailActivityId);
  const block = activity?.cardioBlocks?.find((item) => item.id === (editButton?.dataset.editCardioBlock || removeButton?.dataset.removeCardioBlock));
  if (!activity || !block) return;
  if (editButton) {
    const form = document.querySelector('#cardioDetailBlockForm');
    form.dataset.editId = block.id;
    form.elements.label.value = block.label || '';
    form.elements.distanceKm.value = String(block.distanceKm);
    form.elements.durationMinutes.value = String(Number(block.durationSeconds) / 60);
    form.elements.rpe.value = String(block.rpe);
    form.elements.isWarmup.checked = Boolean(block.isWarmup);
    form.querySelector('[type="submit"]').textContent = 'Actualizar bloque';
    document.querySelector('#cardioDetailCancelBlockEdit').hidden = false;
    form.elements.label.focus();
    return;
  }
  if (!(await confirmInApp({
    title: 'Quitar bloque',
    message: `Se va a quitar “${block.label || 'este bloque'}” del desglose.`,
    confirmLabel: 'Quitar bloque',
    danger: true,
  }))) return;
  if (cardioDetailActivityId !== activity.id) return;
  const blocks = activity.cardioBlocks.filter((item) => item.id !== block.id);
  const calculation = calculateCardioBlocksRpe(blocks);
  const changes = {
    cardioBlocks: blocks,
    cardioRpeMode: 'manual',
    cardioRpeOverride: false,
    ...(calculation.value ? { rpe: calculation.value } : {}),
  };
  if (!persistCardioDetailChanges(changes)) return;
  cardioDetailMode = 'manual';
  cardioDetailRpeDraft = calculation.value || getCardioActivityRpe(activity);
  renderCardioActivityDetail();
});

document.querySelector('#historyExercise').addEventListener('change', renderExerciseChart);

const hydrationPanel = document.querySelector('#hydrationPanel');
hydrationPanel.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('[data-water-add]');
  if (!button || !hydrationPanel.contains(button)) return;
  addWaterEntry(Number(button.dataset.waterAdd));
});

hydrationPanel.addEventListener('submit', (event) => {
  if (!(event.target instanceof HTMLFormElement) || event.target.id !== 'waterLogForm') return;
  event.preventDefault();
  addWaterEntry(Number(new FormData(event.target).get('amountMl')));
});

document.querySelector('#waterTodayEntries').addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-water]');
  if (!button) return;
  const entry = state.waterEntries.find((item) => item.id === button.dataset.removeWater);
  if (!entry) return;
  const previousUpdatedAt = entry.updatedAt;
  const previousDeletedAt = entry.deletedAt;
  const now = new Date().toISOString();
  entry.deletedAt = now;
  entry.updatedAt = now;
  if (persist()) {
    renderHydration();
    renderMascot();
  }
  else {
    entry.updatedAt = previousUpdatedAt;
    if (previousDeletedAt === undefined) delete entry.deletedAt;
    else entry.deletedAt = previousDeletedAt;
  }
});

document.querySelector('#waterSettingsForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const targetValue = String(values.get('targetMl') || '').trim();
  const target = targetValue ? Number(targetValue) : '';
  const bottleSize = Number(values.get('bottleMl'));
  if (target !== '' && (!Number.isInteger(target) || target < 1 || target > 10000)) {
    showToast('El objetivo personal debe ser un número entero entre 1 y 10.000 ml, o quedar vacío.');
    return;
  }
  if (!Number.isInteger(bottleSize) || bottleSize < 100 || bottleSize > 5000) {
    showToast('La capacidad de botella debe estar entre 100 y 5.000 ml.');
    return;
  }
  const previousProfile = state.profile;
  state.profile = {
    ...state.profile,
    waterTargetMl: target,
    waterBottleMl: bottleSize,
    updatedAt: new Date().toISOString(),
  };
  if (persist()) {
    renderHydration();
    showToast('Preferencias de agua guardadas.');
  } else state.profile = previousProfile;
});

document.querySelector('#sleepForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const bedTime = String(values.get('bedTime') || '').trim();
  const wakeTime = String(values.get('wakeTime') || '').trim();
  const hours = Number(values.get('sleepHours'));
  const minutes = Number(values.get('sleepMinutes'));
  if ((bedTime && parseClockTime(bedTime) === null) || (wakeTime && parseClockTime(wakeTime) === null)) {
    showToast('Las horas opcionales deben tener formato HH:MM, entre 00:00 y 23:59.');
    return;
  }
  if (!Number.isInteger(hours) || hours < 0 || hours > 24 || !Number.isInteger(minutes) || minutes < 0 || minutes > 59) {
    showToast('Ingresá horas entre 0 y 24 y minutos entre 0 y 59.');
    return;
  }
  const durationMinutes = calculateSleepDurationMinutes(hours, minutes);
  if (durationMinutes < 1 || durationMinutes > 1440) {
    showToast('Ingresá una duración de sueño válida.');
    return;
  }

  const wakeDate = dateKey();
  const recordIndex = state.sleepRecords.findIndex((record) => record.wakeDate === wakeDate);
  const previous = recordIndex >= 0 ? state.sleepRecords[recordIndex] : null;
  const now = new Date().toISOString();
  const record = {
    id: previous?.id || `sleep-${wakeDate}`,
    wakeDate,
    bedTime,
    wakeTime,
    durationMinutes,
    source: 'Samsung Health',
    createdAt: previous?.createdAt || now,
    updatedAt: now,
  };
  if (recordIndex >= 0) state.sleepRecords[recordIndex] = record;
  else state.sleepRecords.push(record);
  if (persist()) {
    form.dataset.loadedRecord = '';
    renderSleep();
    renderMascot();
    showToast('Registro de sueño guardado.');
  } else if (recordIndex >= 0) state.sleepRecords[recordIndex] = previous;
  else state.sleepRecords.pop();
});

document.querySelector('#sleep-history-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-select-sleep-day]');
  if (!button) return;
  document.querySelector('#sleep-history-grid').dataset.selectedDate = button.dataset.selectSleepDay;
  renderSleep();
});

for (const fieldName of ['bedTime', 'wakeTime', 'sleepHours', 'sleepMinutes']) {
  document.querySelector(`#sleepForm [name="${fieldName}"]`).addEventListener('input', renderSleep);
}

document.querySelector('#sleepHistory').addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-sleep]');
  if (!button) return;
  const record = state.sleepRecords.find((item) => item.id === button.dataset.removeSleep);
  if (!record) return;
  const previousUpdatedAt = record.updatedAt;
  const previousDeletedAt = record.deletedAt;
  const now = new Date().toISOString();
  record.deletedAt = now;
  record.updatedAt = now;
  if (persist()) {
    renderSleep();
    renderMascot();
  }
  else {
    record.updatedAt = previousUpdatedAt;
    if (previousDeletedAt === undefined) delete record.deletedAt;
    else record.deletedAt = previousDeletedAt;
  }
});

document.querySelector('#weightForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const weight = Number(new FormData(event.currentTarget).get('weight'));
  if (!Number.isFinite(weight) || weight < 1 || weight > 500) {
    showToast('Ingresá un peso válido en kg.');
    return;
  }
  state.measurements.push({ id: makeId('measurement'), date: dateKey(), value: weight, updatedAt: new Date().toISOString() });
  if (persist()) {
    event.currentTarget.reset();
    renderHistory();
    showToast('Medición registrada.');
  } else state.measurements.pop();
});

document.querySelector('#profileOnboardingForm').addEventListener('input', () => {
  readProfileOnboardingDraft();
  document.querySelector('#profileOnboardingError').hidden = true;
  renderProfileOnboardingStep();
});
document.querySelector('#profileOnboardingForm').addEventListener('change', () => {
  readProfileOnboardingDraft();
  document.querySelector('#profileOnboardingError').hidden = true;
  renderProfileOnboardingStep();
});
document.querySelector('#profileOnboardingForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if (profileOnboardingStep < 4) {
    readProfileOnboardingDraft();
    if (!validateProfileOnboardingStep(profileOnboardingStep)) return;
    profileOnboardingStep++;
    renderProfileOnboardingStep();
    focusProfileOnboardingStep();
  } else saveProfileOnboarding();
});
document.querySelector('#profileOnboardingNext').addEventListener('click', () => {
  readProfileOnboardingDraft();
  if (!validateProfileOnboardingStep(profileOnboardingStep)) return;
  if (profileOnboardingStep < 4) {
    profileOnboardingStep++;
    renderProfileOnboardingStep();
    focusProfileOnboardingStep();
  } else saveProfileOnboarding();
});
document.querySelector('#profileOnboardingBack').addEventListener('click', () => {
  readProfileOnboardingDraft();
  profileOnboardingStep = Math.max(1, profileOnboardingStep - 1);
  document.querySelector('#profileOnboardingError').hidden = true;
  renderProfileOnboardingStep();
  focusProfileOnboardingStep();
});
document.querySelector('#profileOnboardingSkip').addEventListener('click', () => saveProfileOnboarding({ skip: true }));

document.querySelector('#profileForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const values = new FormData(event.currentTarget);
  const optionalNumber = (name) => {
    const value = String(values.get(name) || '').trim();
    return value === '' ? '' : Number(value);
  };
  const age = optionalNumber('age');
  const height = optionalNumber('height');
  const daysPerWeek = optionalNumber('daysPerWeek');
  const sleepReferenceHours = optionalNumber('sleepReferenceHours');
  const activityLevel = String(values.get('activityLevel') || '');
  const goal = String(values.get('goal') || '');
  const foxEnvironment = String(values.get('foxEnvironment') || '');
  const name = String(values.get('name') || '').trim().slice(0, 60);
  const foxName = String(values.get('foxName') || '').trim().slice(0, 40);
  if (age !== '' && (!Number.isInteger(age) || age < 13 || age > 100)) {
    showToast('Ingresá una edad entre 13 y 100 años, o dejala vacía.');
    return;
  }
  if (height !== '' && (!Number.isFinite(height) || height < 80 || height > 250)) {
    showToast('Ingresá una altura entre 80 y 250 cm, o dejala vacía.');
    return;
  }
  if (daysPerWeek !== '' && (!Number.isInteger(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7)) {
    showToast('Elegí entre 1 y 7 días por semana, o dejalo sin definir.');
    return;
  }
  if (sleepReferenceHours !== '' && (!Number.isFinite(sleepReferenceHours) || sleepReferenceHours < 1 || sleepReferenceHours > 24)) {
    showToast('Ingresá entre 1 y 24 horas, o dejalo en blanco.');
    return;
  }
  if (activityLevel && !PROFILE_ACTIVITY_LEVELS[activityLevel]) {
    showToast('Elegí un nivel de actividad disponible.');
    return;
  }
  if (goal && !PROFILE_GOALS[goal]) {
    showToast('Elegí una prioridad disponible.');
    return;
  }
  if (!FOX_ENVIRONMENTS[foxEnvironment]) {
    showToast('Elegí un entorno disponible para el dibujo del zorro.');
    return;
  }
  const previous = { ...state.profile };
  state.profile = {
    ...state.profile,
    name,
    foxName,
    age: normalizeOptionalProfileNumber(age, 13, 100, true),
    height: normalizeOptionalProfileNumber(height, 80, 250),
    activityLevel,
    goal,
    daysPerWeek: normalizeOptionalProfileNumber(daysPerWeek, 1, 7, true),
    sleepReferenceHours: normalizeOptionalProfileNumber(sleepReferenceHours, 1, 24),
    foxEnvironment,
    updatedAt: new Date().toISOString(),
  };
  if (persist()) {
    renderAll();
    showToast('Perfil guardado.');
  } else state.profile = previous;
});

document.querySelector('#deleteData').addEventListener('click', async () => {
  const localOwnerUid = localStorage.getItem(LOCAL_OWNER_KEY);
  if (cloudUser && !navigator.onLine) {
    showToast('Conectate a internet para borrar también la copia de Firebase.');
    return;
  }
  if (!cloudUser && localOwnerUid) {
    showToast('Iniciá sesión y conectate para borrar también la copia de Firebase.');
    navigate('perfil');
    return;
  }
  if (!(await confirmInApp({
    title: 'Borrar todos tus datos',
    message: 'Se eliminarán las rutinas, la planificación semanal, los entrenamientos, recorridos, mediciones, perfil, calendario, ingredientes y preparaciones de este dispositivo y de Firebase. La app quedará vacía, sin datos de ejemplo. Esta acción no se puede deshacer.',
    confirmLabel: 'Borrar todos los datos',
    danger: true,
  }))) return;
  clearDistanceTracker();
  const previous = state;
  const button = document.querySelector('#deleteData');
  button.disabled = true;
  let cloudDeleted = false;
  try {
    if (cloudUser) {
      const { deleteUserData } = await loadFirebaseApi();
      state.generation = await deleteUserData(cloudUser.uid);
      cloudDeleted = true;
    }
    state = createDefaultState();
    if (cloudDeleted) state.generation = previous.generation + 1;
    if (persist({ syncCloud: false })) {
      renderAll();
      showToast(cloudUser ? 'Se borraron tus datos locales y sincronizados.' : 'Se borraron los datos de este dispositivo.');
    } else {
      state = previous;
      if (cloudDeleted) {
        state.generation = previous.generation;
        throw new Error('Los datos se borraron de Firebase, pero no se pudo guardar el reinicio local. Volvé a sincronizar para aplicar el borrado en este dispositivo.');
      }
    }
  } catch (error) {
    if (cloudDeleted) {
      state = createDefaultState();
      state.generation = previous.generation + 1;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        localRevision += 1;
        renderAll();
      } catch (localError) {
        showAlert(`Firebase borró los datos, pero no se pudo actualizar esta copia local: ${localError.message}. Iniciá sesión y sincronizá para aplicar el borrado.`);
      }
      if (!storageWarning) showAlert(`Los datos remotos se borraron. No se pudo confirmar el cierre local: ${error.message}. Sincronizá para actualizar esta copia.`);
    } else {
      state = previous;
      showAlert(`No se pudo completar el borrado en Firebase: ${error.message}. Tus datos locales no se eliminaron.`);
    }
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#indoorAlternative').addEventListener('click', () => {
  document.querySelector('#weatherChoiceFeedback').textContent = 'Listo: elegiste una alternativa bajo techo para hoy.';
  setMascotAction('indoor');
});
document.querySelector('#alternateTime').addEventListener('change', (event) => {
  const field = event.currentTarget;
  const value = field.value.trim();
  if (value && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    showFieldValidation(field, 'Usá el formato de 24 horas HH:MM.');
    document.querySelector('#weatherChoiceFeedback').textContent = '';
    return;
  }
  clearFieldValidation(field);
  document.querySelector('#weatherChoiceFeedback').textContent = value ? `Horario alternativo para hoy: ${value}.` : '';
});

function weatherDescription(code) {
  if (code === 0) return ['Despejado', '☀'];
  if ([1, 2].includes(code)) return ['Parcialmente nublado', '⛅'];
  if (code === 3) return ['Nublado', '☁'];
  if ([45, 48].includes(code)) return ['Niebla', '〰'];
  if ([51, 53, 55, 56, 57].includes(code)) return ['Llovizna', '☂'];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ['Lluvia', '☂'];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ['Nieve', '❄'];
  if ([95, 96, 99].includes(code)) return ['Tormenta', '⚡'];
  return ['Condiciones variables', '☼'];
}

async function fetchWeather({ name, latitude, longitude, requestId }) {
  const result = document.querySelector('#weatherResult');
  if (requestId !== weatherRequestId) return;
  foxWeather = 'temperate';
  foxForecast = null;
  renderMascot();
  updateHydrationScene();
  result.innerHTML = '<div class="weather-empty" role="status">Consultando el pronóstico…</div>';
  if (weatherController) weatherController.abort();
  const controller = new AbortController();
  weatherController = controller;
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
      daily: 'precipitation_probability_max',
      forecast_days: '1',
      timezone: 'auto',
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal });
    if (!response.ok) throw new Error(`El servicio respondió con estado ${response.status}.`);
    const data = await response.json();
    if (!data.current || !data.daily) throw new Error('El servicio no devolvió un pronóstico completo.');
    if (requestId !== weatherRequestId) return;
    const [description, symbol] = weatherDescription(data.current.weather_code);
    const temperature = Number(data.current.temperature_2m);
    if (!Number.isFinite(temperature)) throw new Error('El servicio no devolvió una temperatura válida.');
    const updated = String(data.current.time || '').replace('T', ' ');
    const timezone = data.timezone_abbreviation || '';
    foxWeather = foxWeatherFromCode(data.current.weather_code);
    foxForecast = { name, description, symbol, temperature, updatedAt: updated, timezone, weather: foxWeather };
    renderMascot();
    updateHydrationScene();
    result.innerHTML = `<article class="weather-card">
      <div class="weather-main"><p class="weather-place">${escapeHtml(name)}</p><div class="weather-temp-row"><span class="weather-symbol" aria-hidden="true">${symbol}</span><span class="weather-temp">${Math.round(data.current.temperature_2m)}°</span></div><p class="weather-desc">${description}</p><p class="weather-updated">Dato del pronóstico: ${escapeHtml(updated)} ${escapeHtml(timezone)}</p></div>
      <div class="weather-details">
        <div class="weather-detail"><span>Sensación térmica</span><strong>${Math.round(data.current.apparent_temperature)} °C</strong></div>
        <div class="weather-detail"><span>Precipitación actual</span><strong>${data.current.precipitation} mm</strong></div>
        <div class="weather-detail"><span>Prob. máx. de lluvia hoy</span><strong>${data.daily.precipitation_probability_max?.[0] ?? '—'}%</strong></div>
        <div class="weather-detail"><span>Viento</span><strong>${Math.round(data.current.wind_speed_10m)} km/h</strong></div>
      </div></article>`;
  } catch (error) {
    if (requestId !== weatherRequestId) return;
    foxWeather = 'temperate';
    foxForecast = null;
    renderMascot();
    updateHydrationScene();
    const detail = error.name === 'AbortError' ? 'La consulta tardó demasiado o se interrumpió.' : error.message;
    result.innerHTML = `<div class="weather-error" role="status">No se pudo obtener un pronóstico actual. ${escapeHtml(detail)} Revisá la conexión e intentá de nuevo; no se muestran datos desactualizados.</div>`;
  } finally {
    clearTimeout(timeout);
  }
}

document.querySelector('#weatherForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const location = document.querySelector('#weatherLocation').value.trim();
  if (location.length < 2) {
    showToast('Escribí una localidad para buscar.');
    return;
  }
  const result = document.querySelector('#weatherResult');
  const requestId = ++weatherRequestId;
  foxWeather = 'temperate';
  foxForecast = null;
  renderMascot();
  updateHydrationScene();
  if (weatherController) weatherController.abort();
  const controller = new AbortController();
  weatherController = controller;
  const timeout = setTimeout(() => controller.abort(), 12000);
  result.innerHTML = '<div class="weather-empty" role="status">Buscando localidad…</div>';
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({ name: location, count: '1', language: 'es', format: 'json' }).toString();
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`El servicio respondió con estado ${response.status}.`);
    const data = await response.json();
    if (requestId !== weatherRequestId) return;
    const place = data.results?.[0];
    if (!place) {
      result.innerHTML = '<div class="weather-error" role="status">No encontramos esa localidad. Probá con otro nombre.</div>';
      return;
    }
    const label = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
    await fetchWeather({ name: label, latitude: place.latitude, longitude: place.longitude, requestId });
  } catch (error) {
    if (requestId !== weatherRequestId) return;
    foxWeather = 'temperate';
    foxForecast = null;
    renderMascot();
    updateHydrationScene();
    result.innerHTML = `<div class="weather-error" role="status">No se pudo buscar la localidad. ${escapeHtml(error.message)} Revisá la conexión e intentá de nuevo.</div>`;
  } finally {
    clearTimeout(timeout);
  }
});

window.addEventListener('offline', () => {
  foxWeather = 'temperate';
  foxForecast = null;
  renderMascot();
  updateHydrationScene();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    renderMascot();
    updateHydrationScene();
  }
});
setInterval(() => { if (!document.hidden) updateHydrationScene(); }, 60_000);
setInterval(updateScheduledRoutineFox, 30_000);

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  document.querySelector('#installButton').hidden = false;
});
document.querySelector('#installButton').addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  document.querySelector('#installButton').hidden = true;
});

addRecipeIngredientRow();

document.querySelector('#appVersion').textContent = `Versión de la app: ${__APP_BUILD__}`;

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  if (Capacitor.isNativePlatform()) {
    // En la app de Android los archivos ya vienen dentro del instalador: un service worker solo agregaría una
    // segunda copia que puede quedar pegada y mostrar una versión vieja. Se desactiva y se limpia el que haya quedado.
    navigator.serviceWorker.getRegistrations()
      .then((registrations) => registrations.forEach((registration) => registration.unregister()))
      .catch(() => {});
    window.caches?.keys()
      .then((keys) => keys.filter((key) => key.startsWith('entrenamiento-personal-shell-')).forEach((key) => window.caches.delete(key)))
      .catch(() => {});
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch((error) => {
        showAlert(`No se pudo activar el modo sin conexión: ${error.message}`);
      });
    });
  }
}

renderDistanceActivityOptions();
startActivityPedaling(document.querySelector('#distanceActivityOptions'));
setInterval(() => { if (!document.hidden) syncActivityCardScenes(); }, 60 * 1000);
configureCloudSync();
renderAll();

/*
 * Botón atrás de Android.
 * Con un listener registrado, Capacitor desactiva su comportamiento por defecto, por eso acá se decide todo:
 * cierra primero el modal que esté arriba de todo y, si no hay ninguno, sale de la app como antes.
 */
function handleAndroidBack() {
  const isOpen = (selector) => {
    const element = document.querySelector(selector);
    return Boolean(element) && !element.hidden;
  };

  if (isOpen('#appConfirmOverlay')) {
    finishAppConfirmation(false);
    return;
  }
  if (routePicker?.isOpen()) {
    routePicker.close();
    return;
  }
  if (isOpen('#cardioDetailOverlay')) {
    closeCardioActivityDetail();
    return;
  }
  if (isOpen('#profileOnboarding')) return;
  if (isOpen('#foxImmersiveActivity')) {
    const overlay = document.querySelector('#foxImmersiveActivity');
    const rpeClose = overlay.querySelector('[data-rpe-close]');
    if (rpeClose) {
      rpeClose.click();
    } else {
      showToast('Pausá o finalizá la actividad para salir.');
    }
    return;
  }
  CapacitorApp.exitApp();
}

if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
  CapacitorApp.addListener('backButton', handleAndroidBack);
}
