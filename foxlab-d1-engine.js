/**
 * ============================================================================
 * FOXLAB D1 — MOTOR VECTORIAL Y SONORO AUTOCONTENIDO PARA PWA
 * ============================================================================
 * Módulo puro (Zero-UI, sin paneles de prueba) diseñado para ser consumido
 * directamente por el código de la PWA (React, Vue, Angular, Svelte o Vanilla JS).
 *
 * Incluye:
 * - 22 estados/posturas del Zorro D1 (Bienvenida, Ciclismo x4: listo/en curso/pausa/completado,
 *   Carrera, Caminata, Trote por bloques CaCo, Elongación, 4 niveles de esfuerzo RPE,
 *   Rutina activa/descanso, Casa, Ropa de dormir dinámica y Sala de Trofeos).
 * - Widget de Hidratación Visual (`renderHydrationTableSVG` / `renderHydrationCard`):
 *   Mesa dinámica donde se apilan botellitas (500 ml) y bidones (2000 ml) según los ml tomados.
 * - 6 vestimentas + 5 variaciones de ropa de dormir según clima.
 * - 5 entornos exteriores con parallax dinámico + interiores con ventana climática
 *   y calendario dinámico del día.
 * - 6 franjas horarias y 8 condiciones climáticas con partículas SVG.
 * - Pantalla Principal Inmersiva Full-Viewport (`renderImmersiveWorkoutStage`).
 * - Sintetizador Web Audio API offline para silbato deportivo (1 pitido inicio / 2 fin).
 * ============================================================================
 */

import {
    calculateHydrationDisplay,
    getHydrationVisualState,
    isSleepDurationBelowThreshold,
} from './physical-calculations.js';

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
@keyframes bottlePop { 0% { transform: translateY(6px) scale(0.92); opacity: 0.4; } 100% { transform: translateY(0px) scale(1); opacity: 1; } }

.anim-body { transform-origin: 100px 150px; animation: foxBreathe 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.anim-head { transform-origin: 100px 110px; animation: foxHeadBob 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.4s infinite; }
.anim-tail { transform-origin: 120px 146px; animation: foxTailWag 3s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.6s infinite; }
.anim-ear-l { transform-origin: 78px 76px; animation: earTwitch 5.2s ease-in-out infinite; }
.anim-shadow { transform-origin: 100px 180px; animation: shadowPulse 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.state-welcome .anim-wave-arm { transform-origin: 116px 118px; animation: foxWaveArm 1.45s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-warmup .anim-body { transform-origin: 100px 154px; animation: foxStretchTilt 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-warmup .anim-stretch-arm { transform-origin: 116px 116px; animation: foxStretchArm 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-idle-sweat .anim-body { animation: foxBreathe 2.4s ease-in-out infinite; }
.idle-bike-ready .anim-body { animation: foxBreathe 2.6s ease-in-out infinite; }
.idle-bike-water .anim-bike-water-arm { transform-origin: 65px 116px; animation: restSip 2.6s ease-in-out infinite; }
.state-effort_hard .anim-body { transform-origin: 100px 155px; animation: foxPantHeavy 0.95s ease-in-out infinite; }
.state-effort_wiped .anim-wiped-chest { transform-origin: 100px 168px; animation: foxPantHeavy 1.8s ease-in-out infinite; }
.state-strength-rpe-solid .anim-body { animation: foxBreathe 2.6s ease-in-out infinite; }
.state-strength-rpe-hard .anim-body { animation: foxPantHeavy 0.95s ease-in-out infinite; }
.state-strength-rpe-wiped .anim-wiped-chest { animation: foxPantHeavy 1.35s ease-in-out infinite; }

.state-running .anim-side-body { transform-origin: 100px 148px; animation: sideRunBody 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running .anim-side-leg-a { transform-origin: 98px 150px; animation: sideLegStrideA 0.56s linear infinite; }
.state-running .anim-side-leg-b { transform-origin: 98px 150px; animation: sideLegStrideB 0.56s linear infinite; }
.state-running .anim-side-arm-a { transform-origin: 100px 118px; animation: sideArmSwingA 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running .anim-side-arm-b { transform-origin: 100px 118px; animation: sideArmSwingB 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running .anim-shadow { animation: shadowPulse 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-running-rpe-hard .anim-side-body,
.state-running-rpe-hard .anim-side-leg-a,
.state-running-rpe-hard .anim-side-leg-b,
.state-running-rpe-hard .anim-side-arm-a,
.state-running-rpe-hard .anim-side-arm-b,
.state-running-rpe-hard .anim-shadow { animation-duration: 0.46s; }
.state-running-rpe-wiped .anim-side-body,
.state-running-rpe-wiped .anim-side-leg-a,
.state-running-rpe-wiped .anim-side-leg-b,
.state-running-rpe-wiped .anim-side-arm-a,
.state-running-rpe-wiped .anim-side-arm-b,
.state-running-rpe-wiped .anim-shadow { animation-duration: 0.72s; }

.state-walking .anim-side-body { transform-origin: 100px 148px; animation: sideWalkBody 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking .anim-side-leg-a { transform-origin: 98px 150px; animation: walkLegFront 1.35s linear infinite; }
.state-walking .anim-side-leg-b { transform-origin: 98px 150px; animation: walkLegBack 1.35s linear infinite; }
.state-walking .anim-side-arm-a { transform-origin: 100px 118px; animation: walkArmFront 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking .anim-side-arm-b { transform-origin: 100px 118px; animation: walkArmBack 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking .anim-shadow { animation: shadowPulse 1.35s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-walking-rpe-hard .anim-side-body,
.state-walking-rpe-hard .anim-side-leg-a,
.state-walking-rpe-hard .anim-side-leg-b,
.state-walking-rpe-hard .anim-side-arm-a,
.state-walking-rpe-hard .anim-side-arm-b,
.state-walking-rpe-hard .anim-shadow { animation-duration: 1.05s; }
.state-walking-rpe-wiped .anim-side-body,
.state-walking-rpe-wiped .anim-side-leg-a,
.state-walking-rpe-wiped .anim-side-leg-b,
.state-walking-rpe-wiped .anim-side-arm-a,
.state-walking-rpe-wiped .anim-side-arm-b,
.state-walking-rpe-wiped .anim-shadow { animation-duration: 1.6s; }

.state-cycling .anim-bike-group { animation: bikeBounce 0.6s ease-in-out infinite; }
.state-cycling .anim-wheel-rear { transform-origin: 64px 160px; animation: wheelSpin 0.8s linear infinite; }
.state-cycling .anim-wheel-front { transform-origin: 138px 160px; animation: wheelSpin 0.8s linear infinite; }
.state-cycling .anim-pedal-leg-a { transform-origin: 96px 138px; animation: pedalLegA 0.7s ease-in-out infinite; }
.state-cycling .anim-pedal-leg-b { transform-origin: 96px 138px; animation: pedalLegB 0.7s ease-in-out infinite; }
.state-cycling-rpe-hard .anim-bike-group { animation-duration: 0.48s; }
.state-cycling-rpe-hard .anim-wheel-rear,
.state-cycling-rpe-hard .anim-wheel-front { animation-duration: 0.66s; }
.state-cycling-rpe-hard .anim-pedal-leg-a,
.state-cycling-rpe-hard .anim-pedal-leg-b { animation-duration: 0.58s; }
.state-cycling-rpe-max .anim-bike-group { animation-duration: 0.4s; }
.state-cycling-rpe-max .anim-wheel-rear,
.state-cycling-rpe-max .anim-wheel-front { animation-duration: 0.55s; }
.state-cycling-rpe-max .anim-pedal-leg-a,
.state-cycling-rpe-max .anim-pedal-leg-b { animation-duration: 0.48s; }
.state-cycling_tired_ride .anim-bike-group { animation-duration: 0.85s; }
.state-cycling_tired_ride .anim-wheel-rear,
.state-cycling_tired_ride .anim-wheel-front { animation-duration: 1.05s; }
.state-cycling_tired_ride .anim-pedal-leg-a,
.state-cycling_tired_ride .anim-pedal-leg-b { animation-duration: 0.92s; }
.state-effort_hard-bici .anim-bike-group { animation-duration: 0.55s; }
.state-effort_hard-bici .anim-wheel-rear,
.state-effort_hard-bici .anim-wheel-front { animation-duration: 0.72s; }
.state-effort_hard-bici .anim-pedal-leg-a,
.state-effort_hard-bici .anim-pedal-leg-b { animation-duration: 0.62s; }
.state-effort_wiped-bici .anim-wiped-chest { animation: foxPantHeavy 1.05s ease-in-out infinite; }

.state-indoor .anim-body { animation: sideRunBody 0.7s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-body { transform-origin: 100px 155px; animation: squatBody 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-arm-l { transform-origin: 83px 116px; animation: squatArms 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-arm-r { transform-origin: 117px 116px; animation: squatArms 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_active .anim-leg-l,
.state-workout_active .anim-leg-r { transform-origin: 100px 175px; animation: squatLegs 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-workout_rest .anim-rest-arm { transform-origin: 117px 118px; animation: restSip 2.6s ease-in-out infinite; }

.state-streak .anim-body,
.state-trophies .anim-body { animation: foxBreathe 1.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-streak .anim-wave-arm { transform-origin: 116px 118px; animation: foxWaveArm 1.45s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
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
.anim-bottle-pop { animation: bottlePop 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }

@media (prefers-reduced-motion: reduce) {
  .anim-body, .anim-head, .anim-tail, .anim-ear-l, .anim-shadow,
  .anim-wave-arm, .anim-stretch-arm, .anim-side-body, .anim-side-leg-a,
  .anim-side-leg-b, .anim-side-arm-a, .anim-side-arm-b, .anim-bike-group,
  .anim-wheel-rear, .anim-wheel-front, .anim-pedal-leg-a, .anim-pedal-leg-b,
  .anim-arm-l, .anim-arm-r, .anim-leg-l, .anim-leg-r, .anim-rest-arm,
  .fx-float-1, .fx-float-2, .fx-rain-1, .fx-rain-2, .fx-rain-3,
  .fx-wind-1, .fx-wind-2, .fx-heat, .fx-star, .fx-trophy-star,
  .parallax-fast, .parallax-slow, .anim-bottle-pop {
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
    cycling_ready: { label: 'Listo p/ bici', title: 'Listo para salir a pedalear', desc: 'Casco abrochado y bici preparada. ¡Cuando quieras arrancamos!', indoor: false, animClass: '' },
    cycling: { label: 'Ciclismo', title: 'Ruta en Bicicleta', desc: 'Pedaleando constante y disfrutando el recorrido.', indoor: false, animClass: 'state-cycling' },
    cycling_pause: { label: 'Pausa en bici', title: 'Pausa en el recorrido', desc: 'Bajando un cambio junto a la bici para tomar aire.', indoor: false, animClass: '' },
    cycling_done: { label: 'Bici completada', title: '¡Ruta en bici completada!', desc: 'Gran salida sobre ruedas. Suma directo a tu progreso.', indoor: false, animClass: 'state-streak' },
    'idle-bike-ready': { label: 'Bici lista', title: 'Listo para pedalear', desc: 'La bici está preparada para arrancar.', indoor: false, animClass: 'idle-bike-ready' },
    'idle-bike-water': { label: 'Pausa con agua', title: 'Tomando agua junto a la bici', desc: 'Una pausa para hidratarte antes de seguir.', indoor: false, animClass: 'idle-bike-water' },
    cycling_tired_ride: { label: 'Pedaleo cansado', title: 'Pedaleando con esfuerzo', desc: 'El ritmo sigue, aunque ya se siente exigente.', indoor: false, animClass: 'state-cycling state-cycling_tired_ride' },
    cycling_effort_hard: { label: 'Bici: muy exigente', title: 'Esfuerzo intenso en bici', desc: 'Recuperando después de una salida intensa.', indoor: false, animClass: 'state-cycling state-effort_hard-bici' },
    cycling_effort_wiped: { label: 'Bici: al límite', title: 'Al límite después de pedalear', desc: 'Terminaste sin resto; toca recuperar.', indoor: false, animClass: 'state-effort_wiped-bici' },
    cycling_rpe_fresh: { label: 'RPE en bici: entero', title: 'Esfuerzo en bici: entero', desc: 'Terminaste con resto para seguir pedaleando.', indoor: false, animClass: 'state-streak' },
    cycling_rpe_steady: { label: 'RPE en bici: sostenido', title: 'Esfuerzo en bici: sostenido', desc: 'Buen esfuerzo, recuperando junto a la bicicleta.', indoor: false, animClass: '' },
    cycling_rpe_hard: { label: 'RPE en bici: exigente', title: 'Esfuerzo en bici: exigente', desc: 'Una salida intensa; tomándote un momento para recuperar.', indoor: false, animClass: 'state-cycling-rpe-hard' },
    cycling_rpe_max: { label: 'RPE en bici: máximo', title: 'Esfuerzo en bici: máximo', desc: 'Terminaste al límite; descansá antes de volver a pedalear.', indoor: false, animClass: 'state-cycling-rpe-max' },
    running: { label: 'Corriendo', title: 'Cardio / Corriendo', desc: 'Ritmo constante y buena respiración.', indoor: false, animClass: 'state-running' },
    walking: { label: 'Caminando', title: 'Caminata diaria', desc: 'Paso tranquilo para despejar la mente.', indoor: false, animClass: 'state-walking' },
    run_walk_block: { label: 'Trote por bloques', title: 'Trote por bloques (CaCo)', desc: 'Alternando intervalos de trote suave y caminata.', indoor: false, animClass: 'state-running' },
    warmup: { label: 'Preparándose', title: 'Elongación y movilidad', desc: 'Estirando suave antes de arrancar.', indoor: false, animClass: 'state-warmup' },
    impatient: { label: 'Impaciente', title: 'Esperando tu entrenamiento', desc: 'La rutina planificada quedó pendiente; tu zorrito te espera.', indoor: true, animClass: 'state-workout_active' },
    effort_recovery: { label: 'Post: Muy suave', title: 'Recuperación suave', desc: 'Terminaste con una sensación muy liviana.', indoor: true, animClass: 'state-warmup', rpe: 'RPE 1-2' },
    effort_fresh: { label: 'Post: Entero', title: 'Post-serie: Entero y con resto', desc: '¡Sobrado de energía! Listo para seguir sumando.', indoor: true, animClass: 'state-streak', rpe: 'RPE 3-4' },
    effort_solid: { label: 'Post: Buen trabajo', title: 'Post-serie: Buen esfuerzo', desc: 'Buen trabajo cumplido. Sumando constancia.', indoor: true, animClass: '', rpe: 'RPE 5-6' },
    effort_tempo: { label: 'Post: Exigente', title: 'Esfuerzo exigente', desc: 'Una sesión exigente, con esfuerzo sostenido.', indoor: true, animClass: 'state-workout_rest', rpe: 'RPE 7' },
    'idle-sweat': { label: 'Recuperando', title: 'Recuperando el aire', desc: 'Un momento para bajar el ritmo y respirar.', indoor: false, animClass: 'idle-sweat state-idle-sweat' },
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
    activeWorkoutMode = null, // 'workout_active' | 'workout_rest' | 'running' | 'walking' | 'run_walk_block' | 'cycling' | 'cycling_ready' | null
    recentEffortRpe = null,   // 'effort_fresh' | 'effort_solid' | 'effort_hard' | 'effort_wiped' | null
    lastActivityType = null,  // 'cycling_ready' | 'cycling' | 'cycling_pause' | 'cycling_done' | 'running' | 'walking' | 'run_walk_block' | 'warmup' | 'indoor' | 'eating' | 'hydrating' | 'streak' | null
    sleepMinutes = null,
    sleepwear = 'auto',       // 'auto' | 'slips_black' | 'slips_sage' | 'boxers' | 'pajama' | 'pajama_terracotta'
    weather = 'temperate',
    time = 'afternoon',
    location = 'park',
    streakDays = 1
} = {}) {
    const weatherCfg = FOX_WEATHER_CONFIGS[weather] || FOX_WEATHER_CONFIGS.temperate;
    const autoOutfit = weatherCfg.autoOutfit;

    if (isRouteTrophies) {
        return { activity: 'trophies', weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
    }
    if (activeWorkoutMode && FOX_ACTIVITY_META[activeWorkoutMode]) {
        return { activity: activeWorkoutMode, weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
    }
    if (recentEffortRpe && FOX_ACTIVITY_META[recentEffortRpe]) {
        return { activity: recentEffortRpe, weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
    }
    if (lastActivityType && FOX_ACTIVITY_META[lastActivityType]) {
        return { activity: lastActivityType, weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
    }
    if (isSleepDurationBelowThreshold(sleepMinutes, 360)) {
        return { activity: 'tired', weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
    }
    if (weather === 'rainy' || weather === 'storm') {
        return { activity: 'indoor', weather, time, location, outfit: 'raincoat', sleepwear, streak: streakDays };
    }
    if (time === 'midnight' || time === 'dawn') {
        return { activity: 'bedtime', weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
    }
    return { activity: 'welcome', weather, time, location, outfit: autoOutfit, sleepwear, streak: streakDays };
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

function buildWipedFoxD1(p, strokeAttr, stickerFilter, isStrengthEffort = false, isCyclingEffort = false) {
    return `
        <g class="state-effort_wiped ${isStrengthEffort ? 'state-strength-rpe-wiped' : ''} ${isCyclingEffort ? 'state-effort_wiped-bici' : ''}" ${stickerFilter}>
            ${isCyclingEffort ? `
                <g fill="none" stroke="${p.dark}" stroke-width="2.8" opacity="0.62">
                    <circle cx="40" cy="166" r="16"/>
                    <circle cx="164" cy="166" r="16"/>
                    <path d="M 40 166 L 72 142 L 96 166 L 164 166 L 132 136 L 101 140 L 72 142 Z" stroke="${p.fur}"/>
                    <path d="M 130 136 L 143 132 M 70 142 L 66 137 M 137 132 L 147 132"/>
                </g>
            ` : ''}
            ${isStrengthEffort ? `
                <rect x="18" y="158" width="164" height="24" rx="8" fill="${p.sage}" opacity="0.35"/>
                <g transform="translate(0, 0)">
                    <rect x="151" y="168" width="20" height="4" rx="2" fill="${p.dark}"/>
                    <rect x="147" y="164" width="5" height="12" rx="1.5" fill="${p.accent}"/>
                    <rect x="170" y="164" width="5" height="12" rx="1.5" fill="${p.accent}"/>
                </g>
            ` : ''}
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

function buildCyclingEffortHardFoxD1(p, palette, outfit, weather, strokeMode, stickerFilter) {
    const bike = `
        <g transform="translate(14, 0)">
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
    `;
    const fox = buildFoxD1Group({ activity: 'effort_hard', outfit, weather, palette, strokeMode });
    return `<g class="state-effort_hard-bici" ${stickerFilter}>${bike}${fox}</g>`;
}

export function buildCyclingWipedFoxD1(p = FOX_PALETTE, strokeAttr = '', stickerFilter = '') {
    return `
        <g class="state-effort_wiped state-effort_wiped-bici" ${stickerFilter}>
            <ellipse cx="104" cy="180" rx="64" ry="5" fill="#000000" opacity="0.16"/>
            <g transform="translate(26, -6) rotate(-14 100 160)">
                <circle cx="64" cy="160" r="18" fill="none" stroke="${p.dark}" stroke-width="3.2"/>
                <circle cx="64" cy="160" r="14" fill="none" stroke="${p.cream}" stroke-width="1"/>
                <circle cx="64" cy="160" r="3" fill="${p.accent}"/>
                <circle cx="136" cy="160" r="18" fill="none" stroke="${p.dark}" stroke-width="3.2"/>
                <circle cx="136" cy="160" r="14" fill="none" stroke="${p.cream}" stroke-width="1"/>
                <circle cx="136" cy="160" r="3" fill="${p.accent}"/>
                <g fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="64,160 88,134 98,158" stroke="${p.fur}" stroke-width="3"/>
                    <line x1="88" y1="134" x2="120" y2="134" stroke="${p.fur}" stroke-width="3"/>
                    <line x1="98" y1="158" x2="120" y2="134" stroke="${p.fur}" stroke-width="3"/>
                    <line x1="117" y1="126" x2="136" y2="160" stroke="${p.dark}" stroke-width="2.8"/>
                    <path d="M 116 126 L 123 120 Q 129 120 128 126" stroke="${p.dark}" stroke-width="2.6"/>
                    <line x1="86" y1="134" x2="84" y2="127" stroke="${p.dark}" stroke-width="2.6"/>
                    <rect x="78" y="124" width="13" height="4" rx="2" fill="${p.dark}"/>
                </g>
            </g>
            <path d="M 48 168 Q 22 172 22 156 Q 22 144 35 148 Q 45 152 52 162 Z" fill="${p.fur}" ${strokeAttr}/>
            <path d="M 22 156 Q 22 144 35 148 Q 34 155 26 160 Z" fill="${p.cream}"/>
            <path d="M 66 168 L 88 171 L 96 165" fill="none" stroke="${p.fur}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M 94 162 Q 100 162 100 169 L 100 176 L 91 176 L 91 165 Z" fill="${p.cream}"/>
            <rect x="98" y="162" width="3" height="14" rx="1" fill="${p.dark}"/>
            <g class="anim-wiped-chest">
                <path d="M 46 136 L 74 140 L 72 172 L 42 168 Z" fill="${p.sage}"/>
                <rect x="44" y="150" width="29" height="5" transform="rotate(6 58 152)" fill="${p.dark}"/>
                <path d="M 42 167 L 72 171 L 70 179 L 41 176 Z" fill="${p.dark}"/>
                <path d="M 46 146 L 34 162 L 42 172" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="43" cy="173" r="4.2" fill="${p.cream}" ${strokeAttr}/>
                <path d="M 72 144 L 84 156 L 92 152" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="93" cy="151" r="4.2" fill="${p.cream}" ${strokeAttr}/>
            </g>
            <g transform="translate(56, 114) rotate(-24)">
                <polygon points="-22,-10 -26,-36 -4,-20" fill="${p.fur}"/>
                <polygon points="22,-10 26,-36 4,-20" fill="${p.fur}"/>
                <ellipse cx="0" cy="0" rx="26" ry="22" fill="${p.fur}" ${strokeAttr}/>
                <path d="M -26 1 Q -11 2 0 7 Q 11 2 26 1 Q 24 22 0 23 Q -24 22 -26 1 Z" fill="${p.cream}"/>
                <path d="M -24 -13 Q 0 -32 24 -13 L 25 -8 Q 0 -14 -25 -8 Z" fill="${p.sage}"/>
                <path d="M -14 -2 L -8 4 M -8 -2 L -14 4" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                <path d="M 8 -2 L 14 4 M 14 -2 L 8 4" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                <ellipse cx="0" cy="9" rx="3.8" ry="2.6" fill="${p.dark}"/>
                <path d="M -4 14 Q 0 17 4 14" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                <path d="M 1 15 Q 4 21 0 22 Q -3 21 -1 15 Z" fill="#F87171"/>
            </g>
            <path d="M 38 86 Q 34 76 40 68" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" class="fx-float-1"/>
            <path d="M 74 88 Q 80 78 74 70" fill="none" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round" class="fx-float-2"/>
        </g>
    `;
}

function buildCyclingParkedFoxD1(p, actKey, outfit, strokeAttr, stickerFilter, windClass) {
    const effortLevel = actKey.startsWith('cycling_rpe_') ? actKey.slice('cycling_rpe_'.length) : '';
    const isHard = effortLevel === 'hard' || effortLevel === 'max';
    const isMax = effortLevel === 'max';
    const isDone = actKey === 'cycling_done' || effortLevel === 'fresh';
    const isReady = actKey === 'cycling_ready' || actKey === 'idle-bike-ready';
    const isWater = actKey === 'idle-bike-water';
    const poseClass = actKey === 'idle-bike-ready' || isWater ? actKey : '';
    const effortClass = effortLevel ? `state-cycling-rpe-${effortLevel}` : '';
    let jerseyFill = p.sage;
    let stripeFill = p.dark;
    if (outfit === 'pro') { jerseyFill = p.dark; stripeFill = p.accent; }
    else if (outfit === 'casual') { jerseyFill = p.cream; stripeFill = p.sageLight; }
    else if (outfit === 'raincoat') { jerseyFill = '#EAB308'; stripeFill = '#A16207'; }

    const eyesMarkup = outfit === 'summer'
        ? `<rect x="61" y="82" width="16" height="9" rx="2.5" fill="${p.dark}"/><rect x="85" y="82" width="16" height="9" rx="2.5" fill="${p.dark}"/><line x1="77" y1="86" x2="85" y2="86" stroke="${p.dark}" stroke-width="2"/>`
        : isDone
            ? `<path d="M 64 88 Q 69 82 74 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/><path d="M 88 88 Q 93 82 98 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`
            : isHard
                ? `<path d="M 63 87 Q 69 92 75 87" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/><path d="M 87 87 Q 93 92 99 87" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`
            : `<circle cx="69" cy="87" r="3.8" fill="${p.dark}"/><circle cx="67.8" cy="85.8" r="1.2" fill="#FFFFFF"/><circle cx="93" cy="87" r="3.8" fill="${p.dark}"/><circle cx="91.8" cy="85.8" r="1.2" fill="#FFFFFF"/>`;

    const leftArm = isDone
        ? `<g class="anim-wave-arm" style="transform-origin: 65px 116px;"><path d="M 65 116 L 51 94" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="92" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`
        : isReady
            ? `<g><path d="M 65 116 L 54 128 L 63 136" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="136" r="4.5" fill="${p.cream}" ${strokeAttr}/></g>`
            : isMax
                ? `<g><path d="M 65 116 L 54 130 L 68 148" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="69" cy="149" r="4.5" fill="${p.cream}" ${strokeAttr}/></g>`
                : `<g${isWater ? ' class="anim-bike-water-arm"' : ''}><path d="M 65 116 L 54 130 L 63 135" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="135" r="4.5" fill="${p.cream}" ${strokeAttr}/><rect x="52" y="122" width="8" height="14" rx="2.5" fill="#38BDF8" ${strokeAttr}/><rect x="54" y="119" width="4" height="3" rx="1" fill="${p.dark}"/></g>`;

    const rightArm = isReady
        ? `<path d="M 97 115 L 118 121 L 136 123" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="137" cy="123" r="4.5" fill="${p.cream}" ${strokeAttr}/>`
        : isHard
            ? `<path d="M 97 115 L 112 123 L 128 126" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="129" cy="126" r="4.5" fill="${p.cream}" ${strokeAttr}/>`
        : `<path d="M 97 115 L 114 123" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="116" cy="124" r="4.5" fill="${p.cream}" ${strokeAttr}/>`;

    const doneExtras = isDone
        ? `<polygon points="44,68 46.5,73.5 52.5,73.5 47.5,77 49.5,82.5 44,79 38.5,82.5 40.5,77 35.5,73.5 41.5,73.5" fill="#FBBF24" class="fx-trophy-star"/><circle cx="114" cy="56" r="2.8" fill="#FDE047" class="fx-float-1"/>`
        : isReady
            ? `<circle cx="118" cy="56" r="2.4" fill="${p.accent}" class="fx-float-1"/><path d="M 134 106 L 143 106 M 139 102 L 144 106 L 139 110" fill="none" stroke="${p.sage}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="fx-float-2"/>`
            : isHard
                ? `<path d="M 48 73 Q 51 80 48 83 Q 45 80 48 73 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 112 72 Q 116 80 112 84 Q 108 80 112 72 Z" fill="#60A5FA" class="fx-float-2"/><path d="M 119 103 Q 126 100 132 104" fill="none" stroke="${p.cream}" stroke-width="2.2" stroke-linecap="round" class="fx-float-1"/>`
            : `<path d="M 48 74 Q 51 80 48 83 Q 45 80 48 74 Z" fill="#60A5FA" class="fx-float-1"/>`;
    const mouthMarkup = isHard
        ? `<ellipse cx="81" cy="101" rx="${isMax ? 5 : 4}" ry="${isMax ? 5 : 3.8}" fill="${p.dark}"/><path d="M 78 103 Q 81 107 84 103" fill="#F87171"/>`
        : `<path d="M 75 100 Q 81 105 87 100" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>`;
    const bodyStyle = isMax ? 'transform: rotate(7deg);' : isHard ? 'transform: rotate(3deg);' : '';

    return `
        <g class="${poseClass} ${effortClass} ${isDone ? 'state-streak' : ''} ${windClass}" ${stickerFilter}>
            <ellipse cx="102" cy="181" rx="54" ry="4.8" fill="#000000" class="anim-shadow"/>
            <g transform="translate(14, 0)">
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
                <g class="anim-body" style="transform-origin: 81px 150px; ${bodyStyle}">
                    ${leftArm}
                    <path d="M 65 110 L 97 110 L 100 146 L 62 146 Z" fill="${jerseyFill}" ${strokeAttr}/>
                    <rect x="63" y="123" width="36" height="5.5" fill="${stripeFill}"/>
                    <path d="M 62 145 L 100 145 L 102 158 L 84 158 L 81 153 L 78 158 L 60 158 Z" fill="${p.dark}" ${strokeAttr}/>
                    ${rightArm}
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
                        ${mouthMarkup}
                    </g>
                </g>
            </g>
            ${doneExtras}
        </g>
    `;
}

function buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass, effortLevel = '', effortStateClass = '') {
    const isTiredRide = effortStateClass === 'state-cycling_tired_ride';
    let jerseyFill = p.sage;
    let stripeFill = p.dark;
    if (outfit === 'pro') { jerseyFill = p.dark; stripeFill = p.accent; }
    else if (outfit === 'casual') { jerseyFill = p.cream; stripeFill = p.sageLight; }
    else if (outfit === 'raincoat') { jerseyFill = '#EAB308'; stripeFill = '#A16207'; }

    const sunglasses = outfit === 'summer'
        ? `<rect x="108" y="64" width="15" height="8" rx="2.5" fill="${p.dark}"/>`
        : '';
    const effortClass = effortStateClass || (effortLevel ? `state-cycling-rpe-${effortLevel}` : '');
    const eyesMarkup = effortLevel === 'wiped'
        ? `<path d="M 110 67 Q 114 71 118 67" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>`
        : effortLevel === 'hard'
            ? `<path d="M 110 66 L 118 68" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`
            : `<circle cx="113" cy="67" r="3.4" fill="${p.dark}"/><circle cx="112" cy="65.8" r="1.1" fill="#FFFFFF"/>`;
    const mouthMarkup = effortLevel === 'hard' || effortLevel === 'wiped'
        ? `<ellipse cx="123" cy="81" rx="3.8" ry="${effortLevel === 'wiped' ? 4.5 : 3.2}" fill="${p.dark}"/><path d="M 121 83 Q 123 87 125 83" fill="#F87171"/>`
        : `<path d="M 118 81 Q 123 84 127 80" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>`;
    const effortExtras = effortLevel === 'hard' || effortLevel === 'wiped'
        ? `<path d="M 128 55 Q 132 63 128 67 Q 124 63 128 55 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 72 77 Q 76 85 72 89 Q 68 85 72 77 Z" fill="#60A5FA" class="fx-float-2"/>`
        : effortLevel === 'steady'
            ? `<path d="M 128 58 Q 131 64 128 67 Q 125 64 128 58 Z" fill="#60A5FA" class="fx-float-1"/>`
            : '';

    return `
        <g class="state-cycling ${effortClass} ${windClass}" ${stickerFilter}>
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
                <g transform="${isTiredRide ? 'rotate(28 96 120)' : 'rotate(18 96 120)'}">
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
                <g transform="${isTiredRide ? 'translate(6, 10) rotate(10 102 70)' : 'translate(2, 4)'}">
                    <polygon points="88,62 84,38 102,54" fill="${p.fur}" ${strokeAttr}/>
                    <polygon points="90,60 88,43 99,54" fill="${p.dark}"/>
                    <ellipse cx="102" cy="70" rx="23" ry="21" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 114 64 L 132 71 Q 134 74 131 77 L 112 81 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 84 74 Q 106 76 131 76 Q 124 89 102 89 Q 86 88 84 74 Z" fill="${p.cream}"/>
                    <path d="M 79 64 Q 82 43 108 45 Q 124 47 127 60 Q 104 56 79 64 Z" fill="${p.sage}" ${strokeAttr}/>
                    <path d="M 86 56 Q 104 52 120 57" fill="none" stroke="${p.cream}" stroke-width="2.2" stroke-linecap="round"/>
                    ${eyesMarkup}
                    ${sunglasses}
                    <ellipse cx="132" cy="72" rx="3.4" ry="2.6" fill="${p.dark}"/>
                    ${mouthMarkup}
                </g>
            </g>
            ${effortExtras}
        </g>
    `;
}

function buildSideFoxD1(p, actKey, outfit, strokeAttr, stickerFilter, windClass) {
    const [activity, effortLevel = ''] = actKey.split('_rpe_');
    const isWalking = activity === 'walking';
    const stateClass = isWalking ? 'state-walking' : 'state-running';
    const effortClass = effortLevel ? `state-${activity}-rpe-${effortLevel}` : '';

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
    const eyesMarkup = effortLevel === 'wiped'
        ? `<path d="M 108 74 Q 112 78 116 74" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>`
        : effortLevel === 'hard'
            ? `<path d="M 108 73 L 116 75" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`
            : `<circle cx="112" cy="73" r="3.8" fill="${p.dark}"/><circle cx="111" cy="71.6" r="1.2" fill="#FFFFFF"/>`;
    const mouthMarkup = effortLevel === 'hard' || effortLevel === 'wiped'
        ? `<ellipse cx="124" cy="90" rx="3.8" ry="${effortLevel === 'wiped' ? 4.5 : 3.2}" fill="${p.dark}"/><path d="M 122 92 Q 124 96 126 92" fill="#F87171"/>`
        : `<path d="M 118 89 Q 124 92 129 88" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>`;
    const effortExtras = effortLevel === 'hard' || effortLevel === 'wiped'
        ? `<path d="M 137 62 Q 141 70 137 74 Q 133 70 137 62 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 91 91 Q 94 98 91 101 Q 88 98 91 91 Z" fill="#60A5FA" class="fx-float-2"/>`
        : effortLevel === 'solid'
            ? `<path d="M 137 65 Q 140 71 137 74 Q 134 71 137 65 Z" fill="#60A5FA" class="fx-float-1"/>`
            : '';

    return `
        <g class="${stateClass} ${effortClass} ${windClass}" ${stickerFilter}>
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
                    ${eyesMarkup}
                    ${sunglasses}
                    <ellipse cx="134" cy="78" rx="3.8" ry="2.8" fill="${p.dark}"/>
                    ${mouthMarkup}
                </g>
            </g>
            ${effortExtras}
        </g>
    `;
}

/**
 * Construye el nodo interno <g> del Zorro D1 para cualquiera de sus estados.
 */
export function buildFoxD1Group({
    activity: requestedActivity = 'welcome',
    outfit = 'sporty',
    sleepwear = 'auto',
    weather = 'temperate',
    palette = 'editorial',
    strokeMode = 'none'
} = {}) {
    const isStrengthEffort = requestedActivity.startsWith('strength_effort_');
    const isCardioEffort = /^(running|walking)_rpe_(fresh|solid|hard|wiped)$/.test(requestedActivity);
    const activity = isStrengthEffort
        ? requestedActivity.replace('strength_', '')
        : isCardioEffort
            ? requestedActivity.split('_rpe_')[0]
            : requestedActivity;
    const strengthEffortClass = isStrengthEffort
        ? `state-strength-rpe-${activity.replace('effort_', '')}`
        : '';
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

    if (requestedActivity.startsWith('cycling_rpe_')) {
        const effortLevel = requestedActivity.slice('cycling_rpe_'.length);
        return buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass, effortLevel);
    }
    if (activity === 'cycling_tired_ride') {
        return buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass, 'hard', 'state-cycling_tired_ride');
    }
    if (activity === 'cycling_effort_hard') {
        return buildCyclingEffortHardFoxD1(p, palette, outfit, weather, strokeMode, stickerFilter);
    }
    if (activity === 'cycling_effort_wiped') return buildCyclingWipedFoxD1(p, strokeAttr, stickerFilter);
    if (activity === 'effort_wiped') return buildWipedFoxD1(p, strokeAttr, stickerFilter, isStrengthEffort);
    if (activity === 'cycling') return buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass);
    if (activity === 'cycling_ready' || activity === 'cycling_pause' || activity === 'cycling_done'
        || activity === 'idle-bike-ready' || activity === 'idle-bike-water') {
        return buildCyclingParkedFoxD1(p, activity, outfit, strokeAttr, stickerFilter, windClass);
    }
    if (isCardioEffort) return buildSideFoxD1(p, requestedActivity, outfit, strokeAttr, stickerFilter, windClass);
    if (activity === 'running' || activity === 'walking') return buildSideFoxD1(p, activity, outfit, strokeAttr, stickerFilter, windClass);

    let torsoMarkup = `
        <path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.sage}" ${strokeAttr}/>
        <rect x="81" y="123" width="38" height="5.5" fill="${p.dark}"/>
    `;
    let bottomMarkup = `
        <path d="M 80 145 L 120 145 L 122 158 L 103 158 L 100 153 L 97 158 L 78 158 Z" fill="${p.dark}" ${strokeAttr}/>
    `;
    let headAccessory = `
        <path d="M 65 71 Q 100 66 135 71 L 135 79 Q 100 74 65 79 Z" fill="${p.cream}" ${strokeAttr}/>
        <path d="M 65 74 Q 100 69 135 74 L 135 77 Q 100 72 65 77 Z" fill="${p.sage}"/>
    `;
    let armSleeveColor = p.fur;
    let legPantsMarkupL = `<rect x="86" y="154" width="8.5" height="17" fill="${p.fur}" ${strokeAttr}/>`;
    let legPantsMarkupR = `<rect x="105.5" y="154" width="8.5" height="17" fill="${p.fur}" ${strokeAttr}/>`;
    let footwearL = `
        <path d="M 78 171 Q 78 165 87 165 L 92 165 Q 97 165 97 171 L 97 177 L 78 177 Z" fill="${p.cream}" ${strokeAttr}/>
        <rect x="84" y="165" width="7.5" height="3.5" rx="1.5" fill="${p.sage}"/>
        <line x1="85" y1="170" x2="90" y2="170" stroke="${p.dark}" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="78" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
    `;
    let footwearR = `
        <path d="M 103 171 Q 103 165 108 165 L 113 165 Q 122 165 122 171 L 122 177 L 103 177 Z" fill="${p.cream}" ${strokeAttr}/>
        <rect x="108.5" y="165" width="7.5" height="3.5" rx="1.5" fill="${p.sage}"/>
        <line x1="110" y1="170" x2="115" y2="170" stroke="${p.dark}" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="103" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
    `;

    if (activity === 'bedtime') {
        headAccessory = '';
        footwearL = `<path d="M 80 172 Q 80 167 88 167 L 93 167 Q 97 167 97 172 L 97 177 L 80 177 Z" fill="${p.cream}" ${strokeAttr}/>`;
        footwearR = `<path d="M 103 172 Q 103 167 107 167 L 112 167 Q 120 167 120 172 L 120 177 L 103 177 Z" fill="${p.cream}" ${strokeAttr}/>`;
        const resolvedSleep = sleepwear !== 'auto'
            ? sleepwear
            : (weather === 'hot' || weather === 'sunny') ? 'slips_black' : (weather === 'cold' || weather === 'storm') ? 'pajama' : 'boxers';

        if (resolvedSleep === 'slips_black' || resolvedSleep === 'slips_sage') {
            const isBlack = resolvedSleep === 'slips_black';
            const briefFill = isBlack ? '#14171A' : p.sage;
            const bandFill = isBlack ? '#272C33' : p.cream;
            const bandAccent = isBlack ? '#C6A463' : p.dark;
            torsoMarkup = `
                <path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 88 110 Q 100 114 112 110 L 114 145 L 86 145 Z" fill="${p.cream}"/>
            `;
            bottomMarkup = `
                <path d="M 80 145 L 120 145 L 112 157 L 100 159 L 88 157 Z" fill="${briefFill}" ${strokeAttr}/>
                <path d="M 94 149 L 100 155 L 106 149" fill="none" stroke="${bandFill}" stroke-width="1" opacity="0.55"/>
                <rect x="79.5" y="143" width="41" height="4.8" rx="1.2" fill="${bandFill}"/>
                <rect x="93" y="144.2" width="14" height="2.4" rx="1" fill="${bandAccent}"/>
            `;
        } else if (resolvedSleep === 'pajama' || resolvedSleep === 'pajama_terracotta') {
            const pjMain = resolvedSleep === 'pajama_terracotta' ? p.furDark : p.sage;
            const pjTrim = resolvedSleep === 'pajama_terracotta' ? p.accent : p.cream;
            armSleeveColor = pjMain;
            torsoMarkup = `
                <path d="M 81 110 L 119 110 L 122 147 L 78 147 Z" fill="${pjMain}" ${strokeAttr}/>
                <line x1="100" y1="112" x2="100" y2="147" stroke="${pjTrim}" stroke-width="1.5"/>
                <circle cx="100" cy="120" r="1.4" fill="${pjTrim}"/>
                <circle cx="100" cy="129" r="1.4" fill="${pjTrim}"/>
                <circle cx="100" cy="138" r="1.4" fill="${pjTrim}"/>
                <rect x="106" y="121" width="8" height="9" rx="1.5" fill="none" stroke="${pjTrim}" stroke-width="1.1"/>
            `;
            bottomMarkup = `<path d="M 79 145 L 121 145 L 122 158 L 103 158 L 100 153 L 97 158 L 78 158 Z" fill="${pjMain}" ${strokeAttr}/>`;
            legPantsMarkupL = `<rect x="85.5" y="154" width="9.5" height="16" fill="${pjMain}" ${strokeAttr}/>`;
            legPantsMarkupR = `<rect x="105" y="154" width="9.5" height="16" fill="${pjMain}" ${strokeAttr}/>`;
            headAccessory = `
                <path d="M 73 61 Q 100 35 129 59 Q 138 66 142 74 Q 132 72 127 65 Q 100 57 72 64 Z" fill="${pjMain}" ${strokeAttr}/>
                <circle cx="143" cy="75" r="4" fill="${pjTrim}" ${strokeAttr}/>
            `;
        } else {
            torsoMarkup = `
                <path d="M 82 110 L 118 110 L 121 145 L 79 145 Z" fill="${p.cream}" ${strokeAttr}/>
                <path d="M 92 110 Q 100 116 108 110" fill="none" stroke="${p.sageLight}" stroke-width="1.6"/>
            `;
            bottomMarkup = `
                <path d="M 80 144 L 120 144 L 122 158 L 103 158 L 100 153 L 97 158 L 78 158 Z" fill="${p.sage}" ${strokeAttr}/>
                <rect x="80" y="143.5" width="40" height="3.2" rx="1" fill="${p.accent}"/>
                <line x1="87" y1="147" x2="87" y2="158" stroke="${p.cream}" stroke-width="1.2" opacity="0.65"/>
                <line x1="113" y1="147" x2="113" y2="158" stroke="${p.cream}" stroke-width="1.2" opacity="0.65"/>
            `;
        }
    } else if (outfit === 'pro') {
        torsoMarkup = `<path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.dark}" ${strokeAttr}/><rect x="92" y="120" width="16" height="9" rx="2" fill="${p.accent}"/>`;
    } else if (outfit === 'casual') {
        torsoMarkup = `<path d="M 81 110 L 119 110 L 122 147 L 78 147 Z" fill="${p.cream}" ${strokeAttr}/><circle cx="100" cy="126" r="5" fill="${p.sageLight}" opacity="0.6"/>`;
        headAccessory = '';
    } else if (outfit === 'hoodie') {
        armSleeveColor = p.sage;
        torsoMarkup = `<path d="M 80 110 L 120 110 L 123 148 L 77 148 Z" fill="${p.sage}" ${strokeAttr}/><line x1="100" y1="112" x2="100" y2="148" stroke="${p.dark}" stroke-width="1.5"/><path d="M 85 110 Q 100 118 115 110" fill="none" stroke="${p.cream}" stroke-width="3" stroke-linecap="round"/>`;
        headAccessory = `<path d="M 69 64 Q 100 44 131 64 L 133 72 Q 100 67 67 72 Z" fill="${p.sage}" ${strokeAttr}/><circle cx="100" cy="49" r="4.8" fill="${p.cream}" ${strokeAttr}/>`;
    } else if (outfit === 'raincoat') {
        armSleeveColor = '#EAB308';
        torsoMarkup = `<path d="M 80 110 L 120 110 L 124 149 L 76 149 Z" fill="#EAB308" ${strokeAttr}/><line x1="100" y1="110" x2="100" y2="149" stroke="#A16207" stroke-width="1.5"/>`;
        headAccessory = `<path d="M 64 68 Q 100 46 136 68 L 138 75 Q 100 68 62 75 Z" fill="#EAB308" ${strokeAttr}/>`;
    } else if (outfit === 'summer') {
        headAccessory = `<path d="M 66 71 Q 100 66 134 71 L 134 77 Q 100 72 66 77 Z" fill="${p.cream}" ${strokeAttr}/><path d="M 76 74 Q 100 79 124 74" fill="${p.accent}" opacity="0.85"/><rect x="77" y="82" width="18" height="10" rx="3" fill="${p.dark}"/><rect x="105" y="82" width="18" height="10" rx="3" fill="${p.dark}"/><line x1="95" y1="86" x2="105" y2="86" stroke="${p.dark}" stroke-width="2"/>`;
    }

    let eyesMarkup = `<circle cx="86" cy="87" r="4" fill="${p.dark}"/><circle cx="84.7" cy="85.7" r="1.3" fill="#FFFFFF"/><circle cx="114" cy="87" r="4" fill="${p.dark}"/><circle cx="112.7" cy="85.7" r="1.3" fill="#FFFFFF"/>`;
    let mouthMarkup = `<path d="M 94 100 Q 100 105 106 100" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;

    if (outfit === 'summer' && activity !== 'effort_hard' && activity !== 'bedtime') {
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

    let leftArm = `<g class="anim-arm-l"><path d="M 83 114 L 71 128 L 81 135" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="82" cy="135" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
    let rightArm = `<g class="anim-arm-r"><path d="M 117 114 L 129 128 L 119 135" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="118" cy="135" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
    let torsoTilt = '';
    let stateExtras = '';

    if (activity === 'welcome') {
        rightArm = `<g class="anim-wave-arm"><path d="M 117 114 L 132 92" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round"/><circle cx="133" cy="90" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'warmup') {
        torsoTilt = `transform="rotate(-4 100 145)"`;
        rightArm = `<g class="anim-stretch-arm"><path d="M 117 112 Q 124 84 96 64" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round"/><circle cx="94" cy="63" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'hydrating') {
        rightArm = `<g><path d="M 117 114 L 128 102 L 116 96" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="109" y="83" width="9" height="17" rx="3" fill="#38BDF8" ${strokeAttr}/><rect x="111.5" y="80" width="4" height="3.5" rx="1" fill="${p.dark}"/><circle cx="116" cy="96" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
    } else if (activity === 'workout_active') {
        leftArm = `<g class="anim-arm-l"><path d="M 83 114 L 64 114" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round"/><circle cx="62" cy="114" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
        rightArm = `<g class="anim-arm-r"><path d="M 117 114 L 136 114" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round"/><circle cx="138" cy="114" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
        stateExtras = `<path d="M 56 76 Q 59 82 56 85 Q 53 82 56 76 Z" fill="#60A5FA" class="fx-float-1"/>`;
    } else if (activity === 'workout_rest') {
        rightArm = `<g class="anim-rest-arm"><path d="M 117 114 L 128 102 L 116 96" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="109" y="83" width="9" height="17" rx="3" fill="#38BDF8" ${strokeAttr}/><rect x="111.5" y="80" width="4" height="3.5" rx="1" fill="${p.dark}"/><circle cx="116" cy="96" r="4.6" fill="${p.cream}" ${strokeAttr}/></g>`;
        stateExtras = `<path d="M 58 76 Q 61 82 58 85 Q 55 82 58 76 Z" fill="#60A5FA" class="fx-float-1"/>`;
    } else if (activity === 'idle-sweat') {
        stateExtras = `<path d="M 56 70 Q 60 78 56 82 Q 52 78 56 70 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 145 76 Q 149 84 145 88 Q 141 84 145 76 Z" fill="#60A5FA" class="fx-float-2"/>`;
    } else if (activity === 'effort_fresh') {
        rightArm = `<g class="anim-wave-arm"><path d="M 117 114 L 133 88" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round"/><circle cx="134" cy="86" r="4.8" fill="${p.cream}" ${strokeAttr}/></g>`;
        stateExtras = `<polygon points="56,64 58.5,69.5 64.5,69.5 59.5,73 61.5,78.5 56,75 50.5,78.5 52.5,73 47.5,69.5 53.5,69.5" fill="#FBBF24" class="fx-trophy-star"/><circle cx="144" cy="68" r="2.6" fill="#FDE047" class="fx-float-1"/>`;
    } else if (activity === 'effort_solid') {
        stateExtras = `<path d="M 56 72 Q 59 78 56 81 Q 53 78 56 72 Z" fill="#60A5FA" class="fx-float-1"/>`;
    } else if (activity === 'effort_hard') {
        torsoTilt = `transform="rotate(9 100 148)"`;
        leftArm = `<path d="M 83 116 L 76 138 L 86 156" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="87" cy="157" r="4.6" fill="${p.cream}" ${strokeAttr}/>`;
        rightArm = `<path d="M 117 116 L 124 138 L 114 156" fill="none" stroke="${armSleeveColor}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="113" cy="157" r="4.6" fill="${p.cream}" ${strokeAttr}/>`;
        stateExtras = `<path d="M 52 74 Q 55 81 52 84 Q 49 81 52 74 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 148 78 Q 151 85 148 88 Q 145 85 148 78 Z" fill="#60A5FA" class="fx-float-2"/>`;
    } else if (activity === 'streak' || activity === 'trophies') {
        stateExtras = `<polygon points="54,66 56.5,71.5 62.5,71.5 57.5,75 59.5,80.5 54,77 48.5,80.5 50.5,75 45.5,71.5 51.5,71.5" fill="#FBBF24" class="fx-trophy-star"/><circle cx="146" cy="70" r="2.8" fill="#FDE047" class="fx-float-1"/>`;
    } else if (activity === 'bedtime') {
        stateExtras = `<text x="136" y="64" fill="#94A3B8" font-size="11" font-weight="800" class="fx-float-1">z</text><text x="145" y="54" fill="#94A3B8" font-size="14" font-weight="800" class="fx-float-2">Z</text>`;
    }

    const strengthScene = isStrengthEffort ? `
        <rect x="25" y="168" width="150" height="14" rx="6" fill="${p.sage}" opacity="0.35"/>
        <rect x="151" y="164" width="20" height="4" rx="2" fill="${p.dark}"/>
        <rect x="147" y="160" width="5" height="12" rx="1.5" fill="${p.accent}"/>
        <rect x="170" y="160" width="5" height="12" rx="1.5" fill="${p.accent}"/>
    ` : '';

    return `
        <g class="${act.animClass} ${strengthEffortClass} ${windClass}" ${stickerFilter}>
            ${strengthScene}
            <ellipse cx="100" cy="180" rx="26" ry="4.8" fill="#000000" class="anim-shadow"/>
            <g class="anim-tail">
                <path d="M 115 146 Q 152 146 150 112 Q 148 92 133 94 Q 118 98 113 134 Z" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 150 112 Q 148 92 133 94 Q 129 104 140 114 Z" fill="${p.cream}"/>
            </g>
            <g class="anim-leg-l">${legPantsMarkupL}${footwearL}</g>
            <g class="anim-leg-r">${legPantsMarkupR}${footwearR}</g>
            <g class="anim-body" ${torsoTilt}>
                ${leftArm}
                ${torsoMarkup}
                ${bottomMarkup}
                ${rightArm}
                <g class="anim-head">
                    <g class="anim-ear-l">
                        <polygon points="68,73 64,41 89,60" fill="${p.fur}" ${strokeAttr}/>
                        <polygon points="72,70 69,48 85,61" fill="${p.dark}"/>
                    </g>
                    <polygon points="132,73 136,41 111,60" fill="${p.fur}" ${strokeAttr}/>
                    <polygon points="128,70 131,48 115,61" fill="${p.dark}"/>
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
        sleepwear: 'auto',
        time: 'afternoon',
        weather: 'temperate',
        showCalendar: true,
        palette: 'editorial',
        showFox: true,
        sceneId: 'fox-scene',
        preserveAspectRatio: 'xMidYMid meet',
        strokeMode: 'none',
        ...options
    };
    const sceneId = String(cfg.sceneId).replace(/[^a-zA-Z0-9_-]/g, '-');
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
                ${cfg.showFox ? `<g transform="translate(60, 22)">${buildFoxD1Group(cfg)}</g>` : ''}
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
        const calendarMarkup = cfg.showCalendar ? `
            <g transform="translate(244, 28)">
                <rect width="42" height="44" rx="5" fill="#FFFFFF" stroke="${trimColor}" stroke-width="1.5"/>
                <path d="M 0 5 Q 0 0 5 0 L 37 0 Q 42 0 42 5 L 42 13 L 0 13 Z" fill="${p.fur}"/>
                <text x="21" y="9.5" text-anchor="middle" fill="#FFFFFF" font-size="6.5" font-weight="800" letter-spacing="0.8">${monthLabel}</text>
                <text x="21" y="33" text-anchor="middle" fill="${p.dark}" font-size="17" font-weight="800">${dayNum}</text>
            </g>
        ` : '';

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
                ${calendarMarkup}
                <rect x="236" y="84" width="56" height="4.5" rx="2" fill="#8C6239"/>
                ${shelfItems}
                ${roomProps}
                ${cfg.showFox ? `<g transform="translate(60, 22)">${buildFoxD1Group(cfg)}</g>` : ''}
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
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" preserveAspectRatio="${cfg.preserveAspectRatio}" class="w-full h-full">
            <defs><linearGradient id="${sceneId}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.skyTop}"/><stop offset="100%" stop-color="${t.skyBot}"/></linearGradient></defs>
            <rect width="320" height="230" fill="url(#${sceneId}-sky)"/>
            ${starsMarkup}
            ${celestialMarkup}
            <g class="${speedClass}">${clouds}<g transform="translate(320, 0)">${clouds}</g></g>
            <g class="${speedClass}">${horizonDetail}<g transform="translate(320, 0)">${horizonDetail}</g></g>
            <path d="M 0 158 Q 85 144 170 155 Q 250 164 320 152 L 320 230 L 0 230 Z" fill="${t.hillBack}"/>
            <path d="M 0 172 Q 155 158 320 173 L 320 230 L 0 230 Z" fill="${t.hillFront}"/>
            ${buildWeatherParticles(cfg.weather, false)}
            ${cfg.showFox ? `<g transform="translate(60, 22)">${buildFoxD1Group(cfg)}</g>` : ''}
        </svg>
    `;
}

/**
 * 3. API: Pantalla Principal Inmersiva Full-Viewport (400x720) para Actividades y Rutinas.
 */
export function renderImmersiveWorkoutStage({
    mode = 'workout_active',
    blockPhase = 'run',
    blockMeta = 'Bloque 3 de 6 · 3 min trote / 2 min caminata',
    blockRemainingText = '01:45',
    exerciseTitle = 'Test · serie 1',
    exerciseDescription = '',
    seriesMeta = 'Ejercicio 1 de 1 · serie 1 de 3',
    timerText = '0:03',
    distanceText = '3.42 km',
    paceText = '5:18 /km',
    maxSpeedText = '34.8 km/h',
    targetKmText = '25.0 km',
    activityType = null,
    indoor = null,
    location = 'park',
    outfit = 'sporty',
    time = 'afternoon',
    weather = 'temperate',
    palette = 'editorial'
} = {}) {
    const p = FOX_PALETTES[palette] || FOX_PALETTES.editorial;
    const t = FOX_TIME_CONFIGS[time] || FOX_TIME_CONFIGS.afternoon;
    const act = FOX_ACTIVITY_META[mode] || FOX_ACTIVITY_META.workout_active;
    const isRest = mode === 'workout_rest' || mode === 'cycling_pause';
    const isCycling = activityType === 'cycling'
        || ['cycling', 'cycling_ready', 'cycling_pause', 'cycling_done'].includes(mode);
    const isCyclingReady = mode === 'cycling_ready';
    const isBlockRun = mode === 'run_walk_block';
    const isDistance = activityType === null
        ? ['running', 'walking', 'run_walk_block', 'cycling', 'cycling_ready'].includes(mode)
        : ['running', 'walking', 'cycling'].includes(activityType);
    const isIndoor = typeof indoor === 'boolean'
        ? indoor
        : (weather === 'rainy' || weather === 'storm' || Boolean(act.indoor));
    const wallColor = t.isNight ? '#172723' : '#EAE4D7';
    const floorColor = t.isNight ? '#261E19' : '#C5AE8D';

    const activeFoxPose = isBlockRun
        ? (blockPhase === 'walk' ? 'walking' : 'running')
        : (FOX_ACTIVITY_META[mode] ? mode : 'workout_active');

    const primaryMetric = isCycling ? maxSpeedText : paceText;
    const primaryLabel = isCycling ? 'VELOCIDAD MÁXIMA' : 'RITMO';
    const distLabel = isCycling ? 'KM RECORRIDOS' : 'DISTANCIA';

    let celestialMarkup = '';
    if (t.celestial === 'full_moon') {
        celestialMarkup = `<circle cx="310" cy="145" r="28" fill="#F8F1DC" opacity="0.16"/><circle cx="310" cy="145" r="18" fill="#F8F1DC"/>`;
    } else if (t.celestial === 'crescent_low') {
        celestialMarkup = `<circle cx="314" cy="175" r="16" fill="#E6D7B3"/><circle cx="321" cy="170" r="14" fill="${t.skyTop}"/>`;
    } else if (t.celestial === 'sun_high') {
        celestialMarkup = `<circle cx="316" cy="150" r="28" fill="#FDE047" opacity="0.25"/><circle cx="316" cy="150" r="18" fill="#FBBF24"/>`;
    } else {
        const sunY = t.celestial === 'sun_mid' ? 168 : (t.celestial === 'sun_low' ? 210 : 230);
        celestialMarkup = `<circle cx="316" cy="${sunY}" r="28" fill="${p.cream}" opacity="0.5"/><circle cx="316" cy="${sunY}" r="18" fill="${p.accent2}"/>`;
    }

    const starsMarkup = t.stars
        ? `<g fill="#F8F1DC"><circle cx="52" cy="128" r="1.8" class="fx-star"/><circle cx="136" cy="112" r="1.5" class="fx-star"/><circle cx="220" cy="134" r="2" class="fx-star"/><circle cx="356" cy="158" r="1.6" class="fx-star"/></g>`
        : '';

    let backgroundSvg = '';

    if (isIndoor) {
        const now = new Date();
        const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
        const trimColor = t.isNight ? '#101C19' : '#D5CCB9';
        const orbMarkup = t.isNight
            ? `<circle cx="92" cy="148" r="14" fill="#F8F1DC"/>`
            : `<circle cx="92" cy="148" r="15" fill="${p.accent2}"/>`;

        const rightProps = isRest
            ? `<rect x="276" y="472" width="96" height="9" rx="3" fill="#8C6239"/><rect x="288" y="481" width="7" height="36" fill="#6E4B2A"/><rect x="354" y="481" width="7" height="36" fill="#6E4B2A"/><rect x="302" y="464" width="38" height="8" rx="3" fill="${p.cream}"/>`
            : `<rect x="292" y="498" width="34" height="5" rx="2" fill="${p.dark}"/><rect x="287" y="492" width="7" height="17" rx="2" fill="${p.sage}"/><rect x="325" y="492" width="7" height="17" rx="2" fill="${p.sage}"/><circle cx="352" cy="500" r="12" fill="${p.fur}"/>`;

        backgroundSvg = `
            <rect x="-120" y="0" width="640" height="515" fill="${wallColor}"/>
            <rect x="-120" y="508" width="640" height="7" fill="${trimColor}"/>
            <rect x="-120" y="515" width="640" height="205" fill="${floorColor}"/>
            <g clip-path="url(#routineWinClip)">
                <rect x="34" y="122" width="118" height="110" fill="url(#routineWinGrad)"/>
                ${orbMarkup}
                <g transform="translate(8, 102) scale(0.65)">${buildWeatherParticles(weather, true)}</g>
                <path d="M 34 216 Q 93 204 152 216 L 152 232 L 34 232 Z" fill="${t.hillFront}"/>
            </g>
            <rect x="34" y="122" width="118" height="110" rx="10" fill="none" stroke="#8C6239" stroke-width="5.5"/>
            <line x1="93" y1="122" x2="93" y2="232" stroke="#8C6239" stroke-width="3.5"/>
            <line x1="34" y1="177" x2="152" y2="177" stroke="#8C6239" stroke-width="3.5"/>
            <rect x="28" y="231" width="130" height="6" rx="2.5" fill="#6E4B2A"/>
            <g transform="translate(314, 124)">
                <rect width="50" height="54" rx="7" fill="#FFFFFF" stroke="${trimColor}" stroke-width="1.5"/>
                <path d="M 0 7 Q 0 0 7 0 L 43 0 Q 50 0 50 7 L 50 16 L 0 16 Z" fill="${p.fur}"/>
                <text x="25" y="11" text-anchor="middle" fill="#FFFFFF" font-size="7.5" font-weight="800" letter-spacing="0.8">${months[now.getMonth()]}</text>
                <text x="25" y="40" text-anchor="middle" fill="${p.dark}" font-size="20" font-weight="800">${now.getDate()}</text>
            </g>
            <ellipse cx="200" cy="532" rx="118" ry="12" fill="${p.sage}" opacity="${isRest ? '0.6' : '0.88'}"/>
            ${rightProps}
        `;
    } else {
        const isFast = activeFoxPose === 'running' || activeFoxPose === 'cycling';
        const speedClass = isFast ? 'parallax-fast' : (activeFoxPose === 'walking' ? 'parallax-slow' : '');
        const clouds = `<g opacity="${t.isNight ? '0.14' : '0.7'}"><path d="M 42 185 Q 52 170 70 175 Q 82 167 92 180 Q 102 182 97 190 L 40 190 Q 35 187 42 185 Z" fill="#FFFFFF"/><path d="M 240 205 Q 248 193 264 197 Q 274 190 282 200 Q 290 203 285 210 L 238 210 Q 234 207 240 205 Z" fill="#FFFFFF"/></g>`;

        let horizonDetail = `<g opacity="0.85"><circle cx="56" cy="422" r="22" fill="${t.hillBack}"/><circle cx="326" cy="420" r="24" fill="${t.hillBack}"/></g>`;
        if (location === 'urban') {
            horizonDetail = `<g opacity="0.55"><rect x="34" y="388" width="24" height="58" rx="3" fill="${t.hillBack}"/><rect x="314" y="380" width="28" height="66" rx="3" fill="${t.hillBack}"/></g>`;
        } else if (location === 'coastal') {
            horizonDetail = `<path d="M -120 442 Q 200 434 520 442 L 520 490 L -120 490 Z" fill="#5D9AA6" opacity="0.58"/>`;
        } else if (location === 'suburb') {
            horizonDetail = `<g opacity="0.75"><path d="M 44 446 L 44 424 L 62 410 L 80 424 L 80 446 Z" fill="${t.hillBack}"/><path d="M 310 444 L 310 426 L 326 413 L 342 426 L 342 444 Z" fill="${t.hillBack}"/></g>`;
        } else if (location === 'rural') {
            horizonDetail = `<circle cx="68" cy="426" r="16" fill="${t.hillBack}"/><circle cx="332" cy="428" r="14" fill="${t.hillBack}"/>`;
        }

        backgroundSvg = `
            <rect x="-120" y="0" width="640" height="720" fill="url(#routineWinGrad)"/>
            ${starsMarkup}
            ${celestialMarkup}
            <g class="${speedClass}">${clouds}<g transform="translate(320, 0)">${clouds}</g></g>
            <g class="${speedClass}">${horizonDetail}<g transform="translate(320, 0)">${horizonDetail}</g></g>
            <path d="M -120 452 Q 110 428 215 446 Q 315 462 520 442 L 520 720 L -120 720 Z" fill="${t.hillBack}"/>
            <path d="M -120 488 Q 195 464 520 490 L 520 720 L -120 720 Z" fill="${t.hillFront}"/>
            <g transform="translate(40, 120) scale(1.15)">${buildWeatherParticles(weather, false)}</g>
        `;
    }

    const stageSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 95 400 540" preserveAspectRatio="xMidYMid meet" class="w-full h-full" style="background:linear-gradient(to bottom, ${isIndoor ? wallColor : t.skyTop} 0%, ${isIndoor ? wallColor : t.skyBot} ${isIndoor ? '71.5%' : '55%'}, ${isIndoor ? floorColor : t.hillBack} ${isIndoor ? '71.5%' : '63%'}, ${isIndoor ? floorColor : t.hillFront} ${isIndoor ? '71.5%' : '68%'}, ${isIndoor ? floorColor : t.hillFront} 100%)">
            <defs>
                <linearGradient id="routineWinGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${t.skyTop}"/>
                    <stop offset="100%" stop-color="${t.skyBot}"/>
                </linearGradient>
                <clipPath id="routineWinClip">
                    <rect x="34" y="122" width="118" height="110" rx="10"/>
                </clipPath>
            </defs>
            ${backgroundSvg}
            <g transform="translate(30, 225) scale(1.7)">
                ${buildFoxD1Group({ outfit, weather, palette, activity: activeFoxPose })}
            </g>
        </svg>
    `;

    const hudGlass = t.isNight
        ? 'bg-[#0D1C18]/75 text-[#F6F5F0] border-white/10'
        : 'bg-white/82 text-[#132A24] border-white/30';

    const topBadgeText = isCyclingReady
        ? '🚲 Listo para salir'
        : isCycling
            ? '🚴 Ruta en curso'
            : isBlockRun
                ? (blockPhase === 'walk' ? '🚶 Bloque: Caminata' : '🏃 Bloque: Trote')
                : isDistance
                    ? '🏃 Actividad en curso'
                    : isRest
                        ? '😮‍💨 Descanso'
                        : '🔥 Serie en curso';

    const rightBadgeText = isCycling
        ? `🎯 Obj: ${targetKmText}`
        : isBlockRun
            ? `⏱️ Bloque: ${blockRemainingText}`
            : isDistance
                ? '⏱️ Tiempo'
                : seriesMeta;

    return `
        <div class="relative w-full h-[82vh] min-h-[580px] rounded-[2rem] overflow-hidden shadow-xl border border-black/10 flex flex-col justify-between select-none">
            <div class="absolute inset-0 w-full h-full">${stageSvg}</div>
            <!-- HUD SUPERIOR INTEGRADO (Estado + Cronómetro + Ejercicio/Actividad) -->
            <div class="relative z-10 p-4 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                    <span class="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider backdrop-blur-md shadow-sm ${hudGlass}">
                        ${topBadgeText}
                    </span>
                    <span class="px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur-md shadow-sm ${hudGlass}">
                        ${rightBadgeText}
                    </span>
                </div>
                <div class="rounded-2xl px-4 py-3 backdrop-blur-md shadow-sm flex items-center justify-between gap-3 border ${hudGlass}">
                    <div class="min-w-0">
                        <h3 class="text-lg font-extrabold tracking-tight truncate ${t.isNight ? 'text-white' : 'text-[#132A24]'}">${exerciseTitle}</h3>
                        <p class="text-xs truncate ${t.isNight ? 'text-[#A8B8B3]' : 'text-[#5A6B65]'}">${isBlockRun ? blockMeta : seriesMeta}</p>
                    </div>
                    <div class="px-3.5 py-1.5 rounded-xl font-extrabold text-xl tabular-nums shrink-0 shadow-sm ${isRest || (isBlockRun && blockPhase === 'walk') ? 'bg-[#C6A463] text-[#132A24]' : 'bg-[#2E594D] text-white'}">
                        ${isCyclingReady ? '00:00' : timerText}
                    </div>
                </div>
                ${isDistance ? `
                <div class="grid grid-cols-2 gap-2">
                    <div class="rounded-xl px-3.5 py-2 backdrop-blur-md border ${hudGlass}">
                        <p class="text-[10px] font-extrabold uppercase tracking-wider ${t.isNight ? 'text-[#A8B8B3]' : 'text-[#5A6B65]'}">${distLabel}</p>
                        <p class="text-base font-extrabold tabular-nums ${t.isNight ? 'text-white' : 'text-[#132A24]'}">${isCyclingReady ? '0.0 km' : distanceText}</p>
                    </div>
                    <div class="rounded-xl px-3.5 py-2 backdrop-blur-md border ${hudGlass}">
                        <p class="text-[10px] font-extrabold uppercase tracking-wider ${t.isNight ? 'text-[#A8B8B3]' : 'text-[#5A6B65]'}">${primaryLabel}</p>
                        <p class="text-base font-extrabold tabular-nums ${t.isNight ? 'text-white' : 'text-[#132A24]'}">${isCyclingReady ? '0.0 km/h' : primaryMetric}</p>
                    </div>
                    ${isCycling ? `
                    <div class="col-span-2 rounded-xl px-3.5 py-2 backdrop-blur-md border flex items-center justify-between ${hudGlass}">
                        <span class="text-[10px] font-extrabold uppercase tracking-wider ${t.isNight ? 'text-[#A8B8B3]' : 'text-[#5A6B65]'}">KM OBJETIVOS</span>
                        <span class="text-sm font-extrabold tabular-nums ${t.isNight ? 'text-white' : 'text-[#132A24]'}">${isCyclingReady ? `0.0 / ${targetKmText}` : `${distanceText} / ${targetKmText}`}</span>
                    </div>` : ''}
                    ${isBlockRun ? `
                    <div class="col-span-2 rounded-xl px-3.5 py-2 backdrop-blur-md border flex items-center justify-between ${hudGlass}">
                        <span class="text-[10px] font-extrabold uppercase tracking-wider ${t.isNight ? 'text-[#A8B8B3]' : 'text-[#5A6B65]'}">INTERVALO ACTUAL</span>
                        <span class="text-sm font-extrabold tabular-nums ${t.isNight ? 'text-white' : 'text-[#132A24]'}">${blockPhase === 'walk' ? '🚶 Caminata suave' : '🏃 Trote activo'} · Resta ${blockRemainingText}</span>
                    </div>` : ''}
                </div>` : ''}
            </div>
            <!-- HUD INFERIOR INTEGRADO (Controles armonizados con la escena) -->
            <div class="relative z-10 p-4 space-y-2">
                ${exerciseDescription ? `<details class="fox-immersive-exercise-description" open><summary>Descripción del ejercicio</summary><p>${exerciseDescription}</p></details>` : ''}
                <button data-action="complete-set" class="w-full py-3.5 px-5 rounded-2xl bg-[#132A24] hover:bg-[#1E3F36] text-white font-bold text-sm shadow-lg transition-all cursor-pointer">
                    ${isCyclingReady ? 'Comenzar ruta en bici 🚴' : (isBlockRun ? 'Cambiar bloque (Trote ↔ Caminata) ↻' : (isDistance ? 'Finalizar recorrido ✓' : (isRest ? 'Iniciar siguiente serie →' : 'Completar serie ✓')))}
                </button>
                <div class="grid grid-cols-3 gap-2">
                    <button data-action="pause" class="py-2.5 px-2 rounded-xl text-xs font-bold backdrop-blur-md border transition-all cursor-pointer ${hudGlass}">Pausar</button>
                    <button data-action="skip" class="py-2.5 px-2 rounded-xl text-xs font-bold backdrop-blur-md border transition-all cursor-pointer ${hudGlass}">${isDistance ? 'Parcial' : 'Saltar'}</button>
                    <button data-action="cancel" class="py-2.5 px-2 rounded-xl text-xs font-bold backdrop-blur-md border border-red-400/30 transition-all cursor-pointer ${t.isNight ? 'bg-[#0D1C18]/75 text-red-400' : 'bg-white/82 text-[#DC2626]'}">Cancelar</button>
                    <button data-action="extend-rest" class="py-2.5 px-2 rounded-xl text-xs font-bold backdrop-blur-md border transition-all cursor-pointer ${hudGlass}" hidden>＋30 s</button>
                </div>
            </div>
        </div>
    `;
}

/**
 * 4. API: Renderiza la escena de ventana, zorro y mesa de la tarjeta de agua.
 */
const HYDRATION_SCENE_THEMES = {
    midnight: {
        wall: '#162422', trim: '#0E1816', floor: '#221C17',
        tableTop: '#7D5F46', tableFront: '#634A35', tableLeg: '#4A3626',
        skyTop: '#0E1B2B', skyBot: '#1B324A', hill: '#20363F',
        astro: 'full_moon', lampOn: true, stars: true,
    },
    dawn: {
        wall: '#1B2B29', trim: '#121E1C', floor: '#28211C',
        tableTop: '#8C6C4F', tableFront: '#73563E', tableLeg: '#59412E',
        skyTop: '#0F1C2C', skyBot: '#213954', hill: '#223842',
        astro: 'crescent', lampOn: true, stars: true,
    },
    sunrise: {
        wall: '#F2E7DA', trim: '#DFCEBC', floor: '#C8B093',
        tableTop: '#CFA578', tableFront: '#B68B5E', tableLeg: '#8C6239',
        skyTop: '#EEB78B', skyBot: '#F7E1C4', hill: '#5A7B6F',
        astro: 'sun_low', lampOn: false, stars: false, sunbeam: '#F9D6A5',
    },
    noon: {
        wall: '#F3F2EC', trim: '#DFDDD4', floor: '#CDB89B',
        tableTop: '#D4AB80', tableFront: '#BC9266', tableLeg: '#946A41',
        skyTop: '#A8D8EA', skyBot: '#E6F4F7', hill: '#537C6D',
        astro: 'sun_high', lampOn: false, stars: false, sunbeam: '#FFFFFF',
    },
    afternoon: {
        wall: '#EDE6D8', trim: '#D8CEBC', floor: '#C3AC8D',
        tableTop: '#CA9F73', tableFront: '#B0855A', tableLeg: '#875F38',
        skyTop: '#CFE0DB', skyBot: '#F4ECDD', hill: '#5B7C6F',
        astro: 'sun_mid', lampOn: false, stars: false, sunbeam: '#FBE5BE',
    },
    sunset: {
        wall: '#3E3337', trim: '#2D2428', floor: '#3D2F27',
        tableTop: '#A67856', tableFront: '#8C6245', tableLeg: '#694731',
        skyTop: '#4A4063', skyBot: '#D98E6C', hill: '#3A4650',
        astro: 'sun_setting', lampOn: true, stars: true, sunbeam: '#E89C72',
    },
};

export function renderHydrationTableSVG({
    ml = 0,
    bottleSize = 500,
    time = 'sunrise',
    weather = null,
    temperature = null,
} = {}) {
    const {
        safeMl,
        safeBottleSize,
        bottleCount,
        visibleBottleCount,
        bottles,
    } = calculateHydrationDisplay(ml, bottleSize);
    const timeKey = HYDRATION_SCENE_THEMES[time] ? time : 'sunrise';
    const theme = HYDRATION_SCENE_THEMES[timeKey];
    const weatherKey = weather === 'cold'
        ? 'snow'
        : ['clear', 'cloudy', 'windy', 'rainy', 'storm', 'snow'].includes(weather) ? weather : null;
    const temperatureKey = ['cold', 'mild', 'hot'].includes(temperature) ? temperature : null;
    const palette = {
        fur: '#C2644F',
        furDark: '#9A4A38',
        cream: '#F6F5F0',
        sage: '#2E594D',
        sageLight: '#7A9A90',
        dark: '#132A24',
        accent: '#C6A463',
        accent2: '#D99B4E',
    };
    const bottlePath = 'M 6 57.5 L 16 57.5 L 20 64 L 20 97 Q 20 100.5 16.5 100.5 L 5.5 100.5 Q 2 100.5 2 97 L 2 64 Z';
    const bottlesMarkup = safeMl > 0
        ? Array.from({ length: visibleBottleCount }, (_, index) => {
            const { fillHeight, fillY } = bottles[index];
            const x = 95 + index * 21;
            return `
                <g transform="translate(${x}, 0)">
                    <g class="anim-bottle-pop" style="animation-delay:${(index * 0.05).toFixed(2)}s">
                    <defs><clipPath id="waterBottleClip${index}"><path d="${bottlePath}"/></clipPath></defs>
                    <ellipse cx="11" cy="102" rx="13" ry="3" fill="#6E4B2A" opacity="0.32"/>
                    <rect x="7" y="53" width="8" height="4.5" rx="1.5" fill="#132A24"/>
                    <path d="${bottlePath}" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="1.3"/>
                    <rect x="3.2" y="${fillY}" width="15.6" height="${fillHeight}" rx="2.5" fill="#38BDF8" opacity="0.88" clip-path="url(#waterBottleClip${index})"/>
                    <path d="${bottlePath}" fill="none" stroke="#7DD3FC" stroke-width="1.3"/>
                    </g>
                </g>
            `;
        }).join('')
        : `
            <g transform="translate(116, 0)" opacity="0.58">
                <ellipse cx="11" cy="102" rx="13" ry="3" fill="#6E4B2A" opacity="0.32"/>
                <path d="${bottlePath}" fill="none" stroke="#7A9A90" stroke-width="1.5" stroke-dasharray="3 2.5"/>
                <rect x="7" y="53" width="8" height="4.5" rx="1.5" fill="none" stroke="#7A9A90" stroke-width="1.4"/>
            </g>
        `;
    const overflowMarkup = bottleCount > visibleBottleCount
        ? `<text x="225" y="83" fill="#132A24" font-size="10" font-weight="800">+${bottleCount - visibleBottleCount}</text>`
        : '';
    const starsMarkup = theme.stars && weatherKey === 'clear'
        ? '<g fill="#F8F1DC"><circle cx="32" cy="24" r="1.1" class="fx-star"/><circle cx="46" cy="31" r="0.9" class="fx-star"/><circle cx="58" cy="22" r="1" class="fx-star"/></g>'
        : '';
    const astroMarkup = {
        crescent: `<circle cx="62" cy="28" r="7" fill="#F8F1DC"/><circle cx="65" cy="26" r="6" fill="${theme.skyTop}"/>`,
        full_moon: '<circle cx="62" cy="29" r="9" fill="#F8F1DC" opacity=".22"/><circle cx="62" cy="29" r="6.5" fill="#F8F1DC"/>',
        sun_low: `<circle cx="62" cy="46" r="11" fill="#FDE68A" opacity=".35"/><circle cx="62" cy="46" r="7" fill="${palette.accent2}"/>`,
        sun_high: `<circle cx="64" cy="26" r="11" fill="#FEF08A" opacity=".45"/><circle cx="64" cy="26" r="6.5" fill="${palette.accent2}"/>`,
        sun_mid: `<circle cx="66" cy="33" r="10" fill="#FDE68A" opacity=".4"/><circle cx="66" cy="33" r="6.5" fill="${palette.accent2}"/>`,
        sun_setting: '<circle cx="62" cy="49" r="12" fill="#FDBA74" opacity=".35"/><circle cx="62" cy="49" r="7.5" fill="#EA580C"/>',
    }[theme.astro] || '';
    const windowWeatherMarkup = ['rainy', 'storm'].includes(weatherKey)
        ? `<g fill="${weatherKey === 'storm' ? '#475569' : '#94A3B8'}" opacity=".92" class="fx-cloud"><ellipse cx="44" cy="26" rx="16" ry="7.5"/><ellipse cx="34" cy="28" rx="9" ry="5.5"/><ellipse cx="56" cy="28" rx="10" ry="5.5"/></g>
            ${weatherKey === 'storm' ? '<polygon points="50,34 45,45 50,45 47,56 56,42 51,42" fill="#FDE047" opacity=".9"/>' : ''}
            <g stroke="#93C5FD" stroke-width="1.4" stroke-linecap="round" opacity=".85"><line x1="34" y1="33" x2="29" y2="45" class="fx-rain-1"/><line x1="46" y1="34" x2="41" y2="46" class="fx-rain-2"/><line x1="58" y1="33" x2="53" y2="45" class="fx-rain-3"/><line x1="68" y1="35" x2="63" y2="47" class="fx-rain-1"/></g>`
        : weatherKey === 'cloudy'
            ? '<g fill="#E2E8F0" opacity=".82" class="fx-cloud"><ellipse cx="44" cy="31" rx="14" ry="7"/><ellipse cx="35" cy="33" rx="9" ry="5"/><ellipse cx="54" cy="33" rx="9" ry="5"/></g>'
            : weatherKey === 'windy'
                ? '<g fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".75"><path d="M28 32 Q44 28 60 32" class="fx-wind-1"/><path d="M32 45 Q48 41 64 45" class="fx-wind-2"/></g>'
                : weatherKey === 'snow'
                    ? '<g fill="#F8F1DC" class="fx-star"><circle cx="34" cy="30" r="1.5"/><circle cx="49" cy="42" r="1.2"/><circle cx="62" cy="27" r="1.4"/></g>'
                    : '';
    const showBeam = theme.sunbeam && !['rainy', 'storm'].includes(weatherKey);
    const beamMarkup = showBeam
        ? `<polygon points="86,14 148,144 68,144 20,70" fill="${theme.sunbeam}" opacity=".16"/>`
        : '';
    const isLampOn = theme.lampOn || ['rainy', 'storm'].includes(weatherKey);
    const lampMarkup = `
        <g transform="translate(208,12)">
            <rect x="8" y="0" width="2" height="14" fill="#6E4B2A"/>
            <polygon points="0,24 18,24 14,14 4,14" fill="${isLampOn ? '#FDE68A' : '#8C9E98'}"/>
            ${isLampOn ? '<circle cx="9" cy="27" r="22" fill="#FDE68A" class="fx-lamp"/><polygon points="2,24 16,24 34,82 -16,82" fill="#FDE68A" opacity=".11"/>' : ''}
        </g>`;
    const { low: isLow, high: isHigh } = getHydrationVisualState(safeMl);
    const isSleepyHour = timeKey === 'dawn' || timeKey === 'midnight';
    const isHot = temperatureKey === 'hot';
    const isCold = temperatureKey === 'cold';
    let foxEyes = `<circle cx="31" cy="31" r="2.8" fill="${palette.dark}"/><circle cx="49" cy="31" r="2.8" fill="${palette.dark}"/>`;
    let foxMouth = `<path d="M35 48 Q40 52 45 48" fill="none" stroke="${palette.dark}" stroke-width="2" stroke-linecap="round"/>`;
    let foxFx = '';

    if (isHot && isLow) {
        foxEyes = `<path d="M27 29 L34 32 L27 34 M53 29 L46 32 L53 34" fill="none" stroke="${palette.dark}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
        foxMouth = `<path d="M35 47 Q40 53 45 47 Z" fill="${palette.dark}"/><path d="M37.5 49.5 Q40 56 42.5 49.5 Z" fill="#F87171"/>`;
        foxFx = '<path d="M65 20 Q69 27 65 30 Q61 27 65 20 Z" fill="#38BDF8" class="fx-float-1"/>';
    } else if (isHigh || (isHot && !isLow)) {
        foxEyes = `<path d="M26 32 Q31 26 36 32 M44 32 Q49 26 54 32" fill="none" stroke="${palette.dark}" stroke-width="2.5" stroke-linecap="round"/>`;
        foxMouth = `<path d="M34 47 Q40 54 46 47 Z" fill="${palette.dark}"/><path d="M37 50 Q40 53 43 50 Z" fill="#F87171"/>`;
        foxFx = '<circle cx="70" cy="18" r="2.4" fill="#38BDF8" class="fx-float-1"/>';
    } else if (isCold && isLow) {
        foxMouth = `<path d="M34 50 Q37 48 40 50 Q43 52 46 50" fill="none" stroke="${palette.dark}" stroke-width="2" stroke-linecap="round"/>`;
        foxFx = '<text x="63" y="23" fill="#BAE6FD" font-size="10" font-weight="800" class="fx-float-1">❄</text>';
    } else if (isSleepyHour && isLow) {
        foxEyes = `<path d="M26 31 Q31 34 36 31 M44 31 Q49 34 54 31" fill="none" stroke="${palette.dark}" stroke-width="2.3" stroke-linecap="round"/>`;
        foxMouth = `<circle cx="40" cy="49" r="2.2" fill="${palette.dark}"/>`;
        foxFx = '<text x="64" y="23" fill="#94A3B8" font-size="10" font-weight="800" class="fx-float-1">z</text>';
    } else if (isLow) {
        foxEyes = `<circle cx="31" cy="32" r="2.6" fill="${palette.dark}"/><line x1="26" y1="28" x2="35" y2="29" stroke="${palette.furDark}" stroke-width="1.8"/><circle cx="49" cy="32" r="2.6" fill="${palette.dark}"/><line x1="45" y1="29" x2="54" y2="28" stroke="${palette.furDark}" stroke-width="1.8"/>`;
        foxMouth = `<path d="M36 50 Q40 47 44 50" fill="none" stroke="${palette.dark}" stroke-width="2" stroke-linecap="round"/>`;
        foxFx = `<text x="64" y="24" fill="${palette.sageLight}" font-size="11" font-weight="800" class="fx-float-1">?</text>`;
    }
    const headgear = isSleepyHour
        ? `<path d="M18 19 Q40 0 64 18 Q70 23 73 29 Q64 26 60 22 Q40 16 17 22 Z" fill="${palette.sage}"/><circle cx="74" cy="30" r="3.4" fill="${palette.cream}"/>`
        : '';
    const scarfMarkup = isCold
        ? `<path d="M18 54 Q40 60 62 54 L61 61 Q40 66 19 61 Z" fill="${palette.accent}"/><rect x="46" y="59" width="7" height="12" rx="2" fill="${palette.accent}"/>`
        : '';
    const heatBlush = isHot
        ? '<ellipse cx="24" cy="40" rx="5.5" ry="3.2" fill="#F87171" opacity=".45"/><ellipse cx="56" cy="40" rx="5.5" ry="3.2" fill="#F87171" opacity=".45"/>'
        : '';
    const torsoMarkup = isHot
        ? `<path d="M22 55 L58 55 L60 72 L20 72 Z" fill="${palette.fur}"/><path d="M28 55 Q40 59 52 55 L54 72 L26 72 Z" fill="${palette.cream}"/>`
        : `<path d="M22 55 L58 55 L60 72 L20 72 Z" fill="${palette.sage}"/>`;
    const foxHost = `
        <g transform="translate(232,43) scale(.76)">
            <g class="anim-body" style="transform-origin:40px 55px">
                <polygon points="18,24 14,-2 35,15" fill="${palette.fur}"/>
                <polygon points="21,21 18,4 32,16" fill="${palette.dark}"/>
                <polygon points="62,24 66,-2 45,15" fill="${palette.fur}"/>
                <polygon points="59,21 62,4 48,16" fill="${palette.dark}"/>
                <ellipse cx="40" cy="34" rx="26" ry="22" fill="${palette.fur}"/>
                <path d="M14 35 Q29 36 40 41 Q51 36 66 35 Q64 56 40 56 Q16 56 14 35 Z" fill="${palette.cream}"/>
                ${heatBlush}${headgear}${foxEyes}
                <ellipse cx="40" cy="43" rx="3.8" ry="2.7" fill="${palette.dark}"/>
                ${foxMouth}${torsoMarkup}${scarfMarkup}
            </g>
            ${foxFx}
        </g>`;

    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 144" class="w-full h-full" aria-hidden="true">
            <defs>
                <linearGradient id="waterWinSky-${timeKey}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${theme.skyTop}"/>
                    <stop offset="100%" stop-color="${theme.skyBot}"/>
                </linearGradient>
                <clipPath id="waterWinClip-${timeKey}">
                    <rect x="20" y="14" width="66" height="56" rx="5"/>
                </clipPath>
            </defs>
            <rect width="320" height="114" fill="${theme.wall}"/>
            <rect y="110" width="320" height="4" fill="${theme.trim}"/>
            <rect y="114" width="320" height="30" fill="${theme.floor}"/>
            ${beamMarkup}
            <g clip-path="url(#waterWinClip-${timeKey})">
                <rect x="20" y="14" width="66" height="56" fill="url(#waterWinSky-${timeKey})"/>
                ${['rainy', 'storm'].includes(weatherKey) ? '' : astroMarkup}
                ${starsMarkup}
                <path d="M20 60 Q53 53 86 60 L86 70 L20 70 Z" fill="${theme.hill}"/>
                ${windowWeatherMarkup}
            </g>
            <rect x="20" y="14" width="66" height="56" rx="5" fill="none" stroke="${theme.tableLeg}" stroke-width="3.5"/>
            <line x1="53" y1="14" x2="53" y2="70" stroke="${theme.tableLeg}" stroke-width="2.2"/>
            <line x1="20" y1="42" x2="86" y2="42" stroke="${theme.tableLeg}" stroke-width="2.2"/>
            <rect x="16" y="69" width="74" height="4" rx="1.5" fill="${theme.tableLeg}"/>
            <rect x="136" y="34" width="48" height="4" rx="1.5" fill="${theme.tableLeg}"/>
            <polygon points="146,34 156,34 154,25 148,25" fill="${palette.fur}"/>
            <circle cx="151" cy="21" r="5" fill="${palette.sage}"/>
            <rect x="166" y="21" width="5" height="13" rx="1" fill="${palette.sage}"/>
            <rect x="172" y="23" width="5" height="11" rx="1" fill="${palette.accent}"/>
            ${lampMarkup}
            ${foxHost}
            <polygon points="14,96 306,96 314,104 6,104" fill="${theme.tableTop}"/>
            <rect x="6" y="104" width="308" height="9" rx="3" fill="${theme.tableFront}"/>
            <rect x="22" y="113" width="9" height="31" rx="2" fill="${theme.tableLeg}"/>
            <rect x="289" y="113" width="9" height="31" rx="2" fill="${theme.tableLeg}"/>
            ${bottlesMarkup}
            ${overflowMarkup}
        </svg>
    `;
}

/**
 * 5. API: Tarjeta "Agua de hoy" con accesos rápidos y registros locales.
 */
export function renderHydrationCard({
    ml = 0,
    bottleSize = 500,
    time = 'sunrise',
    weather = null,
    temperature = null,
} = {}) {
    const {
        safeMl,
        safeBottleSize,
        breakdownText,
    } = calculateHydrationDisplay(ml, bottleSize);

    return `
        <div id="water-card-preview" class="water-card">
            <div class="water-card-heading">
                <div>
                    <p class="water-card-eyebrow">REGISTRO PERSONAL</p>
                    <h3 id="hydrationTitle" class="water-card-title">Agua de hoy</h3>
                    <p class="water-card-description">Registrá lo que tomaste.</p>
                </div>
                <div class="water-card-total" aria-live="polite" aria-atomic="true">
                    <p id="water-total-display">${safeMl.toLocaleString('es-AR')} ml</p>
                    <span id="water-breakdown-display">${breakdownText}</span>
                    <span id="waterSceneBadge" class="water-scene-badge" aria-live="polite"></span>
                </div>
            </div>

            <div id="water-table-stage" class="water-table-stage" data-ml="${safeMl}" data-bottle-size="${safeBottleSize}" data-scene-key="${time}|${weather || ''}|${temperature || ''}" role="img" aria-label="Representación visual de los registros de agua de hoy">
                ${renderHydrationTableSVG({ ml: safeMl, bottleSize: safeBottleSize, time, weather, temperature })}
            </div>

            <div class="water-card-actions">
                <div class="water-quick-add" aria-label="Agregar cantidad rápida">
                    <button type="button" data-water-add="250" aria-label="Agregar 250 ml, media botellita">Media botellita</button>
                    <button type="button" data-water-add="500" aria-label="Agregar 500 ml, una botellita">1 botellita</button>
                    <button type="button" data-water-add="1000" aria-label="Agregar 1000 ml, dos botellitas">2 botellitas</button>
                </div>
            </div>

            <form id="waterLogForm" class="water-card-form">
                <label for="water-manual-input">Cantidad de agua (ml)</label>
                <div>
                    <input id="water-manual-input" name="amountMl" type="number" min="1" max="10000" step="1" inputmode="numeric" placeholder="Ej: 500" required />
                    <button type="submit">
                        Guardar registro
                    </button>
                </div>
            </form>
        </div>
    `;
}

/**
 * 6. API Sonora: Reproduce el silbato deportivo vía Web Audio API (offline).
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
    }
}

export function getFoxEngineDebugCatalog({ environments = {} } = {}) {
    const uniqueIds = (matches) => [...new Set(matches)].sort();
    const keyframes = uniqueIds(
        [...FOX_ANIMATION_CSS.matchAll(/@keyframes\s+([a-zA-Z0-9_-]+)/g)].map((match) => match[1])
    );
    const animationClasses = uniqueIds(
        [...FOX_ANIMATION_CSS.matchAll(/\.((?:state|anim|fx)-[a-zA-Z0-9_-]+)/g)].map((match) => match[1])
    );

    return {
        animations: { keyframes, classes: animationClasses },
        foxStates: Object.entries(FOX_ACTIVITY_META).map(([id, state]) => ({
            id,
            label: state.label,
            animationClasses: state.animClass.split(/\s+/).filter(Boolean),
        })),
        backgrounds: {
            environments: Object.entries(environments).map(([id, environment]) => ({ id, label: environment.label })),
            times: Object.entries(FOX_TIME_CONFIGS).map(([id, time]) => ({ id, label: time.label })),
            palettes: Object.keys(FOX_PALETTES).map((id) => ({ id })),
        },
        climates: Object.entries(FOX_WEATHER_CONFIGS).map(([id, weather]) => ({
            id,
            label: weather.label,
            status: weather.status,
            outfit: weather.autoOutfit,
        })),
    };
}

export function debugFoxEngine(options = {}) {
    const catalog = getFoxEngineDebugCatalog(options);

    if (typeof console !== 'undefined') {
        console.groupCollapsed('Fox Engine DEBUG · IDs internas');
        console.group('Animaciones · keyframes');
        console.table(catalog.animations.keyframes.map((id) => ({ id })));
        console.groupEnd();
        console.group('Animaciones · clases');
        console.table(catalog.animations.classes.map((id) => ({ id })));
        console.groupEnd();
        console.group('Estados del zorrito');
        console.table(catalog.foxStates);
        console.groupEnd();
        console.group('Fondos');
        console.group('Entornos');
        console.table(catalog.backgrounds.environments);
        console.groupEnd();
        console.group('Franjas horarias');
        console.table(catalog.backgrounds.times);
        console.groupEnd();
        console.group('Paletas');
        console.table(catalog.backgrounds.palettes);
        console.groupEnd();
        console.groupEnd();
        console.group('Climas');
        console.table(catalog.climates);
        console.groupEnd();
        console.groupEnd();
    }

    return catalog;
}