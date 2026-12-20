/**
 * ============================================================================
 * FOXLAB D1 — MOTOR VECTORIAL Y SONORO AUTOCONTENIDO PARA PWA
 * ============================================================================
 * Módulo puro (Zero-UI, sin paneles de prueba) diseñado para ser consumido
 * directamente por el código de la PWA (React, Vue, Angular, Svelte o Vanilla JS).
 *
 * Incluye:
 * - 20 estados/posturas del Zorro D1 (Bienvenida, Ciclismo x3, Carrera, Caminata,
 *   Elongación, 4 niveles de esfuerzo RPE, Rutina activa/descanso, Casa, Sala de Trofeos).
 * - 6 vestimentas con selección automática según clima.
 * - 5 entornos exteriores con parallax dinámico + interiores con ventana climática
 *   y calendario dinámico del día.
 * - 6 franjas horarias y 8 condiciones climáticas con partículas SVG.
 * - Sintetizador Web Audio API offline para silbato deportivo (1 pitido inicio / 2 fin).
 * ============================================================================
 */

import { isSleepDurationBelowThreshold } from './physical-calculations.js';

export const FOX_ANIMATION_CSS = `
@keyframes foxBreathe { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(1.6px) scaleY(0.986); } }
@keyframes foxPantHeavy { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(3px) scaleY(0.95); } }
@keyframes foxHeadBob { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(1.2px) rotate(0.8deg); } }
@keyframes foxWaveArm { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-20deg); } 50% { transform: rotate(8deg); } 75% { transform: rotate(-16deg); } }
@keyframes foxStretchTilt { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-7deg); } }
@keyframes foxStretchArm { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-12deg); } }
@keyframes sideRunBody { 0%, 100% { transform: translateY(0px) rotate(8deg); } 50% { transform: translateY(-4.5px) rotate(11deg); } }
@keyframes sideLegStrideA { 0% { transform: rotate(-36deg) translateY(-3px); } 25% { transform: rotate(0deg) translateY(0px); } 50% { transform: rotate(36deg) translateY(0px); } 75% { transform: rotate(0deg) translateY(-6px); } 100% { transform: rotate(-36deg) translateY(-3px); } }
@keyframes sideLegStrideB { 0% { transform: rotate(36deg) translateY(0px); } 25% { transform: rotate(0deg) translateY(-6px); } 50% { transform: rotate(-36deg) translateY(-3px); } 75% { transform: rotate(0deg) translateY(0px); } 100% { transform: rotate(36deg) translateY(0px); } }
@keyframes sideArmSwingA { 0%, 100% { transform: rotate(32deg); } 50% { transform: rotate(-32deg); } }
@keyframes sideArmSwingB { 0%, 100% { transform: rotate(-32deg); } 50% { transform: rotate(32deg); } }
@keyframes sideWalkBody { 0%, 100% { transform: translateY(0px) rotate(2deg); } 50% { transform: translateY(-1.8px) rotate(3.5deg); } }
@keyframes walkLegFront { 0% { transform: rotate(-18deg) translateY(-1.5px); } 25% { transform: rotate(0deg) translateY(0px); } 50% { transform: rotate(18deg) translateY(0px); } 75% { transform: rotate(0deg) translateY(-3px); } 100% { transform: rotate(-18deg) translateY(-1.5px); } }
@keyframes walkLegBack { 0% { transform: rotate(18deg) translateY(0px); } 25% { transform: rotate(0deg) translateY(-3px); } 50% { transform: rotate(-18deg) translateY(-1.5px); } 75% { transform: rotate(0deg) translateY(0px); } 100% { transform: rotate(18deg) translateY(0px); } }
@keyframes walkArmFront { 0%, 100% { transform: rotate(14deg); } 50% { transform: rotate(-14deg); } }
@keyframes walkArmBack { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
@keyframes wheelSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
@keyframes bikeBounce { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.5px); } }
@keyframes pedalLegA { 0% { transform: rotate(-12deg) translate(2px, -3px); } 50% { transform: rotate(22deg) translate(-2px, 3px); } 100% { transform: rotate(-12deg) translate(2px, -3px); } }
@keyframes pedalLegB { 0% { transform: rotate(22deg) translate(-2px, 3px); } 50% { transform: rotate(-12deg) translate(2px, -3px); } 100% { transform: rotate(22deg) translate(-2px, 3px); } }
@keyframes shadowPulse { 0%, 100% { transform: scaleX(1); opacity: 0.16; } 50% { transform: scaleX(0.84); opacity: 0.11; } }
@keyframes foxTailWag { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(5.5deg); } }
@keyframes foxTailWind { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(8deg); } }
@keyframes earTwitch { 0%, 90%, 100% { transform: rotate(0deg); } 95% { transform: rotate(-3.5deg); } }
@keyframes floatUp { 0% { transform: translateY(0px); opacity: 0.9; } 100% { transform: translateY(-14px); opacity: 0; } }
@keyframes rainFall { 0% { transform: translate(0px, -10px); opacity: 0; } 20% { opacity: 0.85; } 100% { transform: translate(-14px, 42px); opacity: 0; } }
@keyframes windGust { 0% { transform: translateX(28px); opacity: 0; } 30% { opacity: 0.75; } 100% { transform: translateX(-48px); opacity: 0; } }
@keyframes heatShimmer { 0%, 100% { transform: translateY(0px) scaleX(1); opacity: 0.45; } 50% { transform: translateY(-4px) scaleX(1.06); opacity: 0.85; } }
@keyframes starTwinkle { 0%, 100% { opacity: 0.35; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1.08); } }
@keyframes trophyShine { 0%, 100% { opacity: 0.3; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.15); } }
@keyframes squatBody { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(14px) scaleY(0.92); } }
@keyframes squatArms { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-42deg); } }
@keyframes squatLegs { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.68) translateY(8px); } }
@keyframes restSip { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-18deg) translateY(-3px); } }
@keyframes parallaxScroll { 0% { transform: translateX(0px); } 100% { transform: translateX(-320px); } }

.anim-body { transform-origin: 100px 150px; animation: foxBreathe 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.anim-head { transform-origin: 100px 110px; animation: foxHeadBob 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.4s infinite; }
.anim-tail { transform-origin: 120px 146px; animation: foxTailWag 3s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.6s infinite; }
.anim-ear-l { transform-origin: 78px 76px; animation: earTwitch 5.2s ease-in-out infinite; }
.anim-shadow { transform-origin: 100px 180px; animation: shadowPulse 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.state-welcome .anim-wave-arm { transform-origin: 116px 118px; animation: foxWaveArm 1.45s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-warmup .anim-body { transform-origin: 100px 154px; animation: foxStretchTilt 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-warmup .anim-stretch-arm { transform-origin: 116px 116px; animation: foxStretchArm 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-effort_hard .anim-body { transform-origin: 100px 155px; animation: foxPantHeavy 0.95s ease-in-out infinite; }
.state-effort_wiped .anim-wiped-chest { transform-origin: 100px 168px; animation: foxPantHeavy 1.8s ease-in-out infinite; }

.state-running .anim-side-body { transform-origin: 100px 148px; animation: sideRunBody 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running .anim-side-leg-a { transform-origin: 98px 150px; animation: sideLegStrideA 0.56s linear infinite; }
.state-running .anim-side-leg-b { transform-origin: 98px 150px; animation: sideLegStrideB 0.56s linear infinite; }
.state-running .anim-side-arm-a { transform-origin: 100px 118px; animation: sideArmSwingA 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running .anim-side-arm-b { transform-origin: 100px 118px; animation: sideArmSwingB 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running .anim-shadow { animation: shadowPulse 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.state-walking .anim-side-body { transform-origin: 100px 148px; animation: sideWalkBody 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking .anim-side-leg-a { transform-origin: 98px 150px; animation: walkLegFront 1.35s linear infinite; }
.state-walking .anim-side-leg-b { transform-origin: 98px 150px; animation: walkLegBack 1.35s linear infinite; }
.state-walking .anim-side-arm-a { transform-origin: 100px 118px; animation: walkArmFront 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking .anim-side-arm-b { transform-origin: 100px 118px; animation: walkArmBack 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking .anim-shadow { animation: shadowPulse 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.state-cycling .anim-bike-group { animation: bikeBounce 0.6s ease-in-out infinite; }
.state-cycling .anim-wheel-rear { transform-origin: 64px 160px; animation: wheelSpin 0.8s linear infinite; }
.state-cycling .anim-wheel-front { transform-origin: 138px 160px; animation: wheelSpin 0.8s linear infinite; }
.state-cycling .anim-pedal-leg-a { transform-origin: 96px 138px; animation: pedalLegA 0.7s ease-in-out infinite; }
.state-cycling .anim-pedal-leg-b { transform-origin: 96px 138px; animation: pedalLegB 0.7s ease-in-out infinite; }

.state-indoor .anim-body { animation: sideRunBody 0.7s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-body { transform-origin: 100px 155px; animation: squatBody 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-arm-l { transform-origin: 83px 116px; animation: squatArms 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-arm-r { transform-origin: 117px 116px; animation: squatArms 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-leg-l,
.state-workout_active .anim-leg-r { transform-origin: 100px 175px; animation: squatLegs 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_rest .anim-rest-arm { transform-origin: 117px 118px; animation: restSip 2.6s ease-in-out infinite; }

.state-streak .anim-body,
.state-trophies .anim-body { animation: foxBreathe 1.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.wind-active .anim-tail { animation: foxTailWind 0.7s ease-in-out infinite; }

.fx-float-1 { animation: floatUp 2.2s ease-out infinite; }
.fx-float-2 { animation: floatUp 2.2s ease-out 0.9s infinite; }
.fx-rain-1 { animation: rainFall 0.9s linear infinite; }
.fx-rain-2 { animation: rainFall 0.9s linear 0.3s infinite; }
.fx-rain-3 { animation: rainFall 0.9s linear 0.6s infinite; }
.fx-wind-1 { animation: windGust 1.5s ease-in-out infinite; }
.fx-wind-2 { animation: windGust 1.5s ease-in-out 0.7s infinite; }
.fx-heat { animation: heatShimmer 2s ease-in-out infinite; }
.fx-star { transform-box: fill-box; transform-origin: center; animation: starTwinkle 2.4s ease-in-out infinite; }
.fx-trophy-star { transform-box: fill-box; transform-origin: center; animation: trophyShine 1.9s ease-in-out infinite; }
.parallax-fast { animation: parallaxScroll 4.8s linear infinite; }
.parallax-slow { animation: parallaxScroll 11.5s linear infinite; }

@media (prefers-reduced-motion: reduce) {
  .anim-body, .anim-head, .anim-tail, .anim-ear-l, .anim-shadow,
  .anim-wave-arm, .anim-stretch-arm, .anim-side-body, .anim-side-leg-a,
  .anim-side-leg-b, .anim-side-arm-a, .anim-side-arm-b, .anim-bike-group,
  .anim-wheel-rear, .anim-wheel-front, .anim-pedal-leg-a, .anim-pedal-leg-b,
  .anim-arm-l, .anim-arm-r, .anim-leg-l, .anim-leg-r, .anim-rest-arm,
  .fx-float-1, .fx-float-2, .fx-rain-1, .fx-rain-2, .fx-rain-3,
  .fx-wind-1, .fx-wind-2, .fx-heat, .fx-star, .fx-trophy-star,
  .parallax-fast, .parallax-slow {
    animation: none !important;
  }
}
`;

export const FOX_PALETTES = {
    editorial: {
        fur: '#C2644F',
        furDark: '#9A4A38',
        cream: '#F6F5F0',
        sage: '#2E594D',
        sageLight: '#7A9A90',
        dark: '#132A24',
        accent: '#C6A463',
        accent2: '#D99B4E'
    },
    classic: {
        fur: '#E05A36',
        furDark: '#B33E1E',
        cream: '#FFF9F0',
        sage: '#1E6B52',
        sageLight: '#6DA892',
        dark: '#162420',
        accent: '#F59E0B',
        accent2: '#FBBF24'
    }
};

export const FOX_TIME_CONFIGS = {
    dawn: { label: 'Madrugada', skyTop: '#16273B', skyBot: '#2C4966', hillBack: '#3F656D', hillFront: '#305058', celestial: 'crescent_low', stars: true, isNight: true, heroBg: 'linear-gradient(135deg, #122133 0%, #233E59 100%)' },
    sunrise: { label: 'Amanecer', skyTop: '#F3C69F', skyBot: '#F7E3C6', hillBack: '#8CA89C', hillFront: '#587A6E', celestial: 'sun_low', stars: false, isNight: false, heroBg: 'linear-gradient(135deg, #1B3630 0%, #3D5B4E 100%)' },
    noon: { label: 'Mediodía', skyTop: '#BCE0EE', skyBot: '#E8F3F5', hillBack: '#8EB0A2', hillFront: '#537C6D', celestial: 'sun_high', stars: false, isNight: false, heroBg: 'linear-gradient(135deg, #16362E 0%, #275649 100%)' },
    afternoon: { label: 'Tarde', skyTop: '#DCE6DF', skyBot: '#F2EFE6', hillBack: '#94ADA2', hillFront: '#587B6E', celestial: 'sun_mid', stars: false, isNight: false, heroBg: 'linear-gradient(135deg, #132A24 0%, #1F443A 100%)' },
    sunset: { label: 'Anochecer', skyTop: '#4A4366', skyBot: '#D98E6C', hillBack: '#5D6673', hillFront: '#3D4B54', celestial: 'sun_setting', stars: true, isNight: true, heroBg: 'linear-gradient(135deg, #1E2438 0%, #3E3A59 100%)' },
    midnight: { label: 'Medianoche', skyTop: '#132538', skyBot: '#1E3852', hillBack: '#3F656D', hillFront: '#305058', celestial: 'full_moon', stars: true, isNight: true, heroBg: 'linear-gradient(135deg, #0F1D2C 0%, #1B334B 100%)' }
};

export const FOX_WEATHER_CONFIGS = {
    temperate: { label: 'Templado', status: 'ideal', autoOutfit: 'sporty', heroNote: 'Clima ideal afuera. Tu rutina te espera para sumar movimiento hoy.' },
    sunny: { label: 'Soleado', status: 'ideal', autoOutfit: 'pro', heroNote: 'Día despejado y luminoso. Buen momento para salir a caminar, trotar o pedalear.' },
    hot: { label: 'Muy caluroso', status: 'caution', autoOutfit: 'summer', heroNote: 'Hace mucho calor afuera: evitá horas pico, hidratate o entrená fresco en casa.' },
    cloudy: { label: 'Nublado', status: 'ideal', autoOutfit: 'casual', heroNote: 'Cielo cubierto y temperatura pareja: perfecto para moverte sin sol fuerte.' },
    windy: { label: 'Ventoso', status: 'caution', autoOutfit: 'hoodie', heroNote: 'Sopla viento afuera: abrigáte liviano si salís o elegí una sesión indoor.' },
    cold: { label: 'Frío', status: 'caution', autoOutfit: 'hoodie', heroNote: 'Está fresco afuera: entrá en calor despacio o activá el cuerpo en casa.' },
    rainy: { label: 'Lluvioso', status: 'indoor', autoOutfit: 'raincoat', heroNote: 'Llueve afuera, pero tu racha sigue: probá una rutina corta en casa.' },
    storm: { label: 'Tormenta', status: 'indoor', autoOutfit: 'raincoat', heroNote: 'Tormenta eléctrica afuera: cuidate y hacé movilidad o estiramiento indoor.' }
};

export const FOX_ACTIVITY_META = {
    welcome: { label: 'Bienvenida', title: 'Bienvenida del día', desc: '¡Hola! ¿Listo para sumar un paso hoy?', indoor: false, animClass: 'state-welcome' },
    cycling: { label: 'Ciclismo', title: 'Ruta en Bicicleta', desc: 'Pedaleando constante y disfrutando el recorrido.', indoor: false, animClass: 'state-cycling' },
    cycling_pause: { label: 'Pausa en bici', title: 'Pausa en el recorrido', desc: 'Bajando un cambio junto a la bici para tomar aire.', indoor: false, animClass: '' },
    cycling_done: { label: 'Bici completada', title: '¡Ruta en bici completada!', desc: 'Gran salida sobre ruedas. Suma directo a tu progreso.', indoor: false, animClass: 'state-streak' },
    running: { label: 'Corriendo', title: 'Cardio / Corriendo', desc: 'Ritmo constante y buena respiración.', indoor: false, animClass: 'state-running' },
    walking: { label: 'Caminando', title: 'Caminata diaria', desc: 'Paso tranquilo para despejar la mente.', indoor: false, animClass: 'state-walking' },
    warmup: { label: 'Preparándose', title: 'Elongación y movilidad', desc: 'Estirando suave antes de arrancar.', indoor: false, animClass: 'state-warmup' },
    effort_fresh: { label: 'Post: Entero', title: 'Post-serie: Entero y con resto', desc: '¡Sobrado de energía! Listo para seguir sumando.', indoor: true, animClass: 'state-streak', rpe: 'RPE 3-4' },
    effort_solid: { label: 'Post: Buen trabajo', title: 'Post-serie: Buen esfuerzo', desc: 'Buen trabajo cumplido. Sumando constancia.', indoor: true, animClass: '', rpe: 'RPE 6-7' },
    effort_hard: { label: 'Post: Exigente', title: 'Post-serie: Exigente', desc: 'Manos en las rodillas: estuvo intenso pero salió.', indoor: true, animClass: 'state-effort_hard', rpe: 'RPE 8-9' },
    effort_wiped: { label: 'Post: Detonado', title: 'Post-serie: Detonado total', desc: 'Tirado en el mat después de dejarlo todo.', indoor: true, animClass: 'state-effort_wiped', rpe: 'RPE 10' },
    hydrating: { label: 'Hidratación', title: 'Tomando agua', desc: 'Sumando vasos de agua a tu registro.', indoor: false, animClass: '' },
    indoor: { label: 'Entreno en casa', title: 'Rutina en casa', desc: 'Sin excusas por el clima: sesión indoor.', indoor: true, animClass: 'state-indoor' },
    workout_active: { label: 'En rutina (Activo)', title: 'Entrenando en rutina', desc: 'Ejecutando ejercicio con foco y buena postura.', indoor: true, animClass: 'state-workout_active' },
    workout_rest: { label: 'Descanso (Rutina)', title: 'Descanso entre series', desc: 'Tomando aire y agua antes de la próxima serie.', indoor: true, animClass: 'state-workout_rest' },
    eating: { label: 'Comida', title: 'Alimentación saludable', desc: 'Registrando una comida nutritiva.', indoor: true, animClass: '' },
    tired: { label: 'Poco sueño', title: 'Despertar con poco sueño', desc: 'Hoy vamos suave: café y objetivos flexibles.', indoor: true, animClass: '' },
    bedtime: { label: 'Hora de dormir', title: 'Descanso nocturno', desc: 'Cerrando el día para recuperar energía.', indoor: true, animClass: '' },
    streak: { label: 'Objetivo cumplido', title: '¡Meta diaria alcanzada!', desc: 'Seguís apareciendo día tras día.', indoor: false, animClass: 'state-streak' },
    trophies: { label: 'Sala de Trofeos', title: 'Vitrina de Constancia', desc: 'Tus diplomas y trofeos desbloqueados.', indoor: true, animClass: 'state-trophies' }
};

/**
 * Inyecta los keyframes CSS en el <head> una única vez si se usa en navegador.
 */
export function injectFoxStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('foxlab-d1-styles')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'foxlab-d1-styles';
    styleEl.textContent = FOX_ANIMATION_CSS;
    document.head.appendChild(styleEl);
}

/**
 * Helper de negocio: determina el estado exacto del zorro a partir de los datos reales de la PWA.
 * Regla clave: sleepMinutes < 360 (5h 59m) -> 'tired'; >= 360 (6h 00m) -> normal.
 */
export function resolveFoxStateFromLog({
    isRouteTrophies = false,
    activeWorkoutMode = null, // 'workout_active' | 'workout_rest' | null
    recentEffortRpe = null,   // 'effort_fresh' | 'effort_solid' | 'effort_hard' | 'effort_wiped' | null
    lastActivityType = null,  // 'cycling' | 'cycling_pause' | 'cycling_done' | 'running' | 'walking' | 'warmup' | 'indoor' | 'eating' | 'hydrating' | 'streak' | null
    sleepMinutes = null,
    weather = 'temperate',
    time = 'afternoon',
    location = 'park',
    streakDays = 1
} = {}) {
    const weatherCfg = FOX_WEATHER_CONFIGS[weather] || FOX_WEATHER_CONFIGS.temperate;
    const autoOutfit = weatherCfg.autoOutfit;

    if (isRouteTrophies) {
        return { activity: 'trophies', weather, time, location, outfit: autoOutfit, streak: streakDays };
    }
    if (activeWorkoutMode === 'workout_active' || activeWorkoutMode === 'workout_rest') {
        return { activity: activeWorkoutMode, weather, time, location, outfit: autoOutfit, streak: streakDays };
    }
    if (recentEffortRpe && FOX_ACTIVITY_META[recentEffortRpe]) {
        return { activity: recentEffortRpe, weather, time, location, outfit: autoOutfit, streak: streakDays };
    }
    if (lastActivityType && FOX_ACTIVITY_META[lastActivityType]) {
        return { activity: lastActivityType, weather, time, location, outfit: autoOutfit, streak: streakDays };
    }
    if (isSleepDurationBelowThreshold(sleepMinutes, 360)) {
        return { activity: 'tired', weather, time, location, outfit: autoOutfit, streak: streakDays };
    }
    if (weather === 'rainy' || weather === 'storm') {
        return { activity: 'indoor', weather, time, location, outfit: 'raincoat', streak: streakDays };
    }
    if (time === 'midnight' || time === 'dawn') {
        return { activity: 'bedtime', weather, time, location, outfit: autoOutfit, streak: streakDays };
    }
    return { activity: 'welcome', weather, time, location, outfit: autoOutfit, streak: streakDays };
}

function buildWeatherParticles(weather, isWindow) {
    if (weather === 'rainy' || weather === 'storm') {
        const bolt = weather === 'storm' && !isWindow
            ? `<polygon points="186,28 176,52 186,52 179,74 198,46 187,46" fill="#FDE047" opacity="0.85"/>`
            : '';
        return `
            ${bolt}
            <g stroke="#93C5FD" stroke-width="1.8" stroke-linecap="round" opacity="0.75">
                <line x1="70" y1="30" x2="62" y2="48" class="fx-rain-1"/>
                <line x1="130" y1="22" x2="122" y2="40" class="fx-rain-2"/>
                <line x1="210" y1="34" x2="202" y2="52" class="fx-rain-3"/>
                <line x1="270" y1="26" x2="262" y2="44" class="fx-rain-1"/>
                <line x1="100" y1="68" x2="92" y2="86" class="fx-rain-2"/>
                <line x1="240" y1="72" x2="232" y2="90" class="fx-rain-3"/>
            </g>
        `;
    }
    if (weather === 'windy') {
        return `
            <g fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.65">
                <path d="M 60 66 Q 90 60 120 66" class="fx-wind-1"/>
                <path d="M 190 88 Q 225 82 260 88" class="fx-wind-2"/>
            </g>
        `;
    }
    if (weather === 'hot') {
        return `
            <g fill="none" stroke="#F59E0B" stroke-width="1.6" stroke-linecap="round" opacity="0.55" class="fx-heat">
                <path d="M 55 138 Q 62 132 69 138 T 83 138"/>
                <path d="M 235 135 Q 242 129 249 135 T 263 135"/>
            </g>
        `;
    }
    return '';
}

function buildWipedFoxD1(p, strokeAttr, stickerFilter) {
    return `
        <g class="state-effort_wiped" ${stickerFilter}>
            <ellipse cx="100" cy="176" rx="74" ry="8" fill="${p.sage}" opacity="0.35"/>
            <ellipse cx="100" cy="176" rx="64" ry="5" fill="#000000" opacity="0.14"/>
            <path d="M 52 168 Q 22 174 20 158 Q 19 146 34 150 Q 46 154 56 164 Z" fill="${p.fur}" ${strokeAttr}/>
            <path d="M 20 158 Q 19 146 34 150 Q 34 157 25 162 Z" fill="${p.cream}"/>
            <rect x="108" y="164" width="22" height="7.5" rx="3" fill="${p.fur}" ${strokeAttr}/>
            <path d="M 129 161 Q 135 161 135 168 L 135 174 L 126 174 L 126 164 Z" fill="${p.cream}" ${strokeAttr}/>
            <rect x="133" y="161" width="3" height="13" rx="1" fill="${p.dark}"/>
            <rect x="110" y="168" width="24" height="7.5" rx="3" fill="${p.furDark}"/>
            <path d="M 133 165 Q 139 165 139 172 L 139 178 L 130 178 L 130 168 Z" fill="${p.cream}" ${strokeAttr}/>
            <rect x="137" y="165" width="3" height="13" rx="1" fill="${p.dark}"/>
            <g class="anim-wiped-chest">
                <rect x="74" y="155" width="36" height="19" rx="6" fill="${p.sage}" ${strokeAttr}/>
                <rect x="88" y="155" width="5" height="19" fill="${p.dark}"/>
                <rect x="102" y="156" width="14" height="18" rx="4" fill="${p.dark}" ${strokeAttr}/>
                <path d="M 84 166 L 74 176 L 86 178" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="88" cy="178" r="4.2" fill="${p.cream}" ${strokeAttr}/>
            </g>
            <g transform="translate(56, 152) rotate(-78)">
                <polygon points="-24,-10 -28,-36 -4,-20" fill="${p.fur}" ${strokeAttr}/>
                <polygon points="24,-10 28,-36 4,-20" fill="${p.fur}" ${strokeAttr}/>
                <ellipse cx="0" cy="0" rx="28" ry="23" fill="${p.fur}" ${strokeAttr}/>
                <path d="M -28 1 Q -12 2 0 7 Q 12 2 28 1 Q 26 23 0 24 Q -26 23 -28 1 Z" fill="${p.cream}"/>
                <path d="M -27 -10 Q 0 -15 27 -10 L 27 -4 Q 0 -9 -27 -4 Z" fill="${p.cream}"/>
                <path d="M -27 -8 Q 0 -13 27 -8" fill="none" stroke="${p.sage}" stroke-width="2"/>
                <path d="M -15 -3 L -9 3 M -9 -3 L -15 3" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                <path d="M 9 -3 L 15 3 M 15 -3 L 9 3" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                <ellipse cx="0" cy="10" rx="3.8" ry="2.6" fill="${p.dark}"/>
                <path d="M -4 15 Q 0 18 4 15" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                <path d="M 1 16 Q 4 22 0 23 Q -3 22 -1 16 Z" fill="#F87171"/>
            </g>
            <path d="M 54 126 Q 50 116 56 108" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" class="fx-float-1"/>
            <path d="M 76 132 Q 82 122 76 114" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-2"/>
            <path d="M 40 134 Q 36 126 41 119" fill="none" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>
        </g>
    `;
}

function buildCyclingParkedFoxD1(p, actKey, outfit, strokeAttr, stickerFilter, windClass) {
    const isDone = actKey === 'cycling_done';
    let jerseyFill = p.sage;
    let stripeFill = p.dark;
    if (outfit === 'pro') { jerseyFill = p.dark; stripeFill = p.accent; }
    else if (outfit === 'casual') { jerseyFill = p.cream; stripeFill = p.sageLight; }
    else if (outfit === 'raincoat') { jerseyFill = '#EAB308'; stripeFill = '#A16207'; }

    const eyesMarkup = outfit === 'summer'
        ? `<rect x="61" y="82" width="16" height="9" rx="2.5" fill="${p.dark}"/><rect x="85" y="82" width="16" height="9" rx="2.5" fill="${p.dark}"/><line x1="77" y1="86" x2="85" y2="86" stroke="${p.dark}" stroke-width="2"/>`
        : isDone
            ? `<path d="M 64 88 Q 69 82 74 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/><path d="M 88 88 Q 93 82 98 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`
            : `<circle cx="69" cy="87" r="3.8" fill="${p.dark}"/><circle cx="67.8" cy="85.8" r="1.2" fill="#FFFFFF"/><circle cx="93" cy="87" r="3.8" fill="${p.dark}"/><circle cx="91.8" cy="85.8" r="1.2" fill="#FFFFFF"/>`;

    const leftArm = isDone
        ? `<g class="anim-wave-arm" style="transform-origin: 65px 116px;"><path d="M 65 116 L 51 94" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="92" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`
        : `<g><path d="M 65 116 L 54 130 L 63 135" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="135" r="4.5" fill="${p.cream}" ${strokeAttr}/><rect x="52" y="122" width="8" height="14" rx="2.5" fill="#38BDF8" ${strokeAttr}/><rect x="54" y="119" width="4" height="3" rx="1" fill="${p.dark}"/></g>`;

    const doneExtras = isDone
        ? `<polygon points="44,68 46.5,73.5 52.5,73.5 47.5,77 49.5,82.5 44,79 38.5,82.5 40.5,77 35.5,73.5 41.5,73.5" fill="#FBBF24" class="fx-trophy-star"/><circle cx="114" cy="56" r="2.8" fill="#FDE047" class="fx-float-1"/>`
        : `<path d="M 48 74 Q 51 80 48 83 Q 45 80 48 74 Z" fill="#60A5FA" class="fx-float-1"/>`;

    return `
        <g class="${isDone ? 'state-streak' : ''} ${windClass}" ${stickerFilter}>
            <ellipse cx="106" cy="181" rx="58" ry="4.8" fill="#000000" class="anim-shadow"/>
            <g transform="translate(34, 0)">
                <circle cx="64" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.5"/>
                <circle cx="64" cy="160" r="15" fill="none" stroke="${p.cream}" stroke-width="1"/>
                <circle cx="64" cy="160" r="3" fill="${p.accent}"/>
                <circle cx="136" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.5"/>
                <circle cx="136" cy="160" r="15" fill="none" stroke="${p.cream}" stroke-width="1"/>
                <circle cx="136" cy="160" r="3" fill="${p.accent}"/>
                <line x1="94" y1="158" x2="88" y2="179" stroke="${p.dark}" stroke-width="2.5" stroke-linecap="round"/>
                <g fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="64,160 88,134 98,158" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="88" y1="134" x2="120" y2="134" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="98" y1="158" x2="120" y2="134" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="117" y1="126" x2="136" y2="160" stroke="${p.dark}" stroke-width="3"/>
                    <path d="M 116 126 L 123 120 Q 129 120 128 126" stroke="${p.dark}" stroke-width="2.8"/>
                    <line x1="86" y1="134" x2="84" y2="127" stroke="${p.dark}" stroke-width="2.8"/>
                    <rect x="78" y="124" width="13" height="4" rx="2" fill="${p.dark}"/>
                </g>
            </g>
            <g>
                <g class="anim-tail" style="transform-origin: 64px 146px;">
                    <path d="M 66 146 Q 34 146 36 114 Q 38 96 52 98 Q 64 102 68 134 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 36 114 Q 38 96 52 98 Q 55 107 45 116 Z" fill="${p.cream}"/>
                </g>
                <rect x="68" y="154" width="8.5" height="17" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 60 171 Q 60 165 69 165 L 74 165 Q 79 165 79 171 L 79 177 L 60 177 Z" fill="${p.cream}" ${strokeAttr}/>
                <rect x="60" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
                <rect x="86" y="154" width="8.5" height="17" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 83.5 171 Q 83.5 165 88.5 165 L 93.5 165 Q 102.5 165 102.5 171 L 102.5 177 L 83.5 177 Z" fill="${p.cream}" ${strokeAttr}/>
                <rect x="83.5" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
                <g class="anim-body" style="transform-origin: 81px 150px;">
                    ${leftArm}
                    <path d="M 65 110 L 97 110 L 100 146 L 62 146 Z" fill="${jerseyFill}" ${strokeAttr}/>
                    <rect x="63" y="123" width="36" height="5.5" fill="${stripeFill}"/>
                    <path d="M 62 145 L 100 145 L 102 158 L 84 158 L 81 153 L 78 158 L 60 158 Z" fill="${p.dark}" ${strokeAttr}/>
                    <path d="M 97 115 L 114 123" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/>
                    <circle cx="116" cy="124" r="4.5" fill="${p.cream}" ${strokeAttr}/>
                    <g class="anim-head" style="transform-origin: 81px 110px;">
                        <polygon points="50,73 46,43 70,61" fill="${p.fur}" ${strokeAttr}/>
                        <polygon points="54,70 51,49 66,62" fill="${p.dark}"/>
                        <polygon points="112,73 116,43 92,61" fill="${p.fur}" ${strokeAttr}/>
                        <polygon points="108,70 111,49 96,62" fill="${p.dark}"/>
                        <path d="M 48 83 Q 48 55 81 55 Q 114 55 114 83 Q 114 111 81 112 Q 48 111 48 83 Z" fill="${p.fur}" ${strokeAttr}/>
                        <path d="M 48 84 Q 66 85 81 91 Q 96 85 114 84 Q 112 111 81 112 Q 50 111 48 84 Z" fill="${p.cream}"/>
                        <path d="M 52 67 Q 81 44 110 67 L 112 73 Q 81 66 50 73 Z" fill="${p.sage}" ${strokeAttr}/>
                        <path d="M 62 63 Q 81 56 100 63" fill="none" stroke="${p.cream}" stroke-width="2" stroke-linecap="round"/>
                        ${eyesMarkup}
                        <ellipse cx="81" cy="95" rx="4.3" ry="3.1" fill="${p.dark}"/>
                        <path d="M 75 100 Q 81 105 87 100" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>
                    </g>
                </g>
            </g>
            ${doneExtras}
        </g>
    `;
}

function buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass) {
    let jerseyFill = p.sage;
    let stripeFill = p.dark;
    if (outfit === 'pro') { jerseyFill = p.dark; stripeFill = p.accent; }
    else if (outfit === 'casual') { jerseyFill = p.cream; stripeFill = p.sageLight; }
    else if (outfit === 'raincoat') { jerseyFill = '#EAB308'; stripeFill = '#A16207'; }

    const sunglasses = outfit === 'summer'
        ? `<rect x="108" y="64" width="15" height="8" rx="2.5" fill="${p.dark}"/>`
        : '';

    return `
        <g class="state-cycling ${windClass}" ${stickerFilter}>
            <ellipse cx="101" cy="182" rx="48" ry="4.5" fill="#000000" opacity="0.16"/>
            <g class="anim-bike-group">
                <g class="anim-wheel-rear">
                    <circle cx="64" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.5"/>
                    <circle cx="64" cy="160" r="15" fill="none" stroke="${p.cream}" stroke-width="1"/>
                    <line x1="64" y1="142" x2="64" y2="178" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <line x1="46" y1="160" x2="82" y2="160" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <circle cx="64" cy="160" r="3" fill="${p.accent}"/>
                </g>
                <g class="anim-wheel-front">
                    <circle cx="138" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.5"/>
                    <circle cx="138" cy="160" r="15" fill="none" stroke="${p.cream}" stroke-width="1"/>
                    <line x1="138" y1="142" x2="138" y2="178" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <line x1="120" y1="160" x2="156" y2="160" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <circle cx="138" cy="160" r="3" fill="${p.accent}"/>
                </g>
                <g class="anim-pedal-leg-b">
                    <path d="M 88 134 L 98 148 L 93 160" fill="none" stroke="${p.furDark}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <rect x="88" y="157" width="14" height="6" rx="2.5" fill="${p.sage}"/>
                </g>
                <g fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="64,160 88,134 98,158" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="88" y1="134" x2="122" y2="134" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="98" y1="158" x2="122" y2="134" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="119" y1="126" x2="138" y2="160" stroke="${p.dark}" stroke-width="3"/>
                    <path d="M 118 126 L 125 120 Q 131 120 130 126" stroke="${p.dark}" stroke-width="2.8"/>
                    <line x1="86" y1="134" x2="84" y2="127" stroke="${p.dark}" stroke-width="2.8"/>
                    <rect x="78" y="124" width="13" height="4" rx="2" fill="${p.dark}"/>
                </g>
                <g class="anim-tail" style="transform-origin: 82px 124px;">
                    <path d="M 82 124 Q 46 122 44 96 Q 43 82 56 84 Q 70 86 82 115 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 44 96 Q 43 82 56 84 Q 58 92 49 100 Z" fill="${p.cream}"/>
                </g>
                <g transform="rotate(18 96 120)">
                    <path d="M 85 96 L 107 96 L 109 128 L 83 128 Z" fill="${jerseyFill}" ${strokeAttr}/>
                    <rect x="84" y="109" width="24" height="4.5" fill="${stripeFill}"/>
                    <path d="M 83 127 L 109 127 L 110 137 L 82 137 Z" fill="${p.dark}" ${strokeAttr}/>
                </g>
                <g class="anim-pedal-leg-a">
                    <path d="M 90 134 L 104 146 L 98 160" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M 93 160 Q 93 155 100 155 L 108 155 Q 112 155 112 160 L 112 164 L 93 164 Z" fill="${p.cream}" ${strokeAttr}/>
                    <rect x="93" y="162" width="19" height="2.5" rx="1" fill="${p.dark}"/>
                </g>
                <path d="M 102 104 L 116 116 L 126 121" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="126" cy="121" r="4.2" fill="${p.cream}" ${strokeAttr}/>
                <g transform="translate(2, 4)">
                    <polygon points="88,62 84,38 102,54" fill="${p.fur}" ${strokeAttr}/>
                    <polygon points="90,60 88,43 99,54" fill="${p.dark}"/>
                    <ellipse cx="102" cy="70" rx="23" ry="21" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 114 64 L 132 71 Q 134 74 131 77 L 112 81 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 84 74 Q 106 76 131 76 Q 124 89 102 89 Q 86 88 84 74 Z" fill="${p.cream}"/>
                    <path d="M 79 64 Q 82 43 108 45 Q 124 47 127 60 Q 104 56 79 64 Z" fill="${p.sage}" ${strokeAttr}/>
                    <path d="M 86 56 Q 104 52 120 57" fill="none" stroke="${p.cream}" stroke-width="2.2" stroke-linecap="round"/>
                    <circle cx="113" cy="67" r="3.4" fill="${p.dark}"/>
                    <circle cx="112" cy="65.8" r="1.1" fill="#FFFFFF"/>
                    ${sunglasses}
                    <ellipse cx="132" cy="72" rx="3.4" ry="2.6" fill="${p.dark}"/>
                    <path d="M 118 81 Q 123 84 127 80" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                </g>
            </g>
        </g>
    `;
}

function buildSideFoxD1(p, actKey, outfit, strokeAttr, stickerFilter, windClass) {
    const isWalking = actKey === 'walking';
    const stateClass = isWalking ? 'state-walking' : 'state-running';

    let jerseyFill = p.sage;
    let stripeFill = p.dark;
    if (outfit === 'pro') { jerseyFill = p.dark; stripeFill = p.accent; }
    else if (outfit === 'casual') { jerseyFill = p.cream; stripeFill = p.sageLight; }
    else if (outfit === 'hoodie') { jerseyFill = p.sage; stripeFill = p.cream; }
    else if (outfit === 'raincoat') { jerseyFill = '#EAB308'; stripeFill = '#A16207'; }

    const headband = outfit === 'casual' ? '' : `
        <path d="M 77 61 Q 102 58 124 62 L 123 68 Q 102 64 77 67 Z" fill="${outfit === 'raincoat' ? '#EAB308' : p.cream}" ${strokeAttr}/>
        ${outfit === 'raincoat' ? '' : `<path d="M 77 64 Q 102 61 124 65" fill="none" stroke="${p.sage}" stroke-width="2"/>`}
    `;

    const sunglasses = outfit === 'summer'
        ? `<rect x="106" y="69" width="16" height="9" rx="2.5" fill="${p.dark}"/>`
        : '';

    return `
        <g class="${stateClass} ${windClass}" ${stickerFilter}>
            <ellipse cx="100" cy="180" rx="24" ry="4.5" fill="#000000" class="anim-shadow"/>
            <g class="anim-side-leg-b">
                <rect x="94" y="152" width="8" height="17" rx="3" fill="${p.furDark}"/>
                <path d="M 92 169 Q 92 164 98 164 L 106 164 Q 111 164 111 169 L 111 174 L 92 174 Z" fill="#DCDAD2"/>
                <rect x="92" y="171.5" width="19" height="2.5" rx="1" fill="${p.dark}"/>
            </g>
            <g class="anim-side-arm-b">
                <path d="M 101 116 L 110 128 L 118 126" fill="none" stroke="${p.furDark}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="119" cy="126" r="4" fill="#DCDAD2"/>
            </g>
            <g class="anim-side-body">
                <g class="anim-tail" style="transform-origin: 86px 142px;">
                    <path d="M 88 142 Q 52 142 50 114 Q 49 98 63 100 Q 77 103 88 133 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 50 114 Q 49 98 63 100 Q 65 109 55 118 Z" fill="${p.cream}"/>
                </g>
                <path d="M 88 108 L 112 108 L 114 144 L 86 144 Z" fill="${jerseyFill}" ${strokeAttr}/>
                <rect x="87" y="122" width="26" height="5" fill="${stripeFill}"/>
                <path d="M 86 143 L 114 143 L 115 155 L 85 155 Z" fill="${p.dark}" ${strokeAttr}/>
                <g class="anim-side-leg-a">
                    <rect x="95" y="152" width="8.5" height="17" rx="3" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 93 169 Q 93 164 99 164 L 108 164 Q 113 164 113 169 L 113 175 L 93 175 Z" fill="${p.cream}" ${strokeAttr}/>
                    <rect x="98" y="164" width="7" height="3" rx="1.2" fill="${p.sage}"/>
                    <rect x="93" y="172.5" width="20" height="2.8" rx="1" fill="${p.dark}"/>
                </g>
                <g class="anim-side-arm-a">
                    <path d="M 99 116 L 92 130 L 103 133" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="104" cy="133" r="4.3" fill="${p.cream}" ${strokeAttr}/>
                </g>
                <g>
                    <polygon points="88,64 85,38 103,56" fill="${p.furDark}"/>
                    <polygon points="84,66 80,40 100,58" fill="${p.fur}" ${strokeAttr}/>
                    <polygon points="86,63 84,45 97,58" fill="${p.dark}"/>
                    <ellipse cx="100" cy="76" rx="25" ry="24" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 114 69 L 134 77 Q 136 80 133 84 L 112 88 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 80 80 Q 105 82 133 83 Q 125 99 100 99 Q 82 98 80 80 Z" fill="${p.cream}"/>
                    ${headband}
                    <circle cx="112" cy="73" r="3.8" fill="${p.dark}"/>
                    <circle cx="111" cy="71.6" r="1.2" fill="#FFFFFF"/>
                    ${sunglasses}
                    <ellipse cx="134" cy="78" rx="3.8" ry="2.8" fill="${p.dark}"/>
                    <path d="M 118 89 Q 124 92 129 88" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                </g>
            </g>
        </g>
    `;
}

/**
 * Construye el nodo interno <g> del Zorro D1 para cualquiera de sus 20 estados.
 */
export function buildFoxD1Group({
    activity = 'welcome',
    outfit = 'sporty',
    weather = 'temperate',
    palette = 'editorial',
    strokeMode = 'none'
} = {}) {
    const p = FOX_PALETTES[palette] || FOX_PALETTES.editorial;
    const act = FOX_ACTIVITY_META[activity] || FOX_ACTIVITY_META.welcome;
    const windClass = weather === 'windy' ? 'wind-active' : '';

    let strokeAttr = '';
    let stickerFilter = '';
    if (strokeMode === 'thin') {
        strokeAttr = `stroke="${p.dark}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
    } else if (strokeMode === 'sticker') {
        stickerFilter = `style="filter: drop-shadow(0px 0px 2.5px #FFFFFF) drop-shadow(0px 2px 3px rgba(0,0,0,0.18));"`;
    }

    if (activity === 'effort_wiped') return buildWipedFoxD1(p, strokeAttr, stickerFilter);
    if (activity === 'cycling') return buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass);
    if (activity === 'cycling_pause' || activity === 'cycling_done') return buildCyclingParkedFoxD1(p, activity, outfit, strokeAttr, stickerFilter, windClass);
    if (activity === 'running' || activity === 'walking') return buildSideFoxD1(p, activity, outfit, strokeAttr, stickerFilter, windClass);

    let torsoMarkup = `
        <path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.sage}" ${strokeAttr}/>
        <rect x="81" y="123" width="38" height="5.5" fill="${p.dark}"/>
    `;
    let headAccessory = `
        <path d="M 65 71 Q 100 66 135 71 L 135 79 Q 100 74 65 79 Z" fill="${p.cream}" ${strokeAttr}/>
        <path d="M 65 74 Q 100 69 135 74 L 135 77 Q 100 72 65 77 Z" fill="${p.sage}"/>
    `;

    if (outfit === 'pro') {
        torsoMarkup = `<path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.dark}" ${strokeAttr}/><rect x="92" y="120" width="16" height="9" rx="2" fill="${p.accent}"/>`;
    } else if (outfit === 'casual') {
        torsoMarkup = `<path d="M 81 110 L 119 110 L 122 147 L 78 147 Z" fill="${p.cream}" ${strokeAttr}/><circle cx="100" cy="126" r="5" fill="${p.sageLight}" opacity="0.6"/>`;
        headAccessory = '';
    } else if (outfit === 'hoodie') {
        torsoMarkup = `<path d="M 80 110 L 120 110 L 123 148 L 77 148 Z" fill="${p.sage}" ${strokeAttr}/><line x1="100" y1="112" x2="100" y2="148" stroke="${p.dark}" stroke-width="1.5"/><path d="M 85 110 Q 100 118 115 110" fill="none" stroke="${p.cream}" stroke-width="3" stroke-linecap="round"/>`;
        headAccessory = `<path d="M 69 64 Q 100 44 131 64 L 133 72 Q 100 67 67 72 Z" fill="${p.sage}" ${strokeAttr}/><circle cx="100" cy="49" r="4.8" fill="${p.cream}" ${strokeAttr}/>`;
    } else if (outfit === 'raincoat') {
        torsoMarkup = `<path d="M 80 110 L 120 110 L 124 149 L 76 149 Z" fill="#EAB308" ${strokeAttr}/><line x1="100" y1="110" x2="100" y2="149" stroke="#A16207" stroke-width="1.5"/>`;
        headAccessory = `<path d="M 64 68 Q 100 46 136 68 L 138 75 Q 100 68 62 75 Z" fill="#EAB308" ${strokeAttr}/>`;
    } else if (outfit === 'summer') {
        headAccessory = `<path d="M 66 71 Q 100 66 134 71 L 134 77 Q 100 72 66 77 Z" fill="${p.cream}" ${strokeAttr}/><path d="M 76 74 Q 100 79 124 74" fill="${p.accent}" opacity="0.85"/><rect x="77" y="82" width="18" height="10" rx="3" fill="${p.dark}"/><rect x="105" y="82" width="18" height="10" rx="3" fill="${p.dark}"/><line x1="95" y1="86" x2="105" y2="86" stroke="${p.dark}" stroke-width="2"/>`;
    }

    let eyesMarkup = `<circle cx="86" cy="87" r="4" fill="${p.dark}"/><circle cx="84.7" cy="85.7" r="1.3" fill="#FFFFFF"/><circle cx="114" cy="87" r="4" fill="${p.dark}"/><circle cx="112.7" cy="85.7" r="1.3" fill="#FFFFFF"/>`;
    let mouthMarkup = `<path d="M 94 100 Q 100 105 106 100" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;

    if (outfit === 'summer' && activity !== 'effort_hard') {
        eyesMarkup = '';
    } else if (['welcome', 'streak', 'trophies', 'eating', 'warmup', 'effort_fresh', 'effort_solid'].includes(activity)) {
        eyesMarkup = `<path d="M 81 88 Q 86 82 91 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/><path d="M 109 88 Q 114 82 119 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;
    } else if (activity === 'bedtime') {
        eyesMarkup = `<path d="M 81 88 Q 86 92 91 88" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/><path d="M 109 88 Q 114 92 119 88" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>`;
        mouthMarkup = `<circle cx="100" cy="102" r="2.6" fill="${p.dark}"/>`;
    } else if (activity === 'tired') {
        eyesMarkup = `<circle cx="86" cy="88" r="3.4" fill="${p.dark}"/><line x1="81" y1="84" x2="91" y2="85" stroke="${p.furDark}" stroke-width="2"/><circle cx="114" cy="88" r="3.4" fill="${p.dark}"/><line x1="109" y1="85" x2="119" y2="84" stroke="${p.furDark}" stroke-width="2"/>`;
        mouthMarkup = `<path d="M 94 103 Q 100 100 106 103" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>`;
    } else if (activity === 'effort_hard') {
        eyesMarkup = `<path d="M 81 85 L 90 88 L 81 90" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M 119 85 L 110 88 L 119 90" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
        mouthMarkup = `<ellipse cx="100" cy="103" rx="4.5" ry="3.2" fill="${p.dark}"/><path d="M 98 104 Q 100 109 102 104 Z" fill="#F87171"/>`;
    }

    let leftArm = `<g class="anim-arm-l"><path d="M 83 114 L 71 128 L 81 135" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="82" cy="135" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
    let rightArm = `<g class="anim-arm-r"><path d="M 117 114 L 129 128 L 119 135" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="118" cy="135" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;

    if (activity === 'effort_hard') {
        leftArm = `<g><path d="M 83 116 L 76 138 L 86 154" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="86" cy="154" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
        rightArm = `<g><path d="M 117 116 L 124 138 L 114 154" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="114" cy="154" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'effort_fresh') {
        rightArm = `<g class="anim-wave-arm"><path d="M 117 114 L 132 92" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round"/><circle cx="133" cy="90" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'welcome') {
        rightArm = `<g class="anim-wave-arm"><path d="M 117 114 L 133 96" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round"/><circle cx="134" cy="94" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'warmup') {
        rightArm = `<g class="anim-stretch-arm"><path d="M 117 114 Q 134 94 112 72" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round"/><circle cx="110" cy="70" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'workout_rest') {
        rightArm = `<g class="anim-rest-arm"><path d="M 117 116 L 130 106" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round"/><rect x="128" y="92" width="9" height="16" rx="2.5" fill="#38BDF8" ${strokeAttr}/><rect x="130" y="89" width="5" height="3" rx="1" fill="${p.dark}"/><circle cx="130" cy="105" r="4.5" fill="${p.cream}" ${strokeAttr}/></g>`;
    }

    let stateExtras = '';
    if (activity === 'bedtime') {
        stateExtras = `<text x="134" y="62" fill="${p.accent}" font-size="11" font-weight="800" class="fx-float-1">Z</text><text x="144" y="50" fill="${p.accent}" font-size="9" font-weight="800" class="fx-float-2">z</text>`;
    } else if (activity === 'effort_solid' || activity === 'workout_active') {
        stateExtras = `<path d="M 136 74 Q 139 80 136 83 Q 133 80 136 74 Z" fill="#60A5FA" class="fx-float-1"/>`;
    } else if (activity === 'effort_hard') {
        stateExtras = `<path d="M 138 76 Q 141 82 138 85 Q 135 82 138 76 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 60 80 Q 63 86 60 89 Q 57 86 60 80 Z" fill="#60A5FA" class="fx-float-2"/><path d="M 140 94 Q 148 91 154 95" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>`;
    } else if (activity === 'effort_fresh') {
        stateExtras = `<polygon points="144,68 146.5,73.5 152.5,73.5 147.5,77 149.5,82.5 144,79 138.5,82.5 140.5,77 135.5,73.5 141.5,73.5" fill="#FBBF24" class="fx-trophy-star"/>`;
    } else if (activity === 'workout_rest') {
        stateExtras = `<path d="M 138 78 Q 146 75 152 79" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>`;
    } else if (activity === 'hydrating') {
        stateExtras = `<rect x="131" y="102" width="10" height="18" rx="3" fill="#38BDF8" ${strokeAttr}/><rect x="133" y="98" width="6" height="4" rx="1" fill="${p.dark}"/>`;
    }

    const torsoTilt = activity === 'effort_hard' ? 'transform="translate(0, 6)"' : '';

    return `
        <g class="${act.animClass} ${windClass}" ${stickerFilter}>
            <ellipse cx="100" cy="180" rx="26" ry="4.8" fill="#000000" class="anim-shadow"/>
            <g class="anim-tail">
                <path d="M 115 146 Q 152 146 150 112 Q 148 92 133 94 Q 118 98 113 134 Z" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 150 112 Q 148 92 133 94 Q 129 104 140 114 Z" fill="${p.cream}"/>
            </g>
            <g class="anim-leg-l">
                <rect x="86" y="154" width="8.5" height="17" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 78 171 Q 78 165 87 165 L 92 165 Q 97 165 97 171 L 97 177 L 78 177 Z" fill="${p.cream}" ${strokeAttr}/>
                <rect x="84" y="165" width="7.5" height="3.5" rx="1.5" fill="${p.sage}"/>
                <line x1="85" y1="170" x2="90" y2="170" stroke="${p.dark}" stroke-width="1.3" stroke-linecap="round"/>
                <rect x="78" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
            </g>
            <g class="anim-leg-r">
                <rect x="105.5" y="154" width="8.5" height="17" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 103 171 Q 103 165 108 165 L 113 165 Q 122 165 122 171 L 122 177 L 103 177 Z" fill="${p.cream}" ${strokeAttr}/>
                <rect x="108.5" y="165" width="7.5" height="3.5" rx="1.5" fill="${p.sage}"/>
                <line x1="110" y1="170" x2="115" y2="170" stroke="${p.dark}" stroke-width="1.3" stroke-linecap="round"/>
                <rect x="103" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
            </g>
            <g class="anim-body" ${torsoTilt}>
                ${leftArm}
                ${torsoMarkup}
                <path d="M 80 145 L 120 145 L 122 158 L 103 158 L 100 153 L 97 158 L 78 158 Z" fill="${p.dark}" ${strokeAttr}/>
                ${rightArm}
                <g class="anim-head">
                    <g class="anim-ear-l">
                        <polygon points="66,73 62,42 88,61" fill="${p.fur}" ${strokeAttr}/>
                        <polygon points="70,70 67,49 84,62" fill="${p.dark}"/>
                    </g>
                    <g>
                        <polygon points="134,73 138,42 112,61" fill="${p.fur}" ${strokeAttr}/>
                        <polygon points="130,70 133,49 116,62" fill="${p.dark}"/>
                    </g>
                    <path d="M 65 83 Q 65 55 100 55 Q 135 55 135 83 Q 135 111 100 112 Q 65 111 65 83 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 65 84 Q 84 85 100 91 Q 116 85 135 84 Q 133 111 100 112 Q 67 111 65 84 Z" fill="${p.cream}"/>
                    ${headAccessory}
                    ${eyesMarkup}
                    <ellipse cx="100" cy="95" rx="4.5" ry="3.2" fill="${p.dark}"/>
                    ${mouthMarkup}
                </g>
            </g>
            ${stateExtras}
        </g>
    `;
}

/**
 * 1. API: Renderiza únicamente al Zorro D1 con fondo transparente (ideal para Hero Banner y Tarjetas RPE).
 */
export function renderFoxOnly(options = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 25 160 165" class="w-full h-full overflow-visible">${buildFoxD1Group(options)}</svg>`;
}

/**
 * 2. API: Renderiza la escena completa 320x230 (Exterior con parallax, Casa con ventana climática y calendario, o Sala de Trofeos).
 */
export function renderDailyScene(options = {}) {
    const cfg = {
        activity: 'welcome',
        streak: 1,
        location: 'park',
        outfit: 'sporty',
        time: 'afternoon',
        weather: 'temperate',
        palette: 'editorial',
        strokeMode: 'none',
        ...options
    };
    const p = FOX_PALETTES[cfg.palette] || FOX_PALETTES.editorial;
    const t = FOX_TIME_CONFIGS[cfg.time] || FOX_TIME_CONFIGS.afternoon;
    const act = FOX_ACTIVITY_META[cfg.activity] || FOX_ACTIVITY_META.welcome;

    if (cfg.activity === 'trophies') {
        const has3 = cfg.streak >= 3;
        const has7 = cfg.streak >= 7;
        const has30 = cfg.streak >= 30;
        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" class="w-full h-full">
                <defs>
                    <linearGradient id="trophyWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10241F"/><stop offset="100%" stop-color="#1B3A32"/></linearGradient>
                    <radialGradient id="centerGlow" cx="50%" cy="55%" r="48%"><stop offset="0%" stop-color="#C6A463" stop-opacity="0.22"/><stop offset="100%" stop-color="#132A24" stop-opacity="0"/></radialGradient>
                </defs>
                <rect width="320" height="184" fill="url(#trophyWall)"/>
                <rect width="320" height="184" fill="url(#centerGlow)"/>
                <rect x="10" y="10" width="300" height="168" rx="12" fill="none" stroke="#C6A463" stroke-opacity="0.22" stroke-width="1.2"/>
                <path d="M 106 184 L 106 86 Q 160 44 214 86 L 214 184 Z" fill="#23493F" opacity="0.55" stroke="#C6A463" stroke-opacity="0.3" stroke-width="1"/>
                <rect y="184" width="320" height="46" fill="#27473E"/>
                <path d="M 96 184 L 224 184 L 244 222 L 76 222 Z" fill="${p.fur}" opacity="0.85"/>
                <path d="M 102 186 L 218 186 L 235 218 L 85 218 Z" fill="none" stroke="#C6A463" stroke-width="1.2" stroke-dasharray="4 3"/>
                <rect x="86" y="14" width="148" height="18" rx="9" fill="#0D1E19" stroke="#C6A463" stroke-width="1"/>
                <text x="160" y="25.5" text-anchor="middle" fill="#C6A463" font-size="7.5" font-weight="800" letter-spacing="1.4">VITRINA · RACHA ${cfg.streak} DÍAS</text>
                <g transform="translate(16, 40)">
                    <rect width="78" height="128" rx="6" fill="#162F28" stroke="#C6A463" stroke-opacity="0.45" stroke-width="1.5"/>
                    <rect x="4" y="64" width="70" height="4" rx="1" fill="#8C6239"/>
                    <rect x="4" y="122" width="70" height="6" rx="2" fill="#6E4B2A"/>
                    <g opacity="${has3 ? '1' : '0.24'}">
                        <rect x="11" y="14" width="26" height="36" rx="3" fill="#F6F5F0" stroke="#C6A463" stroke-width="1.8"/>
                        <line x1="16" y1="22" x2="32" y2="22" stroke="#132A24" stroke-width="1.6"/>
                        <line x1="16" y1="27" x2="29" y2="27" stroke="#7A9A90" stroke-width="1.4"/>
                        <circle cx="24" cy="40" r="4.2" fill="#C2644F"/>
                        <rect x="15" y="53" width="18" height="8" rx="2" fill="#0D1E19"/>
                        <text x="24" y="59" text-anchor="middle" fill="#C6A463" font-size="5.2" font-weight="800">3 DÍAS</text>
                    </g>
                    <g opacity="${has7 ? '1' : '0.24'}">
                        <polygon points="52,12 58,12 61,28 55,32 49,28" fill="#C2644F"/>
                        <circle cx="55" cy="36" r="10" fill="#FBBF24" stroke="#F59E0B" stroke-width="1.5"/>
                        <polygon points="55,30 57,34 61,34 58,37 59,41 55,38 51,41 52,37 49,34 53,34" fill="#FFFBEB"/>
                        <rect x="46" y="53" width="18" height="8" rx="2" fill="#0D1E19"/>
                        <text x="55" y="59" text-anchor="middle" fill="#C6A463" font-size="5.2" font-weight="800">7 DÍAS</text>
                    </g>
                    <rect x="12" y="96" width="7" height="26" rx="1" fill="${p.sage}"/>
                    <rect x="20" y="99" width="7" height="23" rx="1" fill="${p.fur}"/>
                    <rect x="28" y="94" width="7" height="28" rx="1" fill="#C6A463"/>
                    <polygon points="50,122 64,122 61,108 53,108" fill="${p.fur}"/>
                    <circle cx="57" cy="102" r="7" fill="#4D7C6F"/>
                </g>
                <g transform="translate(226, 40)">
                    <rect width="78" height="128" rx="6" fill="#162F28" stroke="#C6A463" stroke-opacity="0.45" stroke-width="1.5"/>
                    <rect x="4" y="64" width="70" height="4" rx="1" fill="#8C6239"/>
                    <rect x="4" y="122" width="70" height="6" rx="2" fill="#6E4B2A"/>
                    <g opacity="${has7 ? '1' : '0.24'}">
                        <path d="M 14 26 L 32 26 L 29 41 Q 23 46 17 41 Z" fill="#FBBF24"/>
                        <rect x="21" y="43" width="4" height="6" fill="#F59E0B"/>
                        <rect x="15" y="49" width="16" height="3.5" rx="1" fill="#F6F5F0"/>
                        <rect x="14" y="54" width="18" height="8" rx="2" fill="#0D1E19"/>
                        <text x="23" y="60" text-anchor="middle" fill="#C6A463" font-size="5" font-weight="800">META 7D</text>
                    </g>
                    <g opacity="${has30 ? '1' : '0.24'}">
                        <path d="M 44 20 L 66 20 L 62 40 Q 55 46 48 40 Z" fill="#C6A463"/>
                        <polygon points="55,8 57.5,13.5 63.5,13.5 58.5,17 60.5,22.5 55,19 49.5,22.5 51.5,17 46.5,13.5 52.5,13.5" fill="#FDE047" class="fx-trophy-star"/>
                        <rect x="53" y="42" width="4" height="7" fill="#C6A463"/>
                        <rect x="46" y="49" width="18" height="3.5" rx="1" fill="#F6F5F0"/>
                        <rect x="45" y="54" width="20" height="8" rx="2" fill="#0D1E19"/>
                        <text x="55" y="60" text-anchor="middle" fill="#FDE047" font-size="5" font-weight="800">30 DÍAS</text>
                    </g>
                    <g opacity="${has7 || cfg.activity === 'cycling' ? '1' : '0.3'}">
                        <circle cx="24" cy="107" r="7" fill="none" stroke="#FBBF24" stroke-width="2"/>
                        <circle cx="52" cy="107" r="7" fill="none" stroke="#FBBF24" stroke-width="2"/>
                        <polyline points="24,107 34,97 46,97 52,107" fill="none" stroke="#FDE047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <line x1="34" y1="97" x2="38" y2="107" stroke="#FDE047" stroke-width="2"/>
                        <rect x="18" y="114" width="40" height="6" rx="2" fill="#0D1E19"/>
                        <text x="38" y="118.5" text-anchor="middle" fill="#FDE047" font-size="4.6" font-weight="800">RUTA BICI</text>
                    </g>
                </g>
                <g transform="translate(60, 22)">${buildFoxD1Group(cfg)}</g>
            </svg>
        `;
    }

    let celestialMarkup = '';
    if (t.celestial === 'full_moon') {
        celestialMarkup = `<circle cx="242" cy="34" r="24" fill="#F8F1DC" opacity="0.16"/><circle cx="242" cy="34" r="15" fill="#F8F1DC"/>`;
    } else if (t.celestial === 'crescent_low') {
        celestialMarkup = `<circle cx="248" cy="54" r="14" fill="#E6D7B3"/><circle cx="254" cy="50" r="12" fill="${t.skyTop}"/>`;
    } else if (t.celestial === 'sun_high') {
        celestialMarkup = `<circle cx="252" cy="40" r="24" fill="#FDE047" opacity="0.25"/><circle cx="252" cy="40" r="15" fill="#FBBF24"/>`;
    } else {
        const sunY = t.celestial === 'sun_mid' ? 52 : (t.celestial === 'sun_low' ? 76 : 86);
        celestialMarkup = `<circle cx="254" cy="${sunY}" r="25" fill="${p.cream}" opacity="0.5"/><circle cx="254" cy="${sunY}" r="16" fill="${p.accent2}"/>`;
    }

    const starsMarkup = t.stars
        ? `<g fill="#F8F1DC"><circle cx="46" cy="32" r="1.6" class="fx-star"/><circle cx="110" cy="24" r="1.3" class="fx-star"/><circle cx="176" cy="38" r="1.8" class="fx-star"/><circle cx="292" cy="52" r="1.4" class="fx-star"/></g>`
        : '';

    if (act.indoor) {
        const now = new Date();
        const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
        const monthLabel = months[now.getMonth()];
        const dayNum = now.getDate();
        const wallColor = t.isNight ? '#243834' : '#EDE8DC';
        const floorColor = t.isNight ? '#332922' : '#C9B393';
        const trimColor = t.isNight ? '#192825' : '#D9D1C1';

        let shelfItems = `<rect x="242" y="68" width="6" height="16" rx="1" fill="${p.sage}"/><rect x="249" y="70" width="6" height="14" rx="1" fill="${p.fur}"/>`;
        if (cfg.streak >= 3) shelfItems += `<rect x="210" y="34" width="24" height="30" rx="3" fill="#FFFFFF" stroke="${p.accent}" stroke-width="2"/><circle cx="222" cy="56" r="3.5" fill="${p.accent}"/>`;
        if (cfg.streak >= 7) shelfItems += `<path d="M 264 71 L 274 71 L 272 79 Q 269 81 266 79 Z" fill="${p.accent}"/><rect x="265" y="82" width="8" height="2" rx="1" fill="${p.dark}"/>`;

        let roomProps = '';
        if (cfg.activity === 'tired') {
            roomProps = `<rect x="228" y="144" width="64" height="6" rx="2" fill="#8C6239"/><rect x="236" y="150" width="5" height="44" fill="#6E4B2A"/><rect x="279" y="150" width="5" height="44" fill="#6E4B2A"/><circle cx="246" cy="135" r="8" fill="${p.fur}"/><circle cx="246" cy="135" r="5.5" fill="#FFFFFF"/><rect x="264" y="133" width="13" height="11" rx="2" fill="#FFFFFF"/>`;
        } else if (cfg.activity === 'eating') {
            roomProps = `<rect x="226" y="148" width="68" height="6" rx="2" fill="#8C6239"/><rect x="236" y="154" width="5" height="40" fill="#6E4B2A"/><rect x="279" y="154" width="5" height="40" fill="#6E4B2A"/><path d="M 246 136 L 274 136 Q 272 148 260 148 Q 248 148 246 136 Z" fill="${p.sage}"/><circle cx="255" cy="135" r="4" fill="#65A30D"/><circle cx="264" cy="135" r="4" fill="${p.accent2}"/>`;
        } else if (cfg.activity === 'bedtime') {
            roomProps = `<rect x="218" y="142" width="84" height="32" rx="4" fill="${p.sage}"/><rect x="218" y="142" width="84" height="12" rx="3" fill="${p.cream}"/><rect x="274" y="134" width="22" height="10" rx="4" fill="#FFFFFF"/><rect x="296" y="122" width="6" height="58" rx="2" fill="#6E4B2A"/><rect x="216" y="156" width="6" height="24" rx="2" fill="#6E4B2A"/>`;
        } else if (cfg.activity === 'workout_rest') {
            roomProps = `<ellipse cx="160" cy="196" rx="68" ry="8" fill="${p.sage}" opacity="0.65"/><rect x="228" y="160" width="62" height="7" rx="3" fill="#8C6239"/><rect x="235" y="167" width="6" height="27" fill="#6E4B2A"/><rect x="277" y="167" width="6" height="27" fill="#6E4B2A"/><rect x="244" y="154" width="24" height="6" rx="2.5" fill="${p.cream}"/>`;
        } else {
            roomProps = `<ellipse cx="160" cy="196" rx="68" ry="8" fill="${p.sage}" opacity="0.85"/><rect x="242" y="178" width="24" height="4" rx="2" fill="${p.dark}"/><rect x="239" y="174" width="5" height="12" rx="1.5" fill="${p.sage}"/><rect x="264" y="174" width="5" height="12" rx="1.5" fill="${p.sage}"/>`;
        }

        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" class="w-full h-full">
                <defs>
                    <linearGradient id="winSkyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.skyTop}"/><stop offset="100%" stop-color="${t.skyBot}"/></linearGradient>
                    <clipPath id="windowClip"><rect x="28" y="32" width="96" height="84" rx="6"/></clipPath>
                </defs>
                <rect width="320" height="184" fill="${wallColor}"/>
                <rect y="178" width="320" height="6" fill="${trimColor}"/>
                <rect y="184" width="320" height="46" fill="${floorColor}"/>
                <g clip-path="url(#windowClip)">
                    <rect x="28" y="32" width="96" height="84" fill="url(#winSkyGrad)"/>
                    <g transform="translate(-145, 6) scale(0.85)">${starsMarkup}${celestialMarkup}</g>
                    <g transform="translate(-25, 10) scale(0.55)">${buildWeatherParticles(cfg.weather, true)}</g>
                    <path d="M 28 104 Q 76 96 124 104 L 124 116 L 28 116 Z" fill="${t.hillFront}"/>
                </g>
                <rect x="28" y="32" width="96" height="84" rx="6" fill="none" stroke="#8C6239" stroke-width="4.5"/>
                <line x1="76" y1="32" x2="76" y2="116" stroke="#8C6239" stroke-width="3"/>
                <line x1="28" y1="74" x2="124" y2="74" stroke="#8C6239" stroke-width="3"/>
                <rect x="23" y="115" width="106" height="5" rx="2" fill="#6E4B2A"/>
                <polygon points="38,115 48,115 46,106 40,106" fill="${p.fur}"/><circle cx="43" cy="102" r="5" fill="${p.sage}"/>
                <g transform="translate(244, 28)">
                    <rect width="42" height="44" rx="5" fill="#FFFFFF" stroke="${trimColor}" stroke-width="1.5"/>
                    <path d="M 0 5 Q 0 0 5 0 L 37 0 Q 42 0 42 5 L 42 13 L 0 13 Z" fill="${p.fur}"/>
                    <text x="21" y="9.5" text-anchor="middle" fill="#FFFFFF" font-size="6.5" font-weight="800" letter-spacing="0.8">${monthLabel}</text>
                    <text x="21" y="33" text-anchor="middle" fill="${p.dark}" font-size="17" font-weight="800">${dayNum}</text>
                </g>
                <rect x="236" y="84" width="56" height="4.5" rx="2" fill="#8C6239"/>
                ${shelfItems}
                ${roomProps}
                <g transform="translate(60, 22)">${buildFoxD1Group(cfg)}</g>
            </svg>
        `;
    }

    const isFast = cfg.activity === 'running' || cfg.activity === 'cycling';
    const speedClass = isFast ? 'parallax-fast' : (cfg.activity === 'walking' ? 'parallax-slow' : '');
    const clouds = `<g opacity="${t.isNight ? '0.12' : '0.65'}"><path d="M 36 62 Q 44 50 58 54 Q 68 48 76 58 Q 84 60 80 66 L 34 66 Q 30 64 36 62 Z" fill="#FFFFFF"/><path d="M 205 74 Q 212 65 224 68 Q 232 63 238 71 Q 244 73 240 78 L 203 78 Q 200 76 205 74 Z" fill="#FFFFFF"/></g>`;

    let horizonDetail = `<g opacity="0.85"><circle cx="44" cy="144" r="15" fill="${t.hillBack}"/><circle cx="254" cy="143" r="16" fill="${t.hillBack}"/></g>`;
    if (cfg.location === 'urban') {
        horizonDetail = `<g opacity="0.55"><rect x="30" y="124" width="18" height="36" rx="2" fill="${t.hillBack}"/><rect x="246" y="120" width="20" height="40" rx="2" fill="${t.hillBack}"/></g>`;
    } else if (cfg.location === 'coastal') {
        horizonDetail = `<path d="M 0 152 Q 160 148 320 152 L 320 172 L 0 172 Z" fill="#5D9AA6" opacity="0.55"/>`;
    } else if (cfg.location === 'suburb') {
        horizonDetail = `<g opacity="0.75"><path d="M 38 156 L 38 142 L 50 133 L 62 142 L 62 156 Z" fill="${t.hillBack}"/><path d="M 248 155 L 248 143 L 258 135 L 268 143 L 268 155 Z" fill="${t.hillBack}"/></g>`;
    } else if (cfg.location === 'rural') {
        horizonDetail = `<circle cx="54" cy="146" r="11" fill="${t.hillBack}"/><circle cx="264" cy="147" r="10" fill="${t.hillBack}"/>`;
    }

    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" class="w-full h-full">
            <defs><linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.skyTop}"/><stop offset="100%" stop-color="${t.skyBot}"/></linearGradient></defs>
            <rect width="320" height="230" fill="url(#skyGrad)"/>
            ${starsMarkup}
            ${celestialMarkup}
            <g class="${speedClass}">${clouds}<g transform="translate(320, 0)">${clouds}</g></g>
            <g class="${speedClass}">${horizonDetail}<g transform="translate(320, 0)">${horizonDetail}</g></g>
            <path d="M 0 158 Q 85 144 170 155 Q 250 164 320 152 L 320 230 L 0 230 Z" fill="${t.hillBack}"/>
            <path d="M 0 172 Q 155 158 320 173 L 320 230 L 0 230 Z" fill="${t.hillFront}"/>
            ${buildWeatherParticles(cfg.weather, false)}
            <g transform="translate(60, 22)">${buildFoxD1Group(cfg)}</g>
        </svg>
    `;
}

/**
 * 3. API: Renderiza el Banner Panorámico Full-Width (600x230) para rutina activa ('workout_active') o descanso ('workout_rest').
 */
export function renderRoutineBanner(mode = 'workout_active', options = {}) {
    const cfg = { time: 'afternoon', weather: 'temperate', palette: 'editorial', ...options };
    const p = FOX_PALETTES[cfg.palette] || FOX_PALETTES.editorial;
    const t = FOX_TIME_CONFIGS[cfg.time] || FOX_TIME_CONFIGS.afternoon;
    const isRest = mode === 'workout_rest';

    const now = new Date();
    const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    const wallColor = t.isNight ? '#1E312D' : '#EDE8DC';
    const floorColor = t.isNight ? '#2C231D' : '#C9B393';
    const trimColor = t.isNight ? '#152320' : '#D9D1C1';
    const orbMarkup = t.isNight ? `<circle cx="96" cy="54" r="13" fill="#F8F1DC"/>` : `<circle cx="96" cy="54" r="14" fill="${p.accent2}"/>`;

    const rightProps = isRest
        ? `<rect x="430" y="164" width="90" height="8" rx="3" fill="#8C6239"/><rect x="440" y="172" width="7" height="32" fill="#6E4B2A"/><rect x="503" y="172" width="7" height="32" fill="#6E4B2A"/><rect x="454" y="157" width="34" height="7" rx="3" fill="${p.cream}"/>`
        : `<rect x="442" y="186" width="32" height="5" rx="2" fill="${p.dark}"/><rect x="438" y="181" width="6" height="15" rx="2" fill="${p.sage}"/><rect x="472" y="181" width="6" height="15" rx="2" fill="${p.sage}"/><circle cx="496" cy="188" r="10" fill="${p.fur}"/>`;

    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 230" preserveAspectRatio="xMidYMid slice" class="w-full h-full">
            <defs>
                <linearGradient id="routineWinGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.skyTop}"/><stop offset="100%" stop-color="${t.skyBot}"/></linearGradient>
                <clipPath id="routineWinClip"><rect x="42" y="30" width="116" height="88" rx="8"/></clipPath>
            </defs>
            <rect width="600" height="186" fill="${wallColor}"/>
            <rect y="180" width="600" height="6" fill="${trimColor}"/>
            <rect y="186" width="600" height="44" fill="${floorColor}"/>
            <g clip-path="url(#routineWinClip)">
                <rect x="42" y="30" width="116" height="88" fill="url(#routineWinGrad)"/>
                ${orbMarkup}
                <g transform="translate(10, 8) scale(0.65)">${buildWeatherParticles(cfg.weather, true)}</g>
                <path d="M 42 106 Q 100 96 158 106 L 158 118 L 42 118 Z" fill="${t.hillFront}"/>
            </g>
            <rect x="42" y="30" width="116" height="88" rx="8" fill="none" stroke="#8C6239" stroke-width="5"/>
            <line x1="100" y1="30" x2="100" y2="118" stroke="#8C6239" stroke-width="3.5"/>
            <line x1="42" y1="74" x2="158" y2="74" stroke="#8C6239" stroke-width="3.5"/>
            <rect x="36" y="117" width="128" height="6" rx="2.5" fill="#6E4B2A"/>
            <g transform="translate(504, 28)">
                <rect width="46" height="48" rx="6" fill="#FFFFFF" stroke="${trimColor}" stroke-width="1.5"/>
                <path d="M 0 6 Q 0 0 6 0 L 40 0 Q 46 0 46 6 L 46 14 L 0 14 Z" fill="${p.fur}"/>
                <text x="23" y="10" text-anchor="middle" fill="#FFFFFF" font-size="7" font-weight="800" letter-spacing="0.8">${months[now.getMonth()]}</text>
                <text x="23" y="36" text-anchor="middle" fill="${p.dark}" font-size="18" font-weight="800">${now.getDate()}</text>
            </g>
            <ellipse cx="300" cy="199" rx="92" ry="9" fill="${p.sage}" opacity="${isRest ? '0.65' : '0.88'}"/>
            ${rightProps}
            <g transform="translate(200, 22)">${buildFoxD1Group({ ...cfg, activity: mode })}</g>
        </svg>
    `;
}

/**
 * 4. API Sonora: Reproduce el silbato deportivo vía Web Audio API (offline).
 * - count = 1: inicio de ejercicio/actividad
 * - count = 2: fin de serie/descanso
 */
let _sharedAudioCtx = null;
export function playWhistle(count = 1) {
    if (typeof window === 'undefined') return;
    try {
        if (!_sharedAudioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            _sharedAudioCtx = new Ctx();
        }
        if (_sharedAudioCtx.state === 'suspended') _sharedAudioCtx.resume();

        const playOnce = (startTime, duration) => {
            const osc = _sharedAudioCtx.createOscillator();
            const lfo = _sharedAudioCtx.createOscillator();
            const lfoGain = _sharedAudioCtx.createGain();
            const gain = _sharedAudioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(2680, startTime);
            osc.frequency.exponentialRampToValueAtTime(2920, startTime + 0.06);
            osc.frequency.setValueAtTime(2880, startTime + duration - 0.05);
            osc.frequency.exponentialRampToValueAtTime(2550, startTime + duration);

            lfo.type = 'sine';
            lfo.frequency.setValueAtTime(38, startTime);
            lfoGain.gain.setValueAtTime(115, startTime);

            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);

            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.exponentialRampToValueAtTime(0.22, startTime + 0.03);
            gain.gain.setValueAtTime(0.2, startTime + duration - 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

            osc.connect(gain);
            gain.connect(_sharedAudioCtx.destination);
            osc.start(startTime);
            lfo.start(startTime);
            osc.stop(startTime + duration + 0.02);
            lfo.stop(startTime + duration + 0.02);
        };

        const now = _sharedAudioCtx.currentTime + 0.02;
        if (count === 1) {
            playOnce(now, 0.36);
        } else {
            playOnce(now, 0.28);
            playOnce(now + 0.42, 0.38);
        }
    } catch (_) {
        // Silencio seguro si el navegador bloquea autoplay sin gesto previo
    }
}