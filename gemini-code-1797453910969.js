/**
 * ============================================================================
 * FOXLAB D1 — MOTOR UNIFICADO DE ESCENARIOS, PERSONAJE Y CIERRE RPE
 * ============================================================================
 */

import { buildCyclingWipedFoxD1 as buildCyclingWipedFoxD1FromEngine } from './foxlab-d1-engine.js';

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

export const FOX_PALETTE = {
    fur: '#C2644F',
    furDark: '#9A4A38',
    cream: '#F6F5F0',
    sage: '#2E594D',
    sageLight: '#7A9A90',
    dark: '#132A24',
    accent: '#C6A463',
    accent2: '#D99B4E'
};

export const FOX_RPE_STYLES = `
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
@keyframes foxTailWind { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(8deg); } }
@keyframes earTwitch { 0%, 90%, 100% { transform: rotate(0deg); } 95% { transform: rotate(-3.5deg); } }
@keyframes floatUp { 0% { transform: translateY(0px); opacity: 0.9; } 100% { transform: translateY(-14px); opacity: 0; } }
@keyframes trophyShine { 0%, 100% { opacity: 0.3; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.15); } }
@keyframes rainFall { 0% { transform: translate(0px, -10px); opacity: 0; } 20% { opacity: 0.85; } 100% { transform: translate(-18px, 65px); opacity: 0; } }
@keyframes windGust { 0% { transform: translateX(35px); opacity: 0; } 30% { opacity: 0.75; } 100% { transform: translateX(-65px); opacity: 0; } }
@keyframes heatShimmer { 0%, 100% { transform: translateY(0px) scaleX(1); opacity: 0.45; } 50% { transform: translateY(-5px) scaleX(1.06); opacity: 0.85; } }
@keyframes starTwinkle { 0%, 100% { opacity: 0.35; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1.08); } }
@keyframes parallaxScroll { 0% { transform: translateX(0px); } 100% { transform: translateX(-410px); } }

.foxlab-rpe-root * { box-sizing: border-box; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
.foxlab-rpe-root .anim-body { transform-origin: 100px 150px; animation: foxBreathe 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.foxlab-rpe-root .anim-head { transform-origin: 100px 110px; animation: foxHeadBob 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.4s infinite; }
.foxlab-rpe-root .anim-tail { transform-origin: 120px 146px; animation: foxTailWag 3s cubic-bezier(0.45, 0.05, 0.55, 0.95) -0.6s infinite; }
.foxlab-rpe-root .wind-active .anim-tail { animation: foxTailWind 0.7s ease-in-out infinite; }
.foxlab-rpe-root .anim-ear-l { transform-origin: 78px 76px; animation: earTwitch 5.2s ease-in-out infinite; }
.foxlab-rpe-root .anim-shadow { transform-origin: 100px 180px; animation: shadowPulse 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.foxlab-rpe-root .state-warmup .anim-body { transform-origin: 100px 154px; animation: foxStretchTilt 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.foxlab-rpe-root .state-warmup .anim-stretch-arm { transform-origin: 116px 116px; animation: foxStretchArm 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.foxlab-rpe-root .state-effort_hard .anim-body { transform-origin: 100px 155px; animation: foxPantHeavy 0.95s ease-in-out infinite; }
.foxlab-rpe-root .state-effort_wiped .anim-wiped-chest { transform-origin: 100px 168px; animation: foxPantHeavy 1.8s ease-in-out infinite; }
.foxlab-rpe-root .state-effort_wiped .anim-wiped-head { transform-origin: 54px 166px; animation: foxWipedHeadRest 1.8s ease-in-out -0.25s infinite; }
.foxlab-rpe-root .state-workout_rest .anim-rest-arm { transform-origin: 117px 118px; animation: restSip 2.6s ease-in-out infinite; }
.foxlab-rpe-root .state-streak .anim-body { animation: foxBreathe 1.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
.foxlab-rpe-root .state-streak .anim-wave-arm { transform-origin: 116px 118px; animation: foxWaveArm 1.45s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }

.fx-float-1 { animation: floatUp 2.2s ease-out infinite; }
.fx-float-2 { animation: floatUp 2.2s ease-out 0.9s infinite; }
.fx-trophy-star { transform-box: fill-box; transform-origin: center; animation: trophyShine 1.9s ease-in-out infinite; }
.fx-rain-1 { animation: rainFall 0.9s linear infinite; }
.fx-rain-2 { animation: rainFall 0.9s linear 0.3s infinite; }
.fx-rain-3 { animation: rainFall 0.9s linear 0.6s infinite; }
.fx-wind-1 { animation: windGust 1.5s ease-in-out infinite; }
.fx-wind-2 { animation: windGust 1.5s ease-in-out 0.7s infinite; }
.fx-heat { animation: heatShimmer 2s ease-in-out infinite; }
.fx-star { transform-box: fill-box; transform-origin: center; animation: starTwinkle 2.4s ease-in-out infinite; }
.parallax-fast { animation: parallaxScroll 4.8s linear infinite; }
.parallax-slow { animation: parallaxScroll 11.5s linear infinite; }

.foxlab-rpe-screen {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 100dvh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    user-select: none;
    -webkit-user-select: none;
    color: #132A24;
}
.foxlab-rpe-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
}
.foxlab-rpe-hud {
    position: relative;
    z-index: 10;
    padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) 16px calc(16px + env(safe-area-inset-left, 0px));
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.foxlab-rpe-hud-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
}
.foxlab-rpe-pill {
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    padding: 10px 14px;
    box-shadow: 0 2px 8px rgba(19, 42, 36, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.65);
}
.foxlab-rpe-gps-chip {
    padding: 5px 10px;
    border-radius: 9999px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    background: rgba(255, 255, 255, 0.88);
    color: #2E594D;
    backdrop-filter: blur(10px);
    box-shadow: 0 1px 4px rgba(19, 42, 36, 0.06);
}
.foxlab-rpe-card {
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    padding: 10px 14px;
    box-shadow: 0 2px 10px rgba(19, 42, 36, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.65);
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.foxlab-rpe-night .foxlab-rpe-pill,
.foxlab-rpe-night .foxlab-rpe-card {
    background: rgba(15, 29, 25, 0.82);
    border-color: rgba(255, 255, 255, 0.14);
    color: #F6F5F0;
}
.foxlab-rpe-night .foxlab-rpe-gps-chip {
    background: rgba(15, 29, 25, 0.82);
    color: #C6A463;
    border: 1px solid rgba(255, 255, 255, 0.12);
}
.foxlab-rpe-night .foxlab-rpe-txt-main { color: #F6F5F0 !important; }
.foxlab-rpe-night .foxlab-rpe-txt-muted { color: #9BB3A8 !important; }
.foxlab-rpe-night .foxlab-rpe-divider { border-color: rgba(255, 255, 255, 0.12) !important; }
.foxlab-rpe-night .foxlab-rpe-kcal { background: rgba(255, 255, 255, 0.12) !important; color: #F6F5F0 !important; }
.foxlab-rpe-night .foxlab-rpe-slider-box {
    background: rgba(15, 29, 25, 0.9);
    border-color: rgba(255, 255, 255, 0.14);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4);
}
.foxlab-rpe-night .foxlab-rpe-num-btn { color: #D9E3DD !important; }
.foxlab-rpe-night .foxlab-rpe-num-btn[aria-pressed="true"] { color: #FFFFFF !important; }
.foxlab-rpe-night .foxlab-rpe-save-btn {
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: #2E594D;
    color: #F6F5F0;
}
.foxlab-rpe-night .foxlab-rpe-save-btn:disabled {
    background: rgba(15, 29, 25, 0.88);
    color: #9BB3A8;
    opacity: 1;
}
.foxlab-rpe-night .foxlab-rpe-skip-btn {
    border-color: rgba(255, 255, 255, 0.14);
    background: rgba(15, 29, 25, 0.88);
    color: #F6F5F0;
}
.foxlab-rpe-night .foxlab-rpe-close-btn {
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(15, 29, 25, 0.88);
    color: #F1A08E;
}

.foxlab-rpe-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    padding-top: 6px;
    border-top: 1px solid rgba(229, 226, 217, 0.85);
    text-align: center;
}
.foxlab-rpe-result, .foxlab-rpe-result-note {
    display: block;
    margin: 8px 0 0;
    color: #53665F;
    font-size: 11px;
    font-weight: 700;
}
.foxlab-rpe-result input {
    width: 100%;
    min-height: 36px;
    margin-top: 4px;
    padding: 6px 9px;
    border: 1px solid #CBD5D1;
    border-radius: 9px;
    background: #FFFFFF;
    color: #132A24;
    font-size: 14px;
}
.foxlab-rpe-night .foxlab-rpe-result, .foxlab-rpe-night .foxlab-rpe-result-note { color: #C6D4CF; }
.foxlab-rpe-night .foxlab-rpe-result input { border-color: #50635C; background: #20342E; color: #F6F5F0; }
.foxlab-rpe-stage {
    position: relative;
    z-index: 10;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16px;
}
.foxlab-rpe-fox-wrap {
    width: 240px;
    height: 240px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: -48px;
    margin-top: 48px;
}
.foxlab-rpe-slider-box {
    position: absolute;
    right: calc(12px + env(safe-area-inset-right, 0px));
    top: calc(12px + env(safe-area-inset-top, 0px));
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    width: 76px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: ns-resize;
    border-radius: 28px;
    background: rgba(255, 255, 255, 0.84);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.85);
    box-shadow: 0 12px 28px rgba(19, 42, 36, 0.18);
    padding: 14px 8px;
    touch-action: none;
}
.foxlab-rpe-track {
    position: relative;
    width: 14px;
    height: 100%;
    border-radius: 9999px;
    background: linear-gradient(0deg, #6E9E82 0%, #D9A74A 52%, #C25943 100%);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(19, 42, 36, 0.15);
}
.foxlab-rpe-thumb {
    position: absolute;
    left: 50%;
    transform: translate(-50%, 50%);
    width: 32px;
    height: 32px;
    border-radius: 9999px;
    background: #F6F5F0;
    border: 3.5px solid #132A24;
    box-shadow: 0 4px 12px rgba(19, 42, 36, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: bottom 0.22s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    will-change: bottom, transform;
}
.foxlab-rpe-slider-dragging .foxlab-rpe-thumb {
    transition: transform 0.12s ease;
}
.foxlab-rpe-callout {
    pointer-events: none;
    position: absolute;
    right: 40px;
    padding: 4px 10px;
    border-radius: 12px;
    background: #132A24;
    color: #F6F5F0;
    font-size: 12px;
    font-weight: 900;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    gap: 3px;
    white-space: nowrap;
    opacity: 0;
    transform: scale(0.75);
    transition: opacity 0.15s ease, transform 0.15s ease;
}
.foxlab-rpe-callout.is-visible {
    opacity: 1;
    transform: scale(1);
}
.foxlab-rpe-nums {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    margin-left: 10px;
}
.foxlab-rpe-num-btn {
    width: 24px;
    height: 20px;
    border: none;
    border-radius: 8px;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
    color: #132A24;
    cursor: pointer;
    padding: 0;
    transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.15s ease, color 0.15s ease;
}
.foxlab-rpe-footer {
    position: relative;
    z-index: 10;
    padding: 8px calc(16px + env(safe-area-inset-right, 0px)) calc(16px + env(safe-area-inset-bottom, 0px)) calc(16px + env(safe-area-inset-left, 0px));
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}
.foxlab-rpe-save-btn {
    padding: 14px 20px;
    border-radius: 16px;
    border: none;
    background: #E8EFEA;
    color: #132A24;
    font-weight: 800;
    font-size: 13px;
    box-shadow: 0 8px 20px rgba(19, 42, 36, 0.22);
    cursor: pointer;
    transition: transform 0.15s ease, background-color 0.15s ease;
}
.foxlab-rpe-save-btn:active { transform: scale(0.96); }
.foxlab-rpe-save-btn:disabled { cursor: not-allowed; opacity: 0.58; filter: saturate(0.65); box-shadow: none; }
.foxlab-rpe-skip-btn {
    min-height: 48px;
    padding: 10px 14px;
    border: 1px solid rgba(19,42,36,0.2);
    border-radius: 14px;
    background: rgba(255,255,255,0.86);
    color: #132A24;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
}
.foxlab-rpe-skip-btn:focus-visible, .foxlab-rpe-close-btn:focus-visible, .foxlab-rpe-save-btn:focus-visible {
    outline: 3px solid #FBBF24;
    outline-offset: 3px;
}
.foxlab-rpe-close-btn {
    width: 48px;
    height: 48px;
    border-radius: 16px;
    border: none;
    background: #E8EFEA;
    color: #A84432;
    font-weight: 800;
    font-size: 18px;
    box-shadow: 0 8px 20px rgba(19, 42, 36, 0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.15s ease, background-color 0.15s ease;
}
.foxlab-rpe-close-btn:active { transform: scale(0.96); }
`;

export function injectFoxRpeStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('foxlab-rpe-encapsulated-css')) return;
    const st = document.createElement('style');
    st.id = 'foxlab-rpe-encapsulated-css';
    st.textContent = FOX_RPE_STYLES;
    document.head.appendChild(st);
}

// ============================================================================
// ÚNICA FUENTE DE VERDAD (SSOT) PARA FONDOS, HORAS, CLIMAS Y ENTORNOS
// ============================================================================
export const FOX_ENV_ENGINE = {
    times: {
        dawn: { label: 'Madrugada', skyTop: '#16273B', skyBot: '#2C4966', hillBack: '#3F656D', hillFront: '#305058', celestial: 'crescent_low', stars: true, isNight: true },
        sunrise: { label: 'Amanecer', skyTop: '#F3C69F', skyBot: '#F7E3C6', hillBack: '#8CA89C', hillFront: '#587A6E', celestial: 'sun_low', stars: false, isNight: false },
        noon: { label: 'Mediodía', skyTop: '#BCE0EE', skyBot: '#E8F3F5', hillBack: '#8EB0A2', hillFront: '#537C6D', celestial: 'sun_high', stars: false, isNight: false },
        afternoon: { label: 'Tarde', skyTop: '#E2EAE3', skyBot: '#E7EDE6', hillBack: '#9BB3A8', hillFront: '#57786B', celestial: 'sun_mid', stars: false, isNight: false },
        sunset: { label: 'Anochecer', skyTop: '#4A4366', skyBot: '#D98E6C', hillBack: '#5D6673', hillFront: '#3D4B54', celestial: 'sun_setting', stars: true, isNight: true },
        midnight: { label: 'Medianoche', skyTop: '#132538', skyBot: '#1E3852', hillBack: '#3F656D', hillFront: '#305058', celestial: 'full_moon', stars: true, isNight: true }
    },
    weathers: {
        temperate: { label: 'Templado' },
        sunny: { label: 'Soleado' },
        hot: { label: 'Caluroso' },
        cloudy: { label: 'Nublado' },
        windy: { label: 'Ventoso' },
        cold: { label: 'Frío' },
        rainy: { label: 'Lluvia' },
        storm: { label: 'Tormenta' }
    },
    locations: {
        park: {
            label: 'Parque',
            renderHorizon: (t) => `
                <g fill="${t.hillBack}">
                    <circle cx="66" cy="442" r="21"/>
                    <circle cx="298" cy="446" r="23"/>
                    <circle cx="348" cy="449" r="19"/>
                </g>`
        },
        urban: {
            label: 'Ciudad',
            renderHorizon: (t) => `
                <g fill="${t.hillBack}" opacity="0.78">
                    <rect x="34" y="395" width="26" height="68" rx="3"/>
                    <rect x="66" y="412" width="20" height="52" rx="2"/>
                    <rect x="285" y="388" width="28" height="75" rx="3"/>
                    <rect x="320" y="405" width="24" height="60" rx="2"/>
                    <rect x="350" y="418" width="22" height="48" rx="2"/>
                </g>`
        },
        coastal: {
            label: 'Costa',
            renderHorizon: () => `
                <path d="M 0 456 Q 205 450 410 456 L 410 495 L 0 495 Z" fill="#5D9AA6" opacity="0.75"/>
                <path d="M 35 466 Q 90 462 145 466" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
                <path d="M 250 470 Q 315 466 375 470" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.45"/>`
        },
        suburb: {
            label: 'Barrio',
            renderHorizon: (t) => `
                <g fill="${t.hillBack}" opacity="0.88">
                    <path d="M 46 462 L 46 436 L 66 420 L 86 436 L 86 462 Z"/>
                    <path d="M 286 464 L 286 440 L 304 426 L 322 440 L 322 464 Z"/>
                    <circle cx="352" cy="448" r="17"/>
                </g>`
        },
        rural: {
            label: 'Campo',
            renderHorizon: (t) => `
                <g fill="${t.hillBack}" opacity="0.85">
                    <circle cx="72" cy="448" r="14"/>
                    <circle cx="332" cy="450" r="13"/>
                </g>`
        }
    },

    renderBackdrop({ time = 'afternoon', weather = 'temperate', location = 'park', viewBox = '0 0 410 760', className = 'foxlab-rpe-bg', parallaxSpeed = '', groundOnly = false, preserveAspectRatio = 'xMidYMid slice' } = {}) {
        injectFoxRpeStyles();
        const t = this.times[time] || this.times.afternoon;
        const loc = this.locations[location] || this.locations.park;
        const p = FOX_PALETTE;
        const gradId = `foxlab-sky-${time}-${Math.random().toString(36).slice(2, 6)}`;

        let celestialMarkup = '';
        if (t.celestial === 'full_moon') {
            celestialMarkup = `<circle cx="298" cy="215" r="30" fill="#F8F1DC" opacity="0.18"/><circle cx="298" cy="215" r="18" fill="#F8F1DC"/>`;
        } else if (t.celestial === 'crescent_low') {
            celestialMarkup = `<circle cx="298" cy="245" r="18" fill="#E6D7B3"/><circle cx="306" cy="239" r="15" fill="${t.skyBot}"/>`;
        } else if (t.celestial === 'sun_high') {
            celestialMarkup = `<circle cx="298" cy="205" r="32" fill="#FDE047" opacity="0.28"/><circle cx="298" cy="205" r="19" fill="#FBBF24"/>`;
        } else {
            const sunY = t.celestial === 'sun_mid' ? 240 : (t.celestial === 'sun_low' ? 290 : 320);
            celestialMarkup = `<circle cx="298" cy="${sunY}" r="27" fill="${p.cream}" opacity="0.65"/><circle cx="298" cy="${sunY}" r="17" fill="${p.accent2}"/>`;
        }

        const starsMarkup = t.stars
            ? `<g fill="#F8F1DC">
                <circle cx="54" cy="195" r="1.8" class="fx-star"/>
                <circle cx="135" cy="175" r="1.5" class="fx-star"/>
                <circle cx="215" cy="205" r="2" class="fx-star"/>
                <circle cx="355" cy="190" r="1.6" class="fx-star"/>
                <circle cx="180" cy="260" r="1.4" class="fx-star"/>
               </g>`
            : '';

        const isOvercast = ['cloudy', 'rainy', 'storm'].includes(weather);
        const cloudOpacity = t.isNight ? '0.16' : (isOvercast ? '0.94' : '0.82');
        const cloudFill = isOvercast && !t.isNight ? '#DCE4E2' : '#FFFFFF';
        const cloudsBase = `
            <g opacity="${cloudOpacity}" fill="${cloudFill}">
                <path d="M 58 250 Q 68 236 83 241 Q 94 234 103 245 Q 112 248 107 254 L 56 254 Q 51 252 58 250 Z"/>
                <path d="M 230 274 Q 238 263 250 267 Q 259 261 266 270 Q 273 272 269 277 L 228 277 Q 224 275 230 274 Z"/>
                <path d="M 332 252 Q 342 238 358 243 Q 370 236 380 247 Q 390 250 385 256 L 330 256 Q 325 254 332 252 Z"/>
            </g>`;
        const cloudsMarkup = parallaxSpeed
            ? `<g class="${parallaxSpeed}">${cloudsBase}<g transform="translate(410, 0)">${cloudsBase}</g></g>`
            : cloudsBase;

        const horizonBase = loc.renderHorizon(t);
        const horizonMarkup = parallaxSpeed
            ? `<g class="${parallaxSpeed}">${horizonBase}<g transform="translate(410, 0)">${horizonBase}</g></g>`
            : horizonBase;
        const isIndoor = location === 'indoor';
        const outdoorGroundMarkup = `
            <path d="M 0 462 Q 115 446 235 458 Q 330 468 410 454 L 410 505 L 0 505 Z" fill="${t.hillBack}"/>
            ${horizonMarkup}
            <path d="M 0 486 Q 195 470 410 488 L 410 760 L 0 760 Z" fill="${t.hillFront}"/>`;
        const groundMarkup = isIndoor
            ? `<rect y="492" width="410" height="14" fill="${t.isNight ? '#192825' : '#D9D1C1'}"/><rect y="506" width="410" height="254" fill="${t.isNight ? '#332922' : '#C9B393'}"/>`
            : outdoorGroundMarkup;
        if (groundOnly) {
            return `<svg class="${escapeHtml(className)}" viewBox="${escapeHtml(viewBox)}" preserveAspectRatio="${escapeHtml(preserveAspectRatio)}">${groundMarkup}</svg>`;
        }

        let weatherFx = '';
        if (weather === 'rainy' || weather === 'storm') {
            const bolt = weather === 'storm'
                ? `<polygon points="222,225 208,262 222,262 212,296 240,254 225,254" fill="#FDE047" opacity="0.9"/>`
                : '';
            weatherFx = `
                ${bolt}
                <g stroke="#93C5FD" stroke-width="2.2" stroke-linecap="round" opacity="0.8">
                    <line x1="75" y1="265" x2="64" y2="292" class="fx-rain-1"/>
                    <line x1="150" y1="250" x2="139" y2="277" class="fx-rain-2"/>
                    <line x1="250" y1="275" x2="239" y2="302" class="fx-rain-3"/>
                    <line x1="335" y1="260" x2="324" y2="287" class="fx-rain-1"/>
                    <line x1="110" y1="335" x2="99" y2="362" class="fx-rain-2"/>
                    <line x1="285" y1="340" x2="274" y2="367" class="fx-rain-3"/>
                </g>`;
        } else if (weather === 'windy') {
            weatherFx = `
                <g fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.72">
                    <path d="M 65 310 Q 105 302 145 310" class="fx-wind-1"/>
                    <path d="M 225 345 Q 270 337 315 345" class="fx-wind-2"/>
                </g>`;
        } else if (weather === 'hot') {
            weatherFx = `
                <g fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" opacity="0.6" class="fx-heat">
                    <path d="M 60 415 Q 70 407 80 415 T 100 415"/>
                    <path d="M 265 412 Q 275 404 285 412 T 305 412"/>
                </g>`;
        }

        const sceneMarkup = `
            <rect width="410" height="760" fill="url(#${gradId})"/>
            ${starsMarkup}
            ${celestialMarkup}
            ${cloudsMarkup}
            ${outdoorGroundMarkup}
            ${weatherFx}`;
        const backdropMarkup = isIndoor
            ? `
                <rect width="410" height="760" fill="${t.isNight ? '#243834' : '#EDE8DC'}"/>
                <defs><clipPath id="${gradId}-window"><rect x="34" y="126" width="342" height="354" rx="12"/></clipPath></defs>
                <g clip-path="url(#${gradId}-window)">${sceneMarkup}</g>
                <rect x="34" y="126" width="342" height="354" rx="12" fill="none" stroke="${t.isNight ? '#8C6239' : '#6E4B2A'}" stroke-width="12"/>
                <line x1="205" y1="126" x2="205" y2="480" stroke="#8C6239" stroke-width="8"/>
                <line x1="34" y1="303" x2="376" y2="303" stroke="#8C6239" stroke-width="8"/>
                <rect y="492" width="410" height="14" fill="${t.isNight ? '#192825' : '#D9D1C1'}"/>
                <rect y="506" width="410" height="254" fill="${t.isNight ? '#332922' : '#C9B393'}"/>`
            : sceneMarkup;

        return `
            <svg class="${escapeHtml(className)}" viewBox="${escapeHtml(viewBox)}" preserveAspectRatio="${escapeHtml(preserveAspectRatio)}">
                <defs>
                    <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="${t.skyTop}"/>
                        <stop offset="100%" stop-color="${t.skyBot}"/>
                    </linearGradient>
                </defs>
                ${backdropMarkup}
            </svg>
        `;
    }
};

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

export function resolveRpeItem(rpeValue, activityType = 'strength') {
    const isBike = activityType === 'cycling' || activityType === 'bike';
    const scale = isBike ? FOX_RPE_SCALES.bike : FOX_RPE_SCALES.gym;
    const num = Math.max(1, Math.min(10, Number(rpeValue) || 5));
    return scale.find(item => num >= item.minRpe && num <= item.maxRpe) || scale[2];
}

function buildWipedFoxD1(p = FOX_PALETTE) {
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

export { buildCyclingWipedFoxD1FromEngine as buildCyclingWipedFoxD1 };

function buildCyclingParkedFoxD1(p, actKey) {
    const isDone = actKey === 'cycling_done';
    const isReady = actKey === 'cycling_ready';
    const isHard = actKey === 'cycling_effort_hard';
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
                    <path d="M 65 110 L 97 110 L 100 146 L 62 146 Z" fill="${p.sage}"/>
                    <rect x="63" y="123" width="36" height="5.5" fill="${p.dark}"/>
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

function buildStandingEffortFoxD1(p, actKey) {
    const isRecovery = actKey === 'effort_recovery';
    const isFresh = actKey === 'effort_fresh';
    const isTempo = actKey === 'effort_tempo';
    const isHard = actKey === 'effort_hard';
    const animClass = isRecovery ? 'state-warmup' : isFresh ? 'state-streak' : isTempo ? 'state-workout_rest' : isHard ? 'state-effort_hard' : '';
    const bodyTilt = isHard ? 'transform="rotate(11 100 148)"' : '';

    let eyesSvg = `<circle cx="86" cy="87" r="4" fill="${p.dark}"/><circle cx="84.7" cy="85.7" r="1.3" fill="#FFFFFF"/><circle cx="114" cy="87" r="4" fill="${p.dark}"/><circle cx="112.7" cy="85.7" r="1.3" fill="#FFFFFF"/>`;
    let mouthSvg = `<path d="M 94 100 Q 100 105 106 100" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;
    let fxSvg = `<path d="M 138 72 Q 141 78 138 81 Q 135 78 138 72 Z" fill="#60A5FA" class="fx-float-1"/>`;

    if (isRecovery || isFresh) {
        eyesSvg = `<path d="M 81 88 Q 86 82 91 88" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/><path d="M 109 88 Q 114 82 119 88" fill="none" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`;
        mouthSvg = `<path d="M 93 99 Q 100 105 107 99" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>`;
        fxSvg = isFresh
            ? `<polygon points="56,64 58.5,69.5 64.5,69.5 59.5,73 61.5,78.5 56,75 50.5,78.5 52.5,73 47.5,69.5 53.5,69.5" fill="#FBBF24" class="fx-trophy-star"/><circle cx="144" cy="58" r="2.8" fill="#FDE047" class="fx-float-1"/>`
            : `<circle cx="142" cy="54" r="2.5" fill="${p.accent}" class="fx-float-1"/>`;
    } else if (isHard) {
        eyesSvg = `<path d="M 81 85 L 91 88 L 81 90" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M 119 85 L 109 88 L 119 90" fill="none" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
        mouthSvg = `<ellipse cx="100" cy="102" rx="4.4" ry="3.2" fill="${p.dark}"/><path d="M 98 103 Q 100 108 102 103 Z" fill="#F87171"/>`;
        fxSvg = `<path d="M 58 72 Q 61 79 58 82 Q 55 79 58 72 Z" fill="#60A5FA" class="fx-float-1"/><path d="M 142 74 Q 145 81 142 84 Q 139 81 142 74 Z" fill="#60A5FA" class="fx-float-2"/><path d="M 134 96 Q 142 93 148 97" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" class="fx-float-1"/>`;
    }

    let leftArm = `<path d="M 83 116 L 72 128 L 83 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="83" cy="137" r="4.5" fill="${p.cream}"/>`;
    let rightArm = `<path d="M 117 116 L 128 128 L 117 137" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="117" cy="137" r="4.5" fill="${p.cream}"/>`;

    if (isRecovery) {
        rightArm = `<g class="anim-stretch-arm"><path d="M 117 116 L 129 96 L 116 80" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="115" cy="79" r="4.6" fill="${p.cream}"/></g>`;
    } else if (isFresh) {
        rightArm = `<g class="anim-wave-arm"><path d="M 117 116 L 131 94" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round"/><circle cx="132" cy="92" r="4.8" fill="${p.cream}"/></g>`;
    } else if (isTempo) {
        rightArm = `<g class="anim-rest-arm"><path d="M 117 116 L 129 125 L 122 112" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="117" y="99" width="8" height="14" rx="2.5" fill="#38BDF8"/><rect x="119" y="96" width="4" height="3" rx="1" fill="${p.dark}"/><circle cx="122" cy="111" r="4.4" fill="${p.cream}"/></g>`;
    } else if (isHard) {
        leftArm = `<path d="M 83 116 L 76 136 L 87 153" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="88" cy="154" r="4.5" fill="${p.cream}"/>`;
        rightArm = `<path d="M 117 116 L 124 136 L 113 153" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="112" cy="154" r="4.5" fill="${p.cream}"/>`;
    }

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
                <path d="M 84 110 L 116 110 L 119 146 L 81 146 Z" fill="${p.sage}"/>
                <rect x="82" y="123" width="36" height="5.5" fill="${p.dark}"/>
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
                    <path d="M 65 71 Q 100 66 135 71 L 135 79 Q 100 74 65 79 Z" fill="${p.cream}"/>
                    <path d="M 65 74 Q 100 69 135 74 L 135 77 Q 100 72 65 77 Z" fill="${p.sage}"/>
                    ${eyesSvg}
                    <ellipse cx="100" cy="95" rx="4.5" ry="3.2" fill="${p.dark}"/>
                    ${mouthSvg}
                </g>
            </g>
            ${fxSvg}
        </g>
    `;
}

export function buildFoxRpeSvg({ activity = 'strength', rpe = 5, weather = 'temperate' } = {}) {
    injectFoxRpeStyles();
    const prof = resolveRpeItem(rpe, activity);
    const actKey = prof.activity;
    const windClass = weather === 'windy' ? 'wind-active' : '';
    let inner = '';
    if (actKey === 'effort_wiped') inner = buildWipedFoxD1(FOX_PALETTE);
    else if (actKey === 'cycling_effort_wiped') inner = buildCyclingWipedFoxD1FromEngine(FOX_PALETTE);
    else if (activity === 'cycling' || activity === 'bike') inner = buildCyclingParkedFoxD1(FOX_PALETTE, actKey);
    else inner = buildStandingEffortFoxD1(FOX_PALETTE, actKey);

    return `<svg style="width:240px;height:240px;overflow:visible;" viewBox="16 28 168 164"><g class="${windClass}">${inner}</g></svg>`;
}

export function mountRpeCierreScreen(container, sessionData = {}) {
    if (!container) return;
    injectFoxRpeStyles();

    const data = {
        activity: 'strength',
        time: 'afternoon',
        weather: 'temperate',
        location: 'park',
        initialRpe: 5,
        initiallyConfirmed: false,
        viewBox: '0 0 410 760',
        kicker: 'RPE · Circuito de Fuerza',
        gpsPill: 'Sin GPS · Sala',
        icon: '🏋️',
        title: 'Entrenamiento completado',
        subtitle: 'Hoy · Sesión finalizada',
        kcal: '',
        stats: [
            { label: 'DURACIÓN', value: '--:--' },
            { label: 'DISTANCIA / VOL', value: '--' },
            { label: 'BLOQUES', value: '--' }
        ],
        resultValue: '',
        resultUnit: 'reps',
        resultTimed: false,
        resultNote: '',
        summaryNote: '',
        saveButtonLabel: 'Guardar RPE',
        showResultInput: false,
        showSkipRpe: false,
        onSave: () => {},
        onSkip: () => {},
        onChange: () => {},
        onClose: () => {},
        ...sessionData
    };

    const timeCfg = FOX_ENV_ENGINE.times[data.time] || FOX_ENV_ENGINE.times.afternoon;
    const prefersDark = Boolean(window.matchMedia?.('(prefers-color-scheme: dark)')?.matches);
    const nightClass = timeCfg.isNight || prefersDark ? 'foxlab-rpe-night' : '';

    let currentRpe = Math.max(1, Math.min(10, Number(data.initialRpe) || 5));
    let rpeConfirmed = Boolean(data.initiallyConfirmed);
    let lastFoxKey = '';
    const resultMarkup = data.showResultInput
        ? `<label class="foxlab-rpe-result">Resultado logrado (${escapeHtml(data.resultUnit)})
            <input data-result-input type="number" min="0" step="${data.resultUnit === 'reps' ? '1' : 'any'}" inputmode="${data.resultUnit === 'reps' ? 'numeric' : 'decimal'}" value="${escapeHtml(data.resultValue)}" required>
          </label>`
        : data.resultTimed
            ? `<p class="foxlab-rpe-result-note">${escapeHtml(data.resultNote)}</p>`
            : data.summaryNote
                ? `<p class="foxlab-rpe-result-note">${escapeHtml(data.summaryNote)}</p>`
                : '';

    container.innerHTML = `
        <div class="foxlab-rpe-root foxlab-rpe-screen ${nightClass}">
            ${FOX_ENV_ENGINE.renderBackdrop({
                time: data.time,
                weather: data.weather,
                location: data.location,
                viewBox: data.viewBox,
                className: 'foxlab-rpe-bg',
                parallaxSpeed: ''
            })}

            <div class="foxlab-rpe-hud">
                <div class="foxlab-rpe-hud-top">
                    <div class="foxlab-rpe-pill">
                        <p class="foxlab-rpe-txt-main" style="margin:0;font-size:12px;font-weight:800;color:#132A24;line-height:1.2;">${escapeHtml(data.kicker)}</p>
                        <p data-rpe-status class="foxlab-rpe-txt-main" style="margin:2px 0 0;font-size:11px;font-weight:800;color:#132A24;"></p>
                    </div>
                    <span class="foxlab-rpe-gps-chip">${escapeHtml(data.gpsPill)}</span>
                </div>

                <div class="foxlab-rpe-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <div style="min-width:0;">
                            <div style="display:flex;align-items:center;gap:6px;">
                                <span style="font-size:14px;">${escapeHtml(data.icon)}</span>
                                <h2 class="foxlab-rpe-txt-main" style="margin:0;font-size:12px;font-weight:800;color:#132A24;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(data.title)}</h2>
                            </div>
                            <p class="foxlab-rpe-txt-muted" style="margin:2px 0 0;font-size:10px;font-weight:500;color:#5A6B65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(data.subtitle)}</p>
                        </div>
                        ${data.kcal ? `<span class="foxlab-rpe-kcal" style="padding:2px 8px;border-radius:8px;background:#E8EFEA;color:#132A24;font-size:10px;font-weight:800;flex-shrink:0;">${escapeHtml(data.kcal)}</span>` : ''}
                    </div>

                    <div class="foxlab-rpe-stats-grid foxlab-rpe-divider">
                        ${data.stats.slice(0, 3).map((s, idx) => `
                            <div class="foxlab-rpe-divider" style="${idx === 1 ? 'border-left:1px solid #E5E2D9;border-right:1px solid #E5E2D9;' : ''}">
                                <p class="foxlab-rpe-txt-muted" style="margin:0;font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#6D7D77;">${escapeHtml(s.label)}</p>
                                <p class="foxlab-rpe-txt-main" style="margin:2px 0 0;font-size:12px;font-weight:800;color:#132A24;font-variant-numeric:tabular-nums;">${escapeHtml(s.value)}</p>
                            </div>
                        `).join('')}
                    </div>

                    ${resultMarkup}
                    <div class="foxlab-rpe-divider" style="padding-top:6px;border-top:1px solid rgba(229,226,217,0.85);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;">
                        <span data-rpe-zone style="font-weight:800;color:#2E594D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></span>
                        <span data-rpe-hr class="foxlab-rpe-txt-muted" style="font-weight:700;color:#6D7D77;flex-shrink:0;font-variant-numeric:tabular-nums;"></span>
                    </div>
                </div>
            </div>

            <div class="foxlab-rpe-stage">
                <div data-rpe-fox-stage class="foxlab-rpe-fox-wrap"></div>

                <div data-rpe-slider class="foxlab-rpe-slider-box" role="slider" tabindex="0" aria-label="Esfuerzo percibido, RPE del 1 al 10" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${currentRpe}">
                    <div data-rpe-track class="foxlab-rpe-track">
                        <div style="position:absolute;top:4px;bottom:4px;left:2px;width:4px;border-radius:9999px;background:rgba(255,255,255,0.4);pointer-events:none;"></div>
                        <div data-rpe-thumb class="foxlab-rpe-thumb" style="bottom:44.44%;">
                            <span data-rpe-thumb-dot style="width:10px;height:10px;border-radius:9999px;background:#B58938;transition:background-color 0.2s;"></span>
                            <div data-rpe-callout class="foxlab-rpe-callout">
                                <span data-rpe-callout-num>${currentRpe}</span>
                                <span style="font-size:9px;font-weight:700;opacity:0.75;">/10</span>
                            </div>
                        </div>
                    </div>
                    <div data-rpe-nums class="foxlab-rpe-nums">
                        ${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(n => `
                            <button type="button" data-rpe-num="${n}" aria-label="RPE ${n} de 10" aria-pressed="false" class="foxlab-rpe-num-btn">${n}</button>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="foxlab-rpe-footer">
                ${data.showSkipRpe ? '<button type="button" data-rpe-skip class="foxlab-rpe-skip-btn">Sin RPE</button>' : ''}
                <button type="button" data-rpe-save class="foxlab-rpe-save-btn" ${rpeConfirmed ? '' : 'disabled'}>
                    ${escapeHtml(data.saveButtonLabel)} <span data-rpe-save-val>${currentRpe}</span>/10
                </button>
                <button type="button" data-rpe-close aria-label="Cerrar" class="foxlab-rpe-close-btn">✕</button>
            </div>
        </div>
    `;

    const q = (sel) => container.querySelector(sel);
    const slider = q('[data-rpe-slider]');
    const track = q('[data-rpe-track]');
    const thumb = q('[data-rpe-thumb]');
    const thumbDot = q('[data-rpe-thumb-dot]');
    const callout = q('[data-rpe-callout]');
    const calloutNum = q('[data-rpe-callout-num]');
    const foxStage = q('[data-rpe-fox-stage]');
    const statusEl = q('[data-rpe-status]');
    const zoneEl = q('[data-rpe-zone]');
    const hrEl = q('[data-rpe-hr]');
    const saveValEl = q('[data-rpe-save-val]');

    const render = (val, pulse = false, ratioOverride = null, userChanged = false) => {
        const parsedValue = Number(val);
        currentRpe = Math.max(1, Math.min(10, Number.isFinite(parsedValue) ? parsedValue : 5));
        if (pulse || userChanged) rpeConfirmed = true;
        const prof = resolveRpeItem(currentRpe, data.activity);
        const ratio = typeof ratioOverride === 'number' ? ratioOverride : (currentRpe - 1) / 9;

        thumb.style.bottom = `${ratio * 100}%`;
        thumb.style.borderColor = prof.color;
        thumb.style.boxShadow = `0 6px 16px -2px ${prof.color}66, 0 2px 6px rgba(19,42,36,0.22)`;
        thumbDot.style.backgroundColor = prof.color;
        calloutNum.textContent = String(currentRpe);
        callout.style.backgroundColor = prof.color;

        if (pulse) {
            callout.classList.add('is-visible');
            clearTimeout(callout._timer);
            callout._timer = setTimeout(() => callout.classList.remove('is-visible'), 700);
        }

        slider.setAttribute('aria-valuenow', String(currentRpe));
        slider.setAttribute('aria-valuetext', `RPE ${currentRpe} de 10, ${prof.mood}`);
        const moodColor = timeCfg.isNight && prof.color === '#2E594D' ? '#86EFAC' : prof.color;
        statusEl.innerHTML = `RPE ${currentRpe}/10 · <span style="color:${moodColor};font-weight:800;">${escapeHtml(prof.mood)}</span>`;
        zoneEl.textContent = prof.zone;
        zoneEl.style.color = moodColor;
        hrEl.textContent = prof.hr;
        saveValEl.textContent = String(currentRpe);
        const saveButton = q('[data-rpe-save]');
        saveButton.disabled = !rpeConfirmed;

        container.querySelectorAll('[data-rpe-num]').forEach(btn => {
            const n = Number(btn.getAttribute('data-rpe-num'));
            btn.setAttribute('aria-pressed', String(n === currentRpe));
            if (n === currentRpe) {
                btn.style.backgroundColor = prof.color;
                btn.style.color = '#FFFFFF';
                btn.style.transform = 'scale(1.16)';
                btn.style.boxShadow = `0 2px 8px ${prof.color}55`;
            } else {
                btn.style.backgroundColor = 'transparent';
                btn.style.color = n < currentRpe ? '#132A24' : '#4A5D57';
                btn.style.transform = 'scale(1)';
                btn.style.boxShadow = 'none';
            }
        });

        const key = `${data.activity}:${prof.activity}:${data.weather}`;
        if (key !== lastFoxKey) {
            lastFoxKey = key;
            foxStage.innerHTML = buildFoxRpeSvg({ activity: data.activity, rpe: currentRpe, weather: data.weather });
        }
        if (pulse || userChanged) data.onChange({ rpe: currentRpe, profile: prof, confirmed: rpeConfirmed });
    };

    container.querySelectorAll('[data-rpe-num]').forEach(btn => {
        btn.addEventListener('click', () => render(Number(btn.getAttribute('data-rpe-num')), true));
    });

    let dragging = false;
    const calcFromY = (clientY) => {
        const rect = track.getBoundingClientRect();
        if (!rect.height) return;
        const ratio = 1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        render(Math.round(ratio * 9) + 1, false, ratio, true);
    };

    slider.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-rpe-nums]')) return;
        dragging = true;
        slider.classList.add('foxlab-rpe-slider-dragging');
        thumb.style.transform = 'translate(-50%, 50%) scale(1.18)';
        callout.classList.add('is-visible');
        slider.setPointerCapture(e.pointerId);
        calcFromY(e.clientY);
    });
    slider.addEventListener('pointermove', (e) => { if (dragging) calcFromY(e.clientY); });
    const stopDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        slider.classList.remove('foxlab-rpe-slider-dragging');
        thumb.style.transform = 'translate(-50%, 50%) scale(1)';
        thumb.style.bottom = `${((currentRpe - 1) / 9) * 100}%`;
        setTimeout(() => { if (!dragging) callout.classList.remove('is-visible'); }, 450);
        if (e.pointerId && slider.hasPointerCapture(e.pointerId)) slider.releasePointerCapture(e.pointerId);
    };
    slider.addEventListener('pointerup', stopDrag);
    slider.addEventListener('pointercancel', stopDrag);
    slider.addEventListener('keydown', (event) => {
        const changes = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, Home: -10, End: 10 };
        const change = changes[event.key];
        if (!change) return;
        event.preventDefault();
        render(currentRpe + change, true);
    });

    const saveResult = (rpe) => {
        const resultInput = q('[data-result-input]');
        if (resultInput && !resultInput.reportValidity()) return;
        if (rpe == null) data.onSkip(resultInput?.value);
        else data.onSave(currentRpe, resolveRpeItem(currentRpe, data.activity), resultInput?.value);
    };

    q('[data-rpe-save]').addEventListener('click', () => {
        if (rpeConfirmed) saveResult(currentRpe);
    });
    q('[data-rpe-skip]')?.addEventListener('click', () => saveResult(null));
    q('[data-rpe-close]').addEventListener('click', () => data.onClose());

    render(currentRpe);
    const screen = q('.foxlab-rpe-screen');
    screen?.setAttribute('role', 'region');
    screen?.setAttribute('aria-label', 'Cierre del entrenamiento y esfuerzo percibido');
    return { setRpe: (v) => render(v, true) };
}