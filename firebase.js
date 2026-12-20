import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  setDoc,
  writeBatch,
} from 'firebase/firestore';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredConfig = ['apiKey', 'authDomain', 'projectId', 'appId'];
export const isFirebaseConfigured = requiredConfig.every((key) => Boolean(config[key]));

let auth;
let db;
if (isFirebaseConfigured) {
  const app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
}

export function watchAuth(callback) {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
}

export async function beginGoogleSignIn() {
  if (!auth) throw new Error('Falta la configuración de Firebase.');
  await setPersistence(auth, browserLocalPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithRedirect(auth, provider);
}

export async function completeGoogleSignInRedirect() {
  if (!auth) throw new Error('Falta la configuración de Firebase.');
  return getRedirectResult(auth);
}

export async function logout() {
  if (!auth) return;
  await signOut(auth);
}

function collectionRef(uid, name) {
  return collection(db, 'users', uid, name);
}

async function readCollection(uid, name) {
  const snapshot = await getDocs(collectionRef(uid, name));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

function byId(values) {
  return new Map(values.map((item) => [item.id, item]));
}

function mergeLatest(local, remote) {
  if (!local) return remote;
  if (!remote) return local;
  if (!local.updatedAt) return remote;
  if (!remote.updatedAt) return local;
  return local.updatedAt >= remote.updatedAt ? local : remote;
}

async function writeCollection(uid, name, values) {
  const chunks = [];
  for (let index = 0; index < values.length; index += 400) {
    chunks.push(values.slice(index, index + 400));
  }
  for (const chunk of chunks) {
    const batch = writeBatch(db);
    for (const value of chunk) {
      const { id, ...data } = value;
      batch.set(doc(db, 'users', uid, name, id), data);
    }
    await batch.commit();
  }
}

export async function synchronizeUserData(uid, localState) {
  if (!db || !uid) throw new Error('Iniciá sesión para sincronizar.');
  const generationSnapshot = await getDoc(doc(db, 'users', uid, 'meta', 'state'));
  const remoteGeneration = generationSnapshot.data()?.generation || 0;
  const localGeneration = localState.generation || 0;
  if (remoteGeneration > localGeneration) {
    return { resetRequired: true, generation: remoteGeneration };
  }

  const [remoteExercises, remoteRoutines, remoteWorkouts, remoteMeasurements, remoteProfile, remoteMealPlans, remoteIngredients, remoteRecipes, remoteWaterEntries, remoteSleepRecords, remoteDistanceActivities, remoteWeeklyPlans] = await Promise.all([
    readCollection(uid, 'exercises'),
    readCollection(uid, 'routines'),
    readCollection(uid, 'workouts'),
    readCollection(uid, 'measurements'),
    readCollection(uid, 'profile'),
    readCollection(uid, 'mealPlans'),
    readCollection(uid, 'ingredients'),
    readCollection(uid, 'recipes'),
    readCollection(uid, 'waterEntries'),
    readCollection(uid, 'sleepRecords'),
    readCollection(uid, 'distanceActivities'),
    readCollection(uid, 'weeklyPlans'),
  ]);

  const localRoutines = Array.isArray(localState.routines) ? localState.routines : [];
  const localExercises = localRoutines.length
    ? localRoutines.filter((routine) => !routine.deletedAt).flatMap((routine) => routine.exercises || [])
    : localState.exercises;
  const localExerciseDocs = [
    ...localExercises.map((exercise) => ({ ...exercise, active: true })),
    ...(localState.deletedExercises || []).map((exercise) => ({ ...exercise, active: false })),
  ];
  const exerciseMap = byId(remoteExercises);
  for (const exercise of localExerciseDocs) {
    exerciseMap.set(exercise.id, mergeLatest(exercise, exerciseMap.get(exercise.id)));
  }
  const allExercises = [...exerciseMap.values()];
  const routineMap = byId(remoteRoutines);
  for (const routine of localRoutines) {
    routineMap.set(routine.id, mergeLatest(routine, routineMap.get(routine.id)));
  }
  const workouts = [...byId(remoteWorkouts).values()];
  const workoutMap = byId(workouts);
  for (const workout of localState.workouts) workoutMap.set(workout.id, workout);

  const measurements = [...byId(remoteMeasurements).values()];
  const measurementMap = byId(measurements);
  for (const measurement of localState.measurements) measurementMap.set(measurement.id, measurement);

  const remoteProfileDoc = remoteProfile.find((item) => item.id === 'main');
  const localProfile = { id: 'main', ...localState.profile };
  const mergedProfile = mergeLatest(localProfile, remoteProfileDoc) || localProfile;
  const profile = {
    ...mergedProfile,
    cardioBlockDistanceKm: mergedProfile.cardioBlockDistanceKm ?? localProfile.cardioBlockDistanceKm ?? {},
  };

  const weeklyPlanMap = byId(remoteWeeklyPlans);
  for (const [dayId, assignment] of Object.entries(localState.weeklyRoutinePlan || {})) {
    const localWeeklyPlan = {
      id: dayId,
      assignment,
      time: localState.weeklyRoutinePlanTime?.[dayId] || '',
      updatedAt: localState.weeklyRoutinePlanUpdatedAt?.[dayId] || null,
    };
    weeklyPlanMap.set(dayId, mergeLatest(localWeeklyPlan, weeklyPlanMap.get(dayId)) || localWeeklyPlan);
  }
  const weeklyPlans = [...weeklyPlanMap.values()];

  const mealPlanMap = byId(remoteMealPlans);
  for (const [id, mealPlan] of Object.entries(localState.mealPlans || {})) {
    mealPlanMap.set(id, mergeLatest({ id, ...mealPlan }, mealPlanMap.get(id)));
  }

  const ingredientMap = byId(remoteIngredients);
  for (const ingredient of localState.ingredients || []) {
    ingredientMap.set(ingredient.id, mergeLatest(ingredient, ingredientMap.get(ingredient.id)));
  }

  const recipeMap = byId(remoteRecipes);
  for (const recipe of localState.recipes || []) {
    recipeMap.set(recipe.id, mergeLatest(recipe, recipeMap.get(recipe.id)));
  }

  const waterEntryMap = byId(remoteWaterEntries);
  for (const entry of localState.waterEntries || []) {
    waterEntryMap.set(entry.id, mergeLatest(entry, waterEntryMap.get(entry.id)));
  }

  const sleepRecordMap = byId(remoteSleepRecords);
  for (const record of localState.sleepRecords || []) {
    sleepRecordMap.set(record.id, mergeLatest(record, sleepRecordMap.get(record.id)));
  }

  const distanceActivityMap = byId(remoteDistanceActivities.map((activity) => {
    const summary = { ...activity };
    delete summary.route;
    delete summary.routeSamples;
    return summary;
  }));
  const localRouteData = new Map();
  for (const activity of localState.distanceActivities || []) {
    const summary = { ...activity };
    if (summary.route?.length || summary.routeSamples?.length) {
      localRouteData.set(activity.id, {
        ...(summary.route?.length ? { route: summary.route } : {}),
        ...(summary.routeSamples?.length ? { routeSamples: summary.routeSamples } : {}),
      });
    }
    delete summary.route;
    delete summary.routeSamples;
    distanceActivityMap.set(activity.id, mergeLatest(summary, distanceActivityMap.get(activity.id)));
  }
  const distanceActivities = [...distanceActivityMap.values()].map((activity) => (
    !activity.deletedAt && localRouteData.has(activity.id)
      ? { ...activity, ...localRouteData.get(activity.id) }
      : activity
  ));
  const syncedDistanceActivities = distanceActivities.map((activity) => {
    const summary = { ...activity };
    delete summary.route;
    delete summary.routeSamples;
    return summary;
  });

  await Promise.all([
    writeCollection(uid, 'exercises', allExercises),
    writeCollection(uid, 'routines', [...routineMap.values()]),
    writeCollection(uid, 'workouts', [...workoutMap.values()]),
    writeCollection(uid, 'measurements', [...measurementMap.values()]),
    writeCollection(uid, 'mealPlans', [...mealPlanMap.values()]),
    writeCollection(uid, 'ingredients', [...ingredientMap.values()]),
    writeCollection(uid, 'recipes', [...recipeMap.values()]),
    writeCollection(uid, 'waterEntries', [...waterEntryMap.values()]),
    writeCollection(uid, 'sleepRecords', [...sleepRecordMap.values()]),
    writeCollection(uid, 'distanceActivities', syncedDistanceActivities),
    writeCollection(uid, 'weeklyPlans', weeklyPlans),
    setDoc(doc(db, 'users', uid, 'profile', 'main'), {
      name: profile.name ?? '',
      foxName: profile.foxName ?? '',
      age: profile.age ?? '',
      height: profile.height ?? '',
      activityLevel: profile.activityLevel ?? '',
      goal: profile.goal ?? '',
      daysPerWeek: profile.daysPerWeek ?? '',
      sleepReferenceHours: profile.sleepReferenceHours ?? '',
      onboardingCompletedAt: profile.onboardingCompletedAt ?? '',
      waterTargetMl: profile.waterTargetMl ?? '',
      waterBottleMl: profile.waterBottleMl ?? 500,
      foxEnvironment: profile.foxEnvironment ?? 'park',
      cardioBlockDistanceKm: profile.cardioBlockDistanceKm ?? {},
      updatedAt: profile.updatedAt || null,
    }),
  ]);

  return {
    exercises: allExercises.filter((exercise) => exercise.active !== false).map(({ active, ...exercise }) => exercise),
    routines: [...routineMap.values()],
    selectedRoutineId: localRoutines.some((routine) => routine.id === localState.selectedRoutineId && !routine.deletedAt)
      ? localState.selectedRoutineId
      : routineMap.values().next().value?.id,
    deletedExercises: allExercises.filter((exercise) => exercise.active === false).map(({ active, ...exercise }) => exercise),
    workouts: [...workoutMap.values()],
    measurements: [...measurementMap.values()],
    mealPlans: Object.fromEntries([...mealPlanMap.values()].map(({ id, ...mealPlan }) => [id, mealPlan])),
    ingredients: [...ingredientMap.values()],
    recipes: [...recipeMap.values()],
    waterEntries: [...waterEntryMap.values()],
    sleepRecords: [...sleepRecordMap.values()],
    distanceActivities,
    plannedRoutes: localState.plannedRoutes || [],
    weeklyRoutinePlan: Object.fromEntries(weeklyPlans.map(({ id, assignment }) => [id, assignment || ''])),
    weeklyRoutinePlanTime: Object.fromEntries(weeklyPlans.map(({ id, assignment, time }) => [
      id,
      assignment && assignment !== 'rest' && typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '',
    ])),
    weeklyRoutinePlanUpdatedAt: Object.fromEntries(weeklyPlans.map(({ id, updatedAt }) => [id, updatedAt || ''])),
    profile: {
      name: profile.name ?? '',
      foxName: profile.foxName ?? '',
      age: profile.age ?? '',
      height: profile.height ?? '',
      activityLevel: profile.activityLevel ?? '',
      goal: profile.goal ?? '',
      daysPerWeek: profile.daysPerWeek ?? '',
      sleepReferenceHours: profile.sleepReferenceHours ?? '',
      onboardingCompletedAt: profile.onboardingCompletedAt ?? '',
      waterTargetMl: profile.waterTargetMl ?? '',
      waterBottleMl: profile.waterBottleMl ?? 500,
      foxEnvironment: profile.foxEnvironment ?? 'park',
      cardioBlockDistanceKm: profile.cardioBlockDistanceKm ?? {},
      updatedAt: profile.updatedAt || null,
    },
    generation: Math.max(localGeneration, remoteGeneration),
  };
}

export async function deleteUserData(uid) {
  if (!db || !uid) throw new Error('Iniciá sesión para borrar los datos sincronizados.');
  const generationRef = doc(db, 'users', uid, 'meta', 'state');
  const currentGeneration = (await getDoc(generationRef)).data()?.generation || 0;
  for (const name of ['exercises', 'routines', 'workouts', 'measurements', 'mealPlans', 'ingredients', 'recipes', 'waterEntries', 'sleepRecords', 'distanceActivities', 'weeklyPlans', 'profile']) {
    const records = await readCollection(uid, name);
    for (let index = 0; index < records.length; index += 400) {
      const batch = writeBatch(db);
      for (const record of records.slice(index, index + 400)) {
        batch.delete(doc(db, 'users', uid, name, record.id));
      }
      await batch.commit();
    }
  }
  const generation = currentGeneration + 1;
  await setDoc(generationRef, { generation, resetAt: new Date().toISOString() });
  return generation;
}
