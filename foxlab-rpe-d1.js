/**
 * ============================================================================
 * FOXLAB D1 — MÓDULO COMPLETO DE CIERRE RPE (1 A 10) CON MODELOS VECTORIALES
 * ============================================================================
 * Incluye:
 * 1. `FOX_RPE_ANIMATION_CSS`: Keyframes y clases de animación oficiales D1
 *    (incluyendo `foxWipedHeadRest` con cabeza apoyada en el suelo en RPE 10).
 * 2. `FOX_PALETTE_EDITORIAL` y `FOX_RPE_SCALES` (`gym` y `bike` con zonas y %FC).
 * 3. Constructores SVG unificados D1 (`buildWipedFoxD1`, `buildCyclingWipedFoxD1`
 *    con bicicleta tirada en el suelo, `buildCyclingParkedFoxD1`,
 *    `buildStandingEffortFoxD1`, `buildFoxD1Complete`).
 * 4. `mountFoxRpeClosingScreen(containerEl, options)`: Pantalla inmersiva completa
 *    con tarjeta de actividad, escenario del zorro y potenciómetro vertical
 *    continuo (1 abajo -> 10 arriba) con física spring y callout flotante.
 * ============================================================================
 */

export const FOX_PALETTE_EDITORIAL = {
    fur: '#C2644F',
    furDark: '#9A4A38',
    cream: '#F6F5F0',
    sage: '#2E594D',
    sageLight: '#7A9A90',
    dark: '#132A24',
    accent: '#C6A463',
    accent2: '#D99B4E'
};

export const FOX_RPE_ANIMATION_CSS = `
@keyframes foxBreathe { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(1.6px) scaleY(0.986); } }
@keyframes foxPantHeavy { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(3px) scaleY(0.95); } }
@keyframes foxWipedHeadRest { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(0.9px) rotate(1.4deg); } }
@keyframes foxHeadBob { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(1.2px) rotate(0.8deg); } }
@keyframes foxWaveArm { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-20deg); } 50% { transform: rotate(8deg); } 75% { transform: rotate(-16deg); } }
@keyframes foxStretchTilt { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-7deg); } }
@keyframes foxStretchArm { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-12deg); } }
@keyframes restSip { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-18deg) translateY(-3px); } }
@keyframes shadowPulse { 0%, 100% { transform: scaleX(1); opacity: 0.16; } 50% { transform: scaleX(0.84); opacity: 0.11; } }
@keyframes foxTailWag { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(5.5deg); } }
@keyframes earTwitch { 0%, 90%, 100% { transform: rotate(0deg); } 95% { transform: rotate(-3.5deg); } }
@keyframes floatUp { 0% { transform: translateY(0px); opacity: 0.9; } 100% { transform: translateY(-14px); opacity: 0; } }
@keyframes trophyShine { 0%, 100% { opacity: 0.3; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.15); } }

.anim-body { transform-origin: 100px 150px; animation: foxBreathe 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.anim-head { transform-origin: 100px 110px; animation: foxHeadBob 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.4s infinite; }
.anim-tail { transform-origin: 120px 146px; animation: foxTailWag 3s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.6s infinite; }
.anim-ear-l { transform-origin: 78px 76px; animation: earTwitch 5.2s ease-in-out infinite; }
.anim-shadow { transform-origin: 100px 180px; animation: shadowPulse 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.state-warmup .anim-body { transform-origin: 100px 154px; animation: foxStretchTilt 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-warmup .anim-stretch-arm { transform-origin: 116px 116px; animation: foxStretchArm 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-effort_hard .anim-body { transform-origin: 100px 155px; animation: foxPantHeavy 0.95s ease-in-out infinite; }
.state-effort_wiped .anim-wiped-chest { transform-origin: 100px 168px; animation: foxPantHeavy 1.8s ease-in-out infinite; }
.state-effort_wiped .anim-wiped-head { transform-origin: 54px 166px; animation: foxWipedHeadRest 1.8s ease-in-out -0.25s infinite; }
.state-workout_rest .anim-rest-arm { transform-origin: 117px 118px; animation: restSip 2.6s ease-in-out infinite; }
.state-streak .anim-body { animation: foxBreathe 1.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.state-streak .anim-wave-arm { transform-origin: 116px 118px; animation: foxWaveArm 1.45s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.fx-float-1 { animation: floatUp 2.2s ease-out infinite; }
.fx-float-2 { animation: floatUp 2.2s ease-out 0.9s infinite; }
.fx-trophy-star { transform-box: fill-box; transform-origin: center; animation: trophyShine 1.9s ease-in-out infinite; }

.v-slider-touch {
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
}
.v-thumb-spring {
    transition: bottom 0.24s cubic-bezier(0.22, 1, 0.36, 1),
                transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
                box-shadow 0.2s ease,
                border-color 0.2s ease;
    will-change: bottom, transform;
}
.v-slider-dragging .v-thumb-spring {
    transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1),
                box-shadow 0.15s ease,
                border-color 0.15s ease;
}
.v-num-chip {
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
                background-color 0.18s ease,
                color 0.18s ease;
}
`;

const FOX_RPE_SCREEN_CSS = `
.fox-rpe-screen {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: min(100%, 410px);
    height: min(760px, calc(100vh - 24px));
    height: min(760px, calc(100dvh - 24px));
    min-height: min(540px, calc(100vh - 24px));
    min-height: min(540px, calc(100dvh - 24px));
    overflow: hidden;
    padding: 16px;
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 36px;
    color: #132A24;
    background: linear-gradient(180deg, #E2EAE3 0%, #E7EDE6 61%, #57786B 61%, #57786B 100%);
    font-family: inherit;
    user-select: none;
    box-shadow: 0 25px 60px rgba(0,0,0,.24);
}
.fox-rpe-screen * { box-sizing: border-box; }
.fox-rpe-screen [hidden] { display: none !important; }
.fox-rpe-scenery { position: absolute; z-index: -1; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.fox-rpe-header { position: relative; z-index: 1; display: grid; gap: 10px; padding-top: max(0px, env(safe-area-inset-top)); }
.fox-rpe-topline { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.fox-rpe-kicker, .fox-rpe-activity-card, .fox-rpe-slider {
    border: 1px solid rgba(255,255,255,.68);
    background: rgba(255,255,255,.88);
    box-shadow: 0 8px 26px rgba(0,0,0,.13);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
}
.fox-rpe-kicker { max-width: calc(100% - 104px); padding: 10px 14px; border-radius: 16px; }
.fox-rpe-kicker p { margin: 0; font-size: 12px; font-weight: 850; line-height: 1.3; }
.fox-rpe-kicker [data-hud-status] { margin-top: 2px; font-size: 11px; }
.fox-rpe-gps { flex: 0 0 auto; max-width: 43%; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,.85); color: #2E594D; font-size: 10px; font-weight: 850; }
.fox-rpe-activity-card { display: grid; gap: 8px; padding: 10px 14px; border-radius: 16px; }
.fox-rpe-activity-summary { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
.fox-rpe-title-wrap { min-width: 0; }
.fox-rpe-title-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.fox-rpe-icon { flex: 0 0 auto; font-size: 14px; }
.fox-rpe-title { margin: 0; overflow: hidden; font-size: 12px; font-weight: 850; text-overflow: ellipsis; white-space: nowrap; }
.fox-rpe-subtitle { margin: 2px 0 0; overflow: hidden; color: #5A6B65; font-size: 10px; font-weight: 550; text-overflow: ellipsis; white-space: nowrap; }
.fox-rpe-kcal { flex: 0 0 auto; padding: 2px 8px; border-radius: 8px; background: #E8EFEA; font-size: 10px; font-weight: 850; }
.fox-rpe-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-top: 6px; border-top: 1px solid #E5E2D9; text-align: center; }
.fox-rpe-stat { min-width: 0; padding: 0 5px; }
.fox-rpe-stat + .fox-rpe-stat { border-left: 1px solid #E5E2D9; }
.fox-rpe-stat-label { margin: 0; color: #6D7D77; font-size: 9px; font-weight: 850; letter-spacing: .07em; text-transform: uppercase; }
.fox-rpe-stat-value { margin: 2px 0 0; overflow: hidden; font-size: 12px; font-weight: 850; font-variant-numeric: tabular-nums; text-overflow: ellipsis; white-space: nowrap; }
.fox-rpe-zones { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 6px; border-top: 1px solid #E5E2D9; font-size: 10px; }
.fox-rpe-zone { min-width: 0; overflow: hidden; font-weight: 850; text-overflow: ellipsis; white-space: nowrap; }
.fox-rpe-hr { flex: 0 0 auto; color: #6D7D77; font-weight: 750; font-variant-numeric: tabular-nums; }
.fox-rpe-result { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 0 0; border-top: 1px solid #E5E2D9; font-size: 10px; font-weight: 750; }
.fox-rpe-result input { width: 64px; min-height: 30px; padding: 4px 7px; border: 1px solid #C9D3CD; border-radius: 8px; background: #fff; color: #132A24; font: inherit; font-weight: 850; text-align: center; }
.fox-rpe-main { position: relative; z-index: 1; display: flex; flex: 1; align-items: center; justify-content: center; min-height: 0; padding: 8px 16px; }
.fox-rpe-fox { display: flex; align-items: center; justify-content: center; width: min(240px, calc(100vw - 150px)); height: min(240px, calc(100vw - 150px)); margin: 56px 0 0 -40px; }
.fox-rpe-fox svg { display: block; width: 100%; height: 100%; overflow: visible; }
.fox-rpe-slider { position: absolute; top: 16px; right: 12px; bottom: 16px; display: flex; align-items: center; justify-content: center; width: 76px; padding: 14px 8px; border-radius: 28px; touch-action: none; cursor: ns-resize; }
.fox-rpe-track:focus-visible { outline: 3px solid #C6A463; outline-offset: 3px; }
.fox-rpe-track { position: relative; width: 14px; height: 100%; min-height: 180px; border-radius: 999px; background: linear-gradient(0deg, #6E9E82 0%, #D9A74A 52%, #C25943 100%); box-shadow: inset 0 1px 3px rgba(19,42,36,.18), 0 0 0 1px rgba(19,42,36,.12); }
.fox-rpe-track-highlight { position: absolute; inset: 4px auto 4px 2px; width: 4px; border-radius: 999px; background: rgba(255,255,255,.4); pointer-events: none; }
.fox-rpe-thumb { position: absolute; bottom: 44.44%; left: 50%; display: grid; place-items: center; width: 32px; height: 32px; transform: translate(-50%, 50%); border: 3.5px solid #132A24; border-radius: 50%; background: #F6F5F0; box-shadow: 0 6px 16px -2px rgba(19,42,36,.35), 0 2px 6px rgba(19,42,36,.22); transition: bottom .24s cubic-bezier(.22,1,.36,1), transform .22s cubic-bezier(.34,1.56,.64,1), box-shadow .2s ease, border-color .2s ease; will-change: bottom, transform; }
.fox-rpe-dot { width: 10px; height: 10px; border-radius: 50%; background: #B58938; }
.fox-rpe-callout { position: absolute; right: 39px; display: flex; align-items: center; gap: 4px; padding: 5px 9px; border-radius: 10px; background: #132A24; color: #F6F5F0; box-shadow: 0 5px 16px rgba(0,0,0,.22); font-size: 12px; font-weight: 900; white-space: nowrap; opacity: 0; transform: scale(.75); pointer-events: none; transition: opacity .15s ease, transform .15s ease; }
.fox-rpe-callout.is-visible { opacity: 1; transform: scale(1); }
.fox-rpe-callout small { font-size: 9px; font-weight: 750; opacity: .75; }
.fox-rpe-numbers { display: flex; flex-direction: column; justify-content: space-between; align-items: center; height: 100%; margin-left: 10px; }
.fox-rpe-number { display: grid; place-items: center; width: 24px; height: 20px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: #4A5D57; font: inherit; font-size: 10px; font-weight: 850; cursor: pointer; transition: transform .2s cubic-bezier(.34,1.56,.64,1), background-color .18s ease, color .18s ease; }
.fox-rpe-number[aria-pressed="true"] { color: #fff; }
.fox-rpe-footer { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: max(0px, env(safe-area-inset-bottom)); }
.fox-rpe-save, .fox-rpe-cancel, .fox-rpe-skip { min-height: 44px; border: 1px solid rgba(255,255,255,.55); border-radius: 15px; background: #E8EFEA; color: #132A24; box-shadow: 0 6px 18px rgba(0,0,0,.16); font: inherit; font-size: 11px; font-weight: 850; cursor: pointer; transition: transform .15s ease, background-color .15s ease, opacity .15s ease; }
.fox-rpe-save { min-width: 126px; padding: 14px 20px; }
.fox-rpe-skip { padding: 8px 12px; }
.fox-rpe-cancel { display: grid; place-items: center; width: 48px; min-height: 48px; padding: 0; color: #A84432; font-size: 18px; }
.fox-rpe-save:not(:disabled):hover, .fox-rpe-cancel:hover, .fox-rpe-skip:hover { transform: translateY(-1px); background: #fff; }
.fox-rpe-save:disabled { cursor: not-allowed; opacity: .55; box-shadow: none; }
.fox-rpe-screen button:focus-visible, .fox-rpe-result input:focus-visible { outline: 3px solid #C6A463; outline-offset: 2px; }
@media (max-height: 680px) {
    .fox-rpe-screen { padding-top: 8px; padding-bottom: 8px; }
    .fox-rpe-header { gap: 6px; }
    .fox-rpe-activity-card { gap: 6px; padding: 7px 9px; }
    .fox-rpe-main { padding-top: 2px; padding-bottom: 2px; }
    .fox-rpe-fox { width: min(48vh, 220px); height: min(48vh, 220px); margin-top: 10px; }
    .fox-rpe-slider { top: 4px; bottom: 4px; }
}
@media (prefers-reduced-motion: reduce) {
    .fox-rpe-screen *, .fox-rpe-screen *::before, .fox-rpe-screen *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

export function ensureFoxRpeStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('foxlab-rpe-d1-styles')) return;
    const style = document.createElement('style');
    style.id = 'foxlab-rpe-d1-styles';
    style.textContent = `${FOX_RPE_ANIMATION_CSS}\n${FOX_RPE_SCREEN_CSS}`;
    document.head.appendChild(style);
}

export const FOX_RPE_SCALES = {
    gym: [
        { activity: 'effort_recovery', rpe: 'RPE 1-2', minRpe: 1, maxRpe: 2, mood: 'Muy suave', zone: 'Zona 1 · Regenerativo', hr: '~50-60% FC máx', color: '#2E594D' },
        { activity: 'effort_fresh', rpe: 'RPE 3-4', minRpe: 3, maxRpe: 4, mood: 'Entero · Con resto', zone: 'Zona 2 · Aeróbico Base', hr: '~60-70% FC máx', color: '#2E594D' },
        { activity: 'effort_solid', rpe: 'RPE 5-6', minRpe: 5, maxRpe: 6, mood: 'Buen esfuerzo', zone: 'Zona 3 · Tempo Aeróbico', hr: '~70-80% FC máx', color: '#B58938' },
        { activity: 'effort_tempo', rpe: 'RPE 7', minRpe: 7, maxRpe: 7, mood: 'Intenso · Pausa agua', zone: 'Zona 4 · Umbral', hr: '~80-85% FC máx', color: '#C2644F' },
        { activity: 'effort_hard', rpe: 'RPE 8-9', minRpe: 8, maxRpe: 9, mood: 'Sin aire · Manos en rodillas', zone: 'Zona 4-5 · Anaeróbico', hr: '~85-94% FC máx', color: '#9A3422' },
        { activity: 'effort_wiped', rpe: 'RPE 10', minRpe: 10, maxRpe: 10, mood: 'Detonado · En el mat', zone: 'Zona 5 · Máximo VO2', hr: '~95-100% FC máx', color: '#822617' }
    ],
    bike: [
        { activity: 'cycling_ready', rpe: 'RPE 1-2', minRpe: 1, maxRpe: 2, mood: 'Fresco junto a la bici', zone: 'Zona 1 · Cadencia libre', hr: '~50-60% FC máx', color: '#2E594D' },
        { activity: 'cycling_done', rpe: 'RPE 3-4', minRpe: 3, maxRpe: 4, mood: 'Ruta cómoda · Con resto', zone: 'Zona 2 · Fondo Aeróbico', hr: '~60-70% FC máx', color: '#2E594D' },
        { activity: 'cycling_done', rpe: 'RPE 5-6', minRpe: 5, maxRpe: 6, mood: 'Buen ritmo en ruta', zone: 'Zona 3 · Tempo Ruta', hr: '~70-80% FC máx', color: '#B58938' },
        { activity: 'cycling_pause', rpe: 'RPE 7', minRpe: 7, maxRpe: 7, mood: 'Intenso · Hidratando', zone: 'Zona 4 · Umbral Ruta', hr: '~80-85% FC máx', color: '#C2644F' },
        { activity: 'cycling_effort_hard', rpe: 'RPE 8-9', minRpe: 8, maxRpe: 9, mood: 'Sin aire en el manubrio', zone: 'Zona 5 · Anaeróbico', hr: '~90-95% FC máx', color: '#9A3422' },
        { activity: 'cycling_effort_wiped', rpe: 'RPE 10', minRpe: 10, maxRpe: 10, mood: 'Piernas detonadas', zone: 'Zona 5 · Vaciado total', hr: '~95-100% FC máx', color: '#822617' }
    ]
};

export function resolveRpeItem(rpeValue, activityKey = 'strength') {
    const scale = activityKey === 'cycling' ? FOX_RPE_SCALES.bike : FOX_RPE_SCALES.gym;
    const num = Math.max(1, Math.min(10, Number(rpeValue) || 5));
    return scale.find(item => num >= item.minRpe && num <= item.maxRpe) || scale[2];
}

export function buildWipedFoxD1(p = FOX_PALETTE_EDITORIAL) {
    return `
        <g class="state-effort_wiped">
            <ellipse cx="100" cy="181" rx="64" ry="5.5" fill="#000000" opacity="0.18"/>
            <rect x="44" y="177" width="112" height="5" rx="2.5" fill="${p.sageLight}" opacity="0.65"/>

            <path d="M 52 172 Q 22 178 20 162 Q 19 150 34 154 Q 46 158 56 168 Z" fill="${p.fur}"/>
            <path d="M 20 162 Q 19 150 34 154 Q 34 161 25 166 Z" fill="${p.cream}"/>

            <rect x="108" y="168" width="22" height="7.5" rx="3" fill="${p.fur}"/>
            <path d="M 129 165 Q 135 165 135 172 L 135 178 L 126 178 L 126 168 Z" fill="${p.cream}"/>
            <rect x="133" y="165" width="3" height="13" rx="1" fill="${p.dark}"/>
            <rect x="110" y="172" width="24" height="7.5" rx="3" fill="${p.furDark}"/>
            <path d="M 133 169 Q 139 169 139 176 L 139 182 L 130 182 L 130 172 Z" fill="${p.cream}"/>
            <rect x="137" y="169" width="3" height="13" rx="1" fill="${p.dark}"/>

            <g class="anim-wiped-chest">
                <rect x="74" y="159" width="36" height="19" rx="6" fill="${p.sage}"/>
                <rect x="88" y="159" width="5" height="19" fill="${p.dark}"/>
                <rect x="102" y="160" width="14" height="18" rx="4" fill="${p.dark}"/>
                <path d="M 84 170 L 74 180 L 86 182" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="88" cy="182" r="4.2" fill="${p.cream}"/>
            </g>

            <g class="anim-wiped-head">
                <g transform="translate(56, 152) rotate(-78)">
                    <polygon points="-24,-10 -28,-36 -4,-20" fill="${p.fur}"/>
                    <polygon points="-21,-12 -24,-30 -8,-19" fill="${p.dark}"/>
                    <polygon points="24,-10 28,-36 4,-20" fill="${p.fur}"/>
                    <polygon points="21,-12 24,-30 8,-19" fill="${p.dark}"/>
                    <ellipse cx="0" cy="0" rx="28" ry="23" fill="${p.fur}"/>
                    <path d="M -28 1 Q -12 2 0 7 Q 12 2 28 1 Q 26 23 0 24 Q -26 23 -28 1 Z" fill="${p.cream}"/>
                    <path d="M -27 -10 Q 0 -15 27 -10 L 27 -4 Q 0 -9 -27 -4 Z" fill="${p.cream}"/>
                    <path d="M -27 -8 Q 0 -13 27 -8" fill="none" stroke="${p.sage}" stroke-width="2"/>
                    <path d="M -15 -3 L -9 3 M -9 -3 L -15 3" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                    <path d="M 9 -3 L 15 3 M 15 -3 L 9 3" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                    <ellipse cx="0" cy="10" rx="3.8" ry="2.6" fill="${p.dark}"/>
                    <path d="M -4 15 Q 0 18 4 15" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                    <path d="M 1 16 Q 4 22 0 23 Q -3 22 -1 16 Z" fill="#F87171"/>
                </g>
            </g>

            <path d="M 54 126 Q 50 116 56 108" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" class="fx-float-1"/>
            <path d="M 76 132 Q 82 122 76 114" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-2"/>
            <path d="M 40 134 Q 36 126 41 119" fill="none" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>
        </g>
    `;
}

export function buildCyclingWipedFoxD1(p = FOX_PALETTE_EDITORIAL) {
    return `
        <g class="state-effort_wiped">
            <ellipse cx="116" cy="166" rx="48" ry="6" fill="#000000" opacity="0.14"/>
            <ellipse cx="88" cy="181" rx="64" ry="5.5" fill="#000000" opacity="0.18"/>

            <!-- Bicicleta tirada de costado en el suelo -->
            <g transform="translate(114, 152) scale(0.92, 0.44) rotate(8)">
                <circle cx="-36" cy="0" r="19" fill="none" stroke="${p.dark}" stroke-width="3.6"/>
                <circle cx="-36" cy="0" r="14" fill="none" stroke="${p.cream}" stroke-width="1.2"/>
                <circle cx="-36" cy="0" r="3" fill="${p.accent}"/>
                <circle cx="36" cy="0" r="19" fill="none" stroke="${p.dark}" stroke-width="3.6"/>
                <circle cx="36" cy="0" r="14" fill="none" stroke="${p.cream}" stroke-width="1.2"/>
                <circle cx="36" cy="0" r="3" fill="${p.accent}"/>
                <g fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="-36,0 -12,-26 -2,-2" stroke="${p.fur}" stroke-width="3.4"/>
                    <line x1="-12" y1="-26" x2="20" y2="-26" stroke="${p.fur}" stroke-width="3.4"/>
                    <line x1="-2" y1="-2" x2="20" y2="-26" stroke="${p.fur}" stroke-width="3.4"/>
                    <line x1="17" y1="-34" x2="36" y2="0" stroke="${p.dark}" stroke-width="3.2"/>
                    <path d="M 16 -34 L 23 -40 Q 29 -40 28 -34" stroke="${p.dark}" stroke-width="3"/>
                    <line x1="-14" y1="-26" x2="-16" y2="-33" stroke="${p.dark}" stroke-width="3"/>
                    <rect x="-22" y="-36" width="13" height="4.5" rx="2" fill="${p.dark}"/>
                </g>
            </g>

            <!-- Zorro tirado en el suelo con casco D1 -->
            <path d="M 48 172 Q 18 178 16 162 Q 15 150 30 154 Q 42 158 52 168 Z" fill="${p.fur}"/>
            <path d="M 16 162 Q 15 150 30 154 Q 30 161 21 166 Z" fill="${p.cream}"/>

            <rect x="104" y="168" width="22" height="7.5" rx="3" fill="${p.fur}"/>
            <path d="M 125 165 Q 131 165 131 172 L 131 178 L 122 178 L 122 168 Z" fill="${p.cream}"/>
            <rect x="129" y="165" width="3" height="13" rx="1" fill="${p.dark}"/>
            <rect x="106" y="172" width="24" height="7.5" rx="3" fill="${p.furDark}"/>
            <path d="M 129 169 Q 135 169 135 176 L 135 182 L 126 182 L 126 172 Z" fill="${p.cream}"/>
            <rect x="133" y="169" width="3" height="13" rx="1" fill="${p.dark}"/>

            <g class="anim-wiped-chest">
                <rect x="70" y="159" width="36" height="19" rx="6" fill="${p.sage}"/>
                <rect x="84" y="159" width="5" height="19" fill="${p.dark}"/>
                <rect x="98" y="160" width="14" height="18" rx="4" fill="${p.dark}"/>
                <path d="M 80 170 L 70 180 L 82 182" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="84" cy="182" r="4.2" fill="${p.cream}"/>
            </g>

            <g class="anim-wiped-head">
                <g transform="translate(52, 156) rotate(-78)">
                    <polygon points="-24,-10 -28,-36 -4,-20" fill="${p.fur}"/>
                    <polygon points="-21,-12 -24,-30 -8,-19" fill="${p.dark}"/>
                    <polygon points="24,-10 28,-36 4,-20" fill="${p.fur}"/>
                    <polygon points="21,-12 24,-30 8,-19" fill="${p.dark}"/>
                    <ellipse cx="0" cy="0" rx="28" ry="23" fill="${p.fur}"/>
                    <path d="M -28 1 Q -12 2 0 7 Q 12 2 28 1 Q 26 23 0 24 Q -26 23 -28 1 Z" fill="${p.cream}"/>
                    <path d="M -25 -12 Q 0 -31 25 -12 L 26 -7 Q 0 -13 -26 -7 Z" fill="${p.sage}"/>
                    <path d="M -16 -15 Q 0 -22 16 -15" fill="none" stroke="${p.cream}" stroke-width="2" stroke-linecap="round"/>
                    <path d="M -15 -3 L -9 3 M -9 -3 L -15 3" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                    <path d="M 9 -3 L 15 3 M 15 -3 L 9 3" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                    <ellipse cx="0" cy="10" rx="3.8" ry="2.6" fill="${p.dark}"/>
                    <path d="M -4 15 Q 0 18 4 15" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>
                    <path d="M 1 16 Q 4 22 0 23 Q -3 22 -1 16 Z" fill="#F87171"/>
                </g>
            </g>

            <path d="M 50 130 Q 46 120 52 112" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" class="fx-float-1"/>
            <path d="M 74 136 Q 80 126 74 118" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-2"/>
            <path d="M 36 138 Q 32 130 37 123" fill="none" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>
        </g>
    `;
}

export function buildCyclingParkedFoxD1(p = FOX_PALETTE_EDITORIAL, actKey = 'cycling_done') {
    const isDone = actKey === 'cycling_done';
    const isReady = actKey === 'cycling_ready';
    const isHard = actKey === 'cycling_effort_hard';
    const jerseyFill = p.sage;
    const stripeFill = p.dark;

    const eyesMarkup = isDone
        ? `<path d="M 64 88 Q 69 82 74 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/><path d="M 88 88 Q 93 82 98 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`
        : isHard
            ? `<path d="M 64 85 L 73 88 L 64 90" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M 98 85 L 89 88 L 98 90" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
            : `<circle cx="69" cy="87" r="3.8" fill="${p.dark}"/><circle cx="67.8" cy="85.8" r="1.2" fill="#FFFFFF"/><circle cx="93" cy="87" r="3.8" fill="${p.dark}"/><circle cx="91.8" cy="85.8" r="1.2" fill="#FFFFFF"/>`;

    const mouthMarkup = isHard
        ? `<ellipse cx="81" cy="102" rx="4.2" ry="3" fill="${p.dark}"/><path d="M 79 103 Q 81 108 83 103 Z" fill="#F87171"/>`
        : `<path d="M 75 100 Q 81 105 87 100" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>`;

    const leftArm = isDone
        ? `<g class="anim-wave-arm" style="transform-origin: 65px 116px;"><path d="M 65 116 L 51 94" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="92" r="4.8" fill="${p.cream}"/></g>`
        : isReady
            ? `<g><path d="M 65 116 L 54 128 L 63 136" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="136" r="4.5" fill="${p.cream}"/></g>`
            : isHard
                ? `<g><path d="M 65 116 L 58 136 L 68 153" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="69" cy="154" r="4.5" fill="${p.cream}"/></g>`
                : `<g><path d="M 65 116 L 54 130 L 63 135" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="135" r="4.5" fill="${p.cream}"/><rect x="52" y="122" width="8" height="14" rx="2.5" fill="#38BDF8"/><rect x="54" y="119" width="4" height="3" rx="1" fill="${p.dark}"/></g>`;

    const rightArm = (isReady || isHard)
        ? `<path d="M 97 115 L 118 121 L 136 123" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="137" cy="123" r="4.5" fill="${p.cream}"/>`
        : `<path d="M 97 115 L 114 123" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="116" cy="124" r="4.5" fill="${p.cream}"/>`;

    const doneExtras = isDone
        ? `<polygon points="44,68 46.5,73.5 52.5,73.5 47.5,77 49.5,82.5 44,79 38.5,82.5 40.5,77 35.5,73.5 41.5,73.5" fill="#FBBF24" class="fx-trophy-star"/><circle cx="114" cy="56" r="2.8" fill="#FDE047" class="fx-float-1"/>`
        : isReady
            ? `<circle cx="118" cy="56" r="2.4" fill="${p.accent}" class="fx-float-1"/>`
            : isHard
                ? `<path d="M 44 74 Q 47 81 44 84 Q 41 81 44 74 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 118 76 Q 121 83 118 86 Q 115 83 118 76 Z" fill="#60A5FA" class="fx-float-2"/><path d="M 114 96 Q 122 93 128 97" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>`
                : `<path d="M 48 74 Q 51 80 48 83 Q 45 80 48 74 Z" fill="#60A5FA" class="fx-float-1"/>`;

    const bodyTilt = isHard ? 'transform="rotate(11 81 148)"' : '';

    return `
        <g class="${isDone ? 'state-streak' : isHard ? 'state-effort_hard' : ''}">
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
                    <path d="M 66 146 Q 34 146 36 114 Q 38 96 52 98 Q 64 102 68 134 Z" fill="${p.fur}"/>
                    <path d="M 36 114 Q 38 96 52 98 Q 55 107 45 116 Z" fill="${p.cream}"/>
                </g>
                <rect x="68" y="154" width="8.5" height="17" fill="${p.fur}"/>
                <path d="M 60 171 Q 60 165 69 165 L 74 165 Q 79 165 79 171 L 79 177 L 60 177 Z" fill="${p.cream}"/>
                <rect x="60" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
                <rect x="86" y="154" width="8.5" height="17" fill="${p.fur}"/>
                <path d="M 83.5 171 Q 83.5 165 88.5 165 L 93.5 165 Q 102.5 165 102.5 171 L 102.5 177 L 83.5 177 Z" fill="${p.cream}"/>
                <rect x="83.5" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>
                <g class="anim-body" style="transform-origin: 81px 150px;" ${bodyTilt}>
                    ${leftArm}
                    <path d="M 65 110 L 97 110 L 100 146 L 62 146 Z" fill="${jerseyFill}"/>
                    <rect x="63" y="123" width="36" height="5.5" fill="${stripeFill}"/>
                    <path d="M 62 145 L 100 145 L 102 158 L 84 158 L 81 153 L 78 158 L 60 158 Z" fill="${p.dark}"/>
                    ${rightArm}
                    <g class="anim-head" style="transform-origin: 81px 110px;">
                        <polygon points="50,73 46,43 70,61" fill="${p.fur}"/>
                        <polygon points="54,70 51,49 66,62" fill="${p.dark}"/>
                        <polygon points="112,73 116,43 92,61" fill="${p.fur}"/>
                        <polygon points="108,70 111,49 96,62" fill="${p.dark}"/>
                        <path d="M 48 83 Q 48 55 81 55 Q 114 55 114 83 Q 114 111 81 112 Q 48 111 48 83 Z" fill="${p.fur}"/>
                        <path d="M 48 84 Q 66 85 81 91 Q 96 85 114 84 Q 112 111 81 112 Q 50 111 48 84 Z" fill="${p.cream}"/>
                        <path d="M 52 67 Q 81 44 110 67 L 112 73 Q 81 66 50 73 Z" fill="${p.sage}"/>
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

export function buildStandingEffortFoxD1(p = FOX_PALETTE_EDITORIAL, actKey = 'effort_solid') {
    const jerseyFill = p.sage;
    const stripeFill = p.dark;

    const isRecovery = actKey === 'effort_recovery';
    const isFresh = actKey === 'effort_fresh';
    const isTempo = actKey === 'effort_tempo';
    const isHard = actKey === 'effort_hard';

    const animClass = isRecovery ? 'state-warmup'
        : isFresh ? 'state-streak'
        : isTempo ? 'state-workout_rest'
        : isHard ? 'state-effort_hard'
        : '';

    const bodyTilt = isHard ? 'transform="rotate(11 100 148)"' : '';

    let eyesSvg = '';
    let mouthSvg = '';
    let fxSvg = '';

    if (isRecovery || isFresh) {
        eyesSvg = `
            <path d="M 81 88 Q 86 82 91 88" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M 109 88 Q 114 82 119 88" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`;
        mouthSvg = `<path d="M 93 99 Q 100 105 107 99" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;
        fxSvg = isFresh
            ? `<polygon points="56,64 58.5,69.5 64.5,69.5 59.5,73 61.5,78.5 56,75 50.5,78.5 52.5,73 47.5,69.5 53.5,69.5" fill="#FBBF24" class="fx-trophy-star"/>
               <circle cx="144" cy="58" r="2.8" fill="#FDE047" class="fx-float-1"/>`
            : `<circle cx="142" cy="54" r="2.5" fill="${p.accent}" class="fx-float-1"/>`;
    } else if (isHard) {
        eyesSvg = `
            <path d="M 81 85 L 91 88 L 81 90" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M 119 85 L 109 88 L 119 90" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
        mouthSvg = `
            <ellipse cx="100" cy="102" rx="4.4" ry="3.2" fill="${p.dark}"/>
            <path d="M 98 103 Q 100 108 102 103 Z" fill="#F87171"/>`;
        fxSvg = `
            <path d="M 58 72 Q 61 79 58 82 Q 55 79 58 72 Z" fill="#60A5FA" class="fx-float-1"/>
            <path d="M 142 74 Q 145 81 142 84 Q 139 81 142 74 Z" fill="#60A5FA" class="fx-float-2"/>
            <path d="M 134 96 Q 142 93 148 97" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>`;
    } else {
        eyesSvg = `
            <circle cx="86" cy="87" r="4" fill="${p.dark}"/><circle cx="84.7" cy="85.7" r="1.3" fill="#FFFFFF"/>
            <circle cx="114" cy="87" r="4" fill="${p.dark}"/><circle cx="112.7" cy="85.7" r="1.3" fill="#FFFFFF"/>`;
        mouthSvg = `<path d="M 94 100 Q 100 105 106 100" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;
        fxSvg = `<path d="M 138 72 Q 141 78 138 81 Q 135 78 138 72 Z" fill="#60A5FA" class="fx-float-1"/>`;
    }

    let leftArm = '';
    let rightArm = '';

    if (isRecovery) {
        leftArm = `<path d="M 83 116 L 73 128 L 83 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="83" cy="137" r="4.5" fill="${p.cream}"/>`;
        rightArm = `<g class="anim-stretch-arm"><path d="M 117 116 L 129 96 L 116 80" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="115" cy="79" r="4.6" fill="${p.cream}"/></g>`;
    } else if (isFresh) {
        leftArm = `<path d="M 83 116 L 72 128 L 83 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="83" cy="137" r="4.5" fill="${p.cream}"/>`;
        rightArm = `<g class="anim-wave-arm"><path d="M 117 116 L 131 94" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="132" cy="92" r="4.8" fill="${p.cream}"/></g>`;
    } else if (isTempo) {
        leftArm = `<path d="M 83 116 L 73 128 L 83 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="83" cy="137" r="4.5" fill="${p.cream}"/>`;
        rightArm = `
            <g class="anim-rest-arm">
                <path d="M 117 116 L 129 125 L 122 112" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
                <rect x="117" y="99" width="8" height="14" rx="2.5" fill="#38BDF8"/>
                <rect x="119" y="96" width="4" height="3" rx="1" fill="${p.dark}"/>
                <circle cx="122" cy="111" r="4.4" fill="${p.cream}"/>
            </g>`;
    } else if (isHard) {
        leftArm = `<path d="M 83 116 L 76 136 L 87 153" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="88" cy="154" r="4.5" fill="${p.cream}"/>`;
        rightArm = `<path d="M 117 116 L 124 136 L 113 153" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="112" cy="154" r="4.5" fill="${p.cream}"/>`;
    } else {
        leftArm = `<path d="M 83 116 L 72 128 L 83 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="83" cy="137" r="4.5" fill="${p.cream}"/>`;
        rightArm = `<path d="M 117 116 L 128 128 L 117 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="117" cy="137" r="4.5" fill="${p.cream}"/>`;
    }

    const headbandSvg = `<path d="M 65 71 Q 100 66 135 71 L 135 79 Q 100 74 65 79 Z" fill="${p.cream}"/>
           <path d="M 65 74 Q 100 69 135 74 L 135 77 Q 100 72 65 77 Z" fill="${p.sage}"/>`;

    return `
        <g class="${animClass}">
            <ellipse cx="100" cy="180" rx="23" ry="4.5" fill="#000000" class="anim-shadow"/>
            <g class="anim-tail">
                <path d="M 114 146 Q 150 144 152 114 Q 152 96 138 98 Q 124 102 114 134 Z" fill="${p.fur}"/>
                <path d="M 152 114 Q 152 96 138 98 Q 136 107 146 116 Z" fill="${p.cream}"/>
            </g>
            <rect x="86" y="154" width="8.5" height="17" fill="${p.fur}"/>
            <path d="M 80 171 Q 80 165 89 165 L 94 165 Q 99 165 99 171 L 99 177 L 80 177 Z" fill="${p.cream}"/>
            <rect x="80" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>

            <rect x="105.5" y="154" width="8.5" height="17" fill="${p.fur}"/>
            <path d="M 101 171 Q 101 165 106 165 L 111 165 Q 120 165 120 171 L 120 177 L 101 177 Z" fill="${p.cream}"/>
            <rect x="101" y="174.5" width="19" height="3" rx="1" fill="${p.dark}"/>

            <g class="anim-body" ${bodyTilt}>
                ${leftArm}
                <path d="M 84 110 L 116 110 L 119 146 L 81 146 Z" fill="${jerseyFill}"/>
                <rect x="82" y="123" width="36" height="5.5" fill="${stripeFill}"/>
                <path d="M 81 145 L 119 145 L 121 158 L 103 158 L 100 153 L 97 158 L 79 158 Z" fill="${p.dark}"/>
                ${rightArm}

                <g class="anim-head">
                    <g class="anim-ear-l">
                        <polygon points="66,73 62,42 88,61" fill="${p.fur}"/>
                        <polygon points="70,70 67,49 84,62" fill="${p.dark}"/>
                    </g>
                    <polygon points="134,73 138,42 112,61" fill="${p.fur}"/>
                    <polygon points="130,70 133,49 116,62" fill="${p.dark}"/>

                    <path d="M 65 83 Q 65 55 100 55 Q 135 55 135 83 Q 135 111 100 112 Q 65 111 65 83 Z" fill="${p.fur}"/>
                    <path d="M 65 84 Q 84 85 100 91 Q 116 85 135 84 Q 133 111 100 112 Q 67 111 65 84 Z" fill="${p.cream}"/>
                    ${headbandSvg}
                    ${eyesSvg}
                    <ellipse cx="100" cy="95" rx="4.5" ry="3.2" fill="${p.dark}"/>
                    ${mouthSvg}
                </g>
            </g>
            ${fxSvg}
        </g>
    `;
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

export function buildFoxD1Complete({ activity = 'strength', rpe = 5 } = {}) {
    const p = FOX_PALETTE_EDITORIAL;
    const rpeItem = resolveRpeItem(rpe, activity);
    const actKey = rpeItem.activity;

    let innerSvg = '';
    if (actKey === 'effort_wiped') {
        innerSvg = buildWipedFoxD1(p);
    } else if (actKey === 'cycling_effort_wiped') {
        innerSvg = buildCyclingWipedFoxD1(p);
    } else if (activity === 'cycling') {
        innerSvg = buildCyclingParkedFoxD1(p, actKey);
    } else {
        innerSvg = buildStandingEffortFoxD1(p, actKey);
    }

    return `
        <svg class="w-60 h-60 overflow-visible" viewBox="16 28 168 164">
            ${innerSvg}
        </svg>
    `;
}

/**
 * Monta la pantalla completa de cierre RPE (con escenario FoxLab D1, tarjeta de
 * resumen de la actividad, potenciómetro vertical táctil suave 1..10 y botones
 * Guardar RPE / Cancelar) dentro de `containerEl`.
 */
export function mountFoxRpeClosingScreen(containerEl, {
    activity = 'strength',
    initialRpe = 5,
    kicker = 'RPE · Circuito de Fuerza',
    gpsPill = 'Sin GPS · Sala',
    icon = '🏋️',
    title = 'Full Body · Fuerza Base',
    subtitle = 'Hoy · 4 ejercicios · 14 series completadas',
    kcal = '~310 kcal',
    stats = [
        { label: 'DURACIÓN', value: '38:20' },
        { label: 'VOLUMEN', value: '3.420 kg' },
        { label: 'BLOQUES', value: '14 / 14' }
    ],
    resultControl = '',
    saveAction = '',
    cancelAction = '',
    showSkipRpe = false,
    initiallyConfirmed = false,
    onChange,
    onSave,
    onCancel
} = {}) {
    if (!containerEl) return null;
    ensureFoxRpeStyles();

    let currentRpe = Math.min(10, Math.max(1, Number(initialRpe) || 5));
    let lastRenderedFoxKey = '';

    const numbersHtml = Array.from({ length: 10 }, (_, idx) => {
        const i = 10 - idx;
        return `<button type="button" data-rpe-num="${i}"
                    class="fox-rpe-number" aria-label="RPE ${i} de 10" aria-pressed="${i === currentRpe}">${i}</button>`;
    }).join('');

    containerEl.innerHTML = `
        <div class="fox-rpe-screen"
             style="background: linear-gradient(180deg, #E2EAE3 0%, #E7EDE6 61%, #57786B 61%, #57786B 100%);">

            <svg class="fox-rpe-scenery" viewBox="0 0 410 760" preserveAspectRatio="none">
                <circle cx="298" cy="240" r="27" fill="#F6F5F0" opacity="0.65"/>
                <circle cx="298" cy="240" r="17" fill="#DC9A46"/>
                <path d="M 58 250 Q 68 236 83 241 Q 94 234 103 245 Q 112 248 107 254 L 56 254 Q 51 252 58 250 Z" fill="#FFFFFF" opacity="0.82"/>
                <path d="M 230 274 Q 238 263 250 267 Q 259 261 266 270 Q 273 272 269 277 L 228 277 Q 224 275 230 274 Z" fill="#FFFFFF" opacity="0.82"/>
                <path d="M 332 252 Q 342 238 358 243 Q 370 236 380 247 Q 390 250 385 256 L 330 256 Q 325 254 332 252 Z" fill="#FFFFFF" opacity="0.72"/>
                <path d="M 0 462 Q 115 446 235 458 Q 330 468 410 454 L 410 505 L 0 505 Z" fill="#9BB3A8"/>
                <circle cx="66" cy="442" r="21" fill="#9BB3A8"/>
                <circle cx="298" cy="446" r="23" fill="#9BB3A8"/>
                <circle cx="348" cy="449" r="19" fill="#9BB3A8"/>
                <path d="M 0 486 Q 195 470 410 488 L 410 760 L 0 760 Z" fill="#57786B"/>
            </svg>

            <header class="fox-rpe-header">
                <div class="fox-rpe-topline">
                    <div class="fox-rpe-kicker">
                        <p>${escapeHtml(kicker)}</p>
                        <p data-hud-status></p>
                    </div>
                    <span class="fox-rpe-gps">
                        ${escapeHtml(gpsPill)}
                    </span>
                </div>

                <section class="fox-rpe-activity-card">
                    <div class="fox-rpe-activity-summary">
                        <div class="fox-rpe-title-wrap">
                            <div class="fox-rpe-title-row">
                                <span class="fox-rpe-icon">${escapeHtml(icon)}</span>
                                <h2 class="fox-rpe-title">${escapeHtml(title)}</h2>
                            </div>
                            <p class="fox-rpe-subtitle">${escapeHtml(subtitle)}</p>
                        </div>
                        <span class="fox-rpe-kcal" ${kcal ? '' : 'hidden'}>
                            ${escapeHtml(kcal)}
                        </span>
                    </div>

                    <div class="fox-rpe-stats">
                        ${(Array.isArray(stats) ? stats.slice(0, 3) : []).map((st) => `
                            <div class="fox-rpe-stat">
                                <p class="fox-rpe-stat-label">${escapeHtml(st.label)}</p>
                                <p class="fox-rpe-stat-value">${escapeHtml(st.value)}</p>
                            </div>
                        `).join('')}
                    </div>

                    <div class="fox-rpe-zones">
                        <span data-zone-badge class="fox-rpe-zone"></span>
                        <span data-hr-badge class="fox-rpe-hr"></span>
                    </div>
                    ${resultControl}
                </section>
            </header>

            <main class="fox-rpe-main">
                <div data-fox-stage class="fox-rpe-fox"></div>

                <div data-v-slider
                     class="fox-rpe-slider"
                     role="group"
                     aria-label="Selector de esfuerzo percibido">

                    <div data-v-track class="fox-rpe-track"
                         role="slider"
                         tabindex="0"
                         aria-label="Nivel de esfuerzo percibido RPE de 1 a 10"
                         aria-valuemin="1"
                         aria-valuemax="10"
                         aria-valuenow="${currentRpe}">
                        <div class="fox-rpe-track-highlight"></div>

                        <div data-v-thumb
                             class="fox-rpe-thumb"
                             style="bottom: 44.44%;">
                            <span data-v-dot class="fox-rpe-dot"></span>
                            <div data-v-callout
                                 class="fox-rpe-callout">
                                <span data-v-callout-num>${currentRpe}</span>
                                <small>/10</small>
                            </div>
                        </div>
                    </div>

                    <div data-v-numbers class="fox-rpe-numbers">
                        ${numbersHtml}
                    </div>
                </div>
            </main>

            <footer class="fox-rpe-footer">
                <button type="button" data-btn-save
                        class="fox-rpe-save"
                        ${saveAction ? `data-action="${escapeHtml(saveAction)}"` : ''}
                        ${initiallyConfirmed ? '' : 'disabled'}>
                    Guardar RPE <span data-save-val>${currentRpe}</span>/10
                </button>

                ${showSkipRpe ? '<button type="button" data-action="skip-rpe" class="fox-rpe-skip">Sin RPE</button>' : ''}

                <button type="button" data-btn-cancel
                        ${cancelAction ? `data-action="${escapeHtml(cancelAction)}"` : ''}
                        aria-label="Cerrar"
                        class="fox-rpe-cancel">
                    ✕
                </button>
            </footer>
        </div>
    `;

    const slider = containerEl.querySelector('[data-v-slider]');
    const track = containerEl.querySelector('[data-v-track]');
    const thumb = containerEl.querySelector('[data-v-thumb]');
    const thumbDot = containerEl.querySelector('[data-v-dot]');
    const callout = containerEl.querySelector('[data-v-callout]');
    const calloutNum = containerEl.querySelector('[data-v-callout-num]');
    const statusEl = containerEl.querySelector('[data-hud-status]');
    const zoneEl = containerEl.querySelector('[data-zone-badge]');
    const hrEl = containerEl.querySelector('[data-hr-badge]');
    const saveValEl = containerEl.querySelector('[data-save-val]');
    const stageEl = containerEl.querySelector('[data-fox-stage]');
    const numChips = Array.from(containerEl.querySelectorAll('[data-rpe-num]'));
    const saveButton = containerEl.querySelector('[data-btn-save]');
    const rangeInput = document.createElement('input');
    rangeInput.type = 'hidden';
    rangeInput.dataset.rpeRange = '';
    rangeInput.dataset.rpeConfirmed = String(initiallyConfirmed);
    rangeInput.value = String(currentRpe);
    containerEl.querySelector('.fox-rpe-screen').append(rangeInput);

    let dragging = false;
    let calloutTimer = null;

    const showCallout = (visible) => {
        if (!callout) return;
        callout.classList.toggle('is-visible', visible);
    };

    const renderRpe = (val, pulseCallout = false, continuousRatio = null) => {
        currentRpe = Math.min(10, Math.max(1, Number(val)));
        const prof = resolveRpeItem(currentRpe, activity);
        const ratio = typeof continuousRatio === 'number' ? continuousRatio : (currentRpe - 1) / 9;
        const userChanged = pulseCallout || typeof continuousRatio === 'number';

        thumb.style.bottom = `${ratio * 100}%`;
        thumb.style.borderColor = prof.color;
        thumb.style.boxShadow = `0 6px 16px -2px ${prof.color}66, 0 2px 6px rgba(19,42,36,0.22)`;
        thumbDot.style.backgroundColor = prof.color;

        calloutNum.textContent = String(currentRpe);
        callout.style.backgroundColor = prof.color;
        if (pulseCallout) {
            showCallout(true);
            clearTimeout(calloutTimer);
            calloutTimer = setTimeout(() => showCallout(false), 700);
        }

        track.setAttribute('aria-valuenow', String(currentRpe));
        track.setAttribute('aria-valuetext', `RPE ${currentRpe} de 10, ${prof.mood}. ${prof.zone}`);
        statusEl.textContent = `RPE ${currentRpe}/10 · ${prof.mood}`;
        statusEl.style.color = prof.color;
        zoneEl.textContent = prof.zone;
        zoneEl.style.color = prof.color;
        hrEl.textContent = prof.hr;
        saveValEl.textContent = String(currentRpe);
        rangeInput.value = String(currentRpe);
        if (userChanged) {
            rangeInput.dataset.rpeConfirmed = 'true';
            if (typeof onChange === 'function') onChange({ rpe: currentRpe, profile: prof, activity });
        }
        saveButton.disabled = rangeInput.dataset.rpeConfirmed !== 'true';

        numChips.forEach(chip => {
            const i = Number(chip.getAttribute('data-rpe-num'));
            chip.setAttribute('aria-pressed', String(i === currentRpe));
            if (i === currentRpe) {
                chip.style.backgroundColor = prof.color;
                chip.style.color = '#FFFFFF';
                chip.style.transform = 'scale(1.16)';
                chip.style.boxShadow = `0 2px 8px ${prof.color}55`;
            } else {
                chip.style.backgroundColor = 'transparent';
                chip.style.color = i < currentRpe ? '#132A24' : '#4A5D57';
                chip.style.transform = 'scale(1)';
                chip.style.boxShadow = 'none';
            }
        });

        const foxRenderKey = `${activity}:${prof.activity}`;
        if (foxRenderKey !== lastRenderedFoxKey) {
            lastRenderedFoxKey = foxRenderKey;
            stageEl.innerHTML = buildFoxD1Complete({ activity, rpe: currentRpe });
        }
    };

    const computeLevel = (clientY, smoothContinuous = false) => {
        const rect = track.getBoundingClientRect();
        const ratio = 1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        const level = Math.round(ratio * 9) + 1;
        renderRpe(level, false, smoothContinuous ? ratio : null);
    };

    slider.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.closest && e.target.closest('[data-v-numbers]')) return;
        dragging = true;
        slider.classList.add('v-slider-dragging');
        thumb.style.transform = 'translate(-50%, 50%) scale(1.18)';
        showCallout(true);
        slider.setPointerCapture(e.pointerId);
        computeLevel(e.clientY, true);
    });

    slider.addEventListener('pointermove', (e) => {
        if (dragging) computeLevel(e.clientY, true);
    });

    const stopDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        slider.classList.remove('v-slider-dragging');
        thumb.style.transform = 'translate(-50%, 50%) scale(1)';
        thumb.style.bottom = `${((currentRpe - 1) / 9) * 100}%`;
        setTimeout(() => { if (!dragging) showCallout(false); }, 450);
        if (e.pointerId && slider.hasPointerCapture(e.pointerId)) {
            slider.releasePointerCapture(e.pointerId);
        }
    };

    slider.addEventListener('pointerup', stopDrag);
    slider.addEventListener('pointercancel', stopDrag);
    track.addEventListener('keydown', (event) => {
        const adjustments = {
            ArrowUp: 1,
            ArrowRight: 1,
            ArrowDown: -1,
            ArrowLeft: -1,
            PageUp: 1,
            PageDown: -1
        };
        if (event.key === 'Home') {
            event.preventDefault();
            renderRpe(1, true);
        } else if (event.key === 'End') {
            event.preventDefault();
            renderRpe(10, true);
        } else if (adjustments[event.key]) {
            event.preventDefault();
            renderRpe(currentRpe + adjustments[event.key], true);
        }
    });

    numChips.forEach(chip => {
        chip.addEventListener('click', () => {
            renderRpe(Number(chip.getAttribute('data-rpe-num')), true);
        });
    });

    containerEl.querySelector('[data-btn-save]').addEventListener('click', () => {
        if (typeof onSave === 'function') {
            onSave({ rpe: currentRpe, profile: resolveRpeItem(currentRpe, activity), activity });
        }
    });

    containerEl.querySelector('[data-btn-cancel]').addEventListener('click', () => {
        if (typeof onCancel === 'function') onCancel();
    });

    renderRpe(currentRpe);

    return {
        getRpe: () => currentRpe,
        setRpe: (val) => renderRpe(val, true)
    };
}