/*
 * Escenas animadas de las tarjetas "Tipo de actividad" (Trote, Caminata y Ciclismo).
 *
 * - El FONDO es fijo por actividad: Trote = parque, Caminata = ciudad, Ciclismo = camino rural.
 * - El CIELO, el astro, las luces y los efectos (lluvia, viento, nieve, tormenta) dependen de la hora
 *   y del clima actuales. Este módulo no consulta nada: recibe el entorno ya resuelto.
 *
 * Los estilos de las animaciones viven en styles.css con el prefijo "act-".
 */

const PALETTE = {
            fur: '#C2644F',
            furDark: '#9A4A38',
            cream: '#F6F5F0',
            sage: '#2E594D',
            sageLight: '#7A9A90',
            dark: '#132A24',
            skyCard: '#E6EEEA',
            bandMid: '#8FB0A3',
            bandBot: '#739588'
        };

function buildWeatherOverlay(weather) {
            if (weather === 'rainy' || weather === 'storm') {
                return `
                    ${weather === 'storm' ? `<rect width="200" height="132" fill="#E0F2FE" opacity="0" class="act-fx-flash"/>` : ''}
                    <g stroke="#BAE6FD" stroke-width="1.2" stroke-linecap="round" opacity="0.82">
                        <line x1="24" y1="0" x2="18" y2="22" class="act-fx-rain-1"/>
                        <line x1="62" y1="6" x2="56" y2="28" class="act-fx-rain-2"/>
                        <line x1="104" y1="0" x2="98" y2="22" class="act-fx-rain-3"/>
                        <line x1="148" y1="8" x2="142" y2="30" class="act-fx-rain-1"/>
                        <line x1="184" y1="2" x2="178" y2="24" class="act-fx-rain-2"/>
                    </g>
                `;
            }
            if (weather === 'windy') {
                return `
                    <g fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.65">
                        <path d="M 28 28 Q 52 24 76 28" class="act-fx-wind"/>
                        <path d="M 116 46 Q 144 42 172 46" class="act-fx-wind" style="animation-delay:0.5s"/>
                    </g>
                `;
            }
            if (weather === 'cold') {
                return `
                    <g fill="#FFFFFF" opacity="0.9">
                        <circle cx="34" cy="14" r="1.4" class="act-fx-snow"/>
                        <circle cx="84" cy="8" r="1.6" class="act-fx-snow" style="animation-delay:0.6s"/>
                        <circle cx="132" cy="16" r="1.3" class="act-fx-snow" style="animation-delay:1.1s"/>
                        <circle cx="176" cy="10" r="1.5" class="act-fx-snow" style="animation-delay:0.3s"/>
                    </g>
                `;
            }
            if (weather === 'cloudy') {
                return `
                    <g fill="#E2E8F0" opacity="0.72">
                        <ellipse cx="48" cy="24" rx="18" ry="7"/>
                        <ellipse cx="146" cy="20" rx="22" ry="8"/>
                    </g>
                `;
            }
            return '';
        }

function buildCardBackdrop(type, env) {
            const p = PALETTE;
            const isRun = type === 'running';
            const isBike = type === 'cycling';
            const scrollCls = isBike ? 'act-a-bg-bike' : (isRun ? 'act-a-bg-run' : 'act-a-bg-walk');
            const roadCls = isBike ? 'act-a-road-fast' : (isRun ? 'act-a-road-fast' : 'act-a-road-slow');

            const { timeKey, weather: activeWeather } = env;
            const tCfg = TIME_CONFIGS[timeKey] || TIME_CONFIGS.noon;
            const isDarkSky = timeKey === 'dawn' || timeKey === 'midnight' || timeKey === 'sunset';
            const winColor = isDarkSky ? '#FDE68A' : '#E2E8F0';
            const lampGlow = isDarkSky
                ? `<circle cx="12" cy="-43" r="10" fill="#FEF08A" opacity="0.28"/><circle cx="12" cy="-43" r="3" fill="#FEF08A"/>`
                : `<circle cx="12" cy="-43" r="2.6" fill="#CBD5E1"/>`;

            const skyTop = activeWeather === 'rainy' || activeWeather === 'storm'
                ? '#334155'
                : (activeWeather === 'hot' ? '#FDBA74' : tCfg.skyTop);
            const skyBot = activeWeather === 'rainy' || activeWeather === 'storm'
                ? '#64748B'
                : (activeWeather === 'hot' ? '#FEF3C7' : tCfg.skyBot);
            const hillColor = tCfg.hill;

            const celestial = isDarkSky
                ? `<g fill="#F8F1DC" opacity="0.88">
                        <circle cx="28" cy="18" r="1.1"/><circle cx="66" cy="12" r="0.9"/>
                        <circle cx="118" cy="20" r="1.2"/><circle cx="150" cy="14" r="0.9"/>
                   </g>
                   <circle cx="168" cy="24" r="7" fill="#FEF3C7" opacity="0.9"/>`
                : (activeWeather === 'sunny' || activeWeather === 'hot'
                    ? `<circle cx="168" cy="24" r="14" fill="#FEF08A" opacity="0.45"/><circle cx="168" cy="24" r="8" fill="${activeWeather === 'hot' ? '#F97316' : '#F59E0B'}" opacity="0.88"/>`
                    : '');

            if (isRun) {
                // TROTE → Fondo PARQUE (árboles en capas, banco y sendero de tierra)
                const tree = (x, s = 1) => `
                    <g transform="translate(${x}, 98) scale(${s})">
                        <rect x="-2" y="-22" width="4" height="22" fill="#5C4033"/>
                        <circle cx="0" cy="-28" r="12" fill="#234A3C"/>
                        <circle cx="5" cy="-31" r="8" fill="#2E594D"/>
                        <circle cx="-4" cy="-32" r="7" fill="#3D725F"/>
                    </g>
                `;
                const bench = (x) => `
                    <g transform="translate(${x}, 90)">
                        <rect x="0" y="0" width="16" height="2.4" rx="0.8" fill="#8C6239"/>
                        <rect x="0" y="3.2" width="16" height="2.4" rx="0.8" fill="#A07144"/>
                        <rect x="2" y="5.6" width="1.8" height="3.2" fill="#334155"/>
                        <rect x="12.2" y="5.6" width="1.8" height="3.2" fill="#334155"/>
                    </g>
                `;
                const treesStrip = `
                    <g>
                        ${tree(28, 0.95)}${bench(60)}${tree(102, 0.8)}${tree(152, 1.02)}${tree(186, 0.72)}
                        ${tree(228, 0.95)}${bench(260)}${tree(302, 0.8)}${tree(352, 1.02)}${tree(386, 0.72)}
                    </g>
                `;
                return `
                    <defs>
                        <linearGradient id="act-sky-${type}" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="${skyTop}"/>
                            <stop offset="100%" stop-color="${skyBot}"/>
                        </linearGradient>
                    </defs>
                    <rect width="200" height="132" fill="url(#act-sky-${type})"/>
                    ${celestial}
                    <g class="${scrollCls}">
                        <path d="M 0 98 Q 50 78 100 94 Q 150 108 200 98 Q 250 78 300 94 Q 350 108 400 98 L 400 104 L 0 104 Z" fill="${hillColor}" opacity="0.65"/>
                    </g>
                    <g class="${scrollCls}">
                        ${treesStrip}
                    </g>
                    <rect x="0" y="96" width="200" height="7" fill="#3E6347"/>
                    <rect x="0" y="103" width="200" height="29" fill="#967954"/>
                    <line x1="0" y1="103" x2="200" y2="103" stroke="#6A5B3E" stroke-width="1.5"/>
                    <g class="${scrollCls}" fill="#C9B28B" opacity="0.55">
                        <ellipse cx="26" cy="116" rx="9" ry="1.6"/><ellipse cx="88" cy="123" rx="6" ry="1.3"/>
                        <ellipse cx="146" cy="113" rx="10" ry="1.6"/><ellipse cx="192" cy="122" rx="7" ry="1.3"/>
                        <ellipse cx="226" cy="116" rx="9" ry="1.6"/><ellipse cx="288" cy="123" rx="6" ry="1.3"/>
                        <ellipse cx="346" cy="113" rx="10" ry="1.6"/><ellipse cx="392" cy="122" rx="7" ry="1.3"/>
                    </g>
                `;
            }

            if (isBike) {
                // CICLISMO → Fondo RURAL (alambrado, molino, rollo de heno y camino de tierra)
                const ruralDetails = `
                    <g>
                        <!-- Galpón lejano -->
                        <g transform="translate(14, 72)" opacity="0.82">
                            <polygon points="0,12 16,1 32,12" fill="#5C4033"/>
                            <rect x="3" y="12" width="26" height="16" fill="#8C624A"/>
                            <rect x="11" y="16" width="10" height="12" fill="#5C4033"/>
                        </g>
                        <!-- Alambrado -->
                        <g stroke="#5C4033" stroke-width="1.5" opacity="0.8">
                            <line x1="0" y1="86" x2="0" y2="100"/><line x1="40" y1="86" x2="40" y2="100"/>
                            <line x1="80" y1="86" x2="80" y2="100"/><line x1="120" y1="86" x2="120" y2="100"/>
                            <line x1="160" y1="86" x2="160" y2="100"/>
                            <line x1="0" y1="89" x2="200" y2="89" stroke-width="0.7" opacity="0.6"/>
                            <line x1="0" y1="94" x2="200" y2="94" stroke-width="0.7" opacity="0.6"/>
                        </g>
                        <!-- Molino de viento -->
                        <g transform="translate(146, 52)" stroke="#334155" stroke-width="1.4" fill="none" opacity="0.88">
                            <path d="M 4 46 L 10 10 L 16 46"/>
                            <circle cx="10" cy="10" r="6.5" stroke="#475569" stroke-width="1.1"/>
                            <line x1="10" y1="10" x2="4" y2="4"/><line x1="10" y1="10" x2="16" y2="4"/>
                            <line x1="10" y1="10" x2="4" y2="16"/><line x1="10" y1="10" x2="16" y2="16"/>
                        </g>
                        <!-- Rollo de heno -->
                        <ellipse cx="96" cy="96" rx="10" ry="4" fill="#9A7E42" opacity="0.85"/>
                        <ellipse cx="96" cy="95" rx="8" ry="3.2" fill="#C6A463"/>
                        <circle cx="96" cy="95" r="1.4" fill="#9A7E42"/>
                    </g>
                `;
                return `
                    <defs>
                        <linearGradient id="act-sky-${type}" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="${skyTop}"/>
                            <stop offset="100%" stop-color="${skyBot}"/>
                        </linearGradient>
                    </defs>
                    <rect width="200" height="132" fill="url(#act-sky-${type})"/>
                    ${celestial}
                    <g class="${scrollCls}">
                        <path d="M 0 98 Q 50 78 100 94 Q 150 108 200 98 Q 250 78 300 94 Q 350 108 400 98 L 400 104 L 0 104 Z" fill="${hillColor}" opacity="0.6"/>
                    </g>
                    <g class="${scrollCls}">
                        ${ruralDetails}
                        <g transform="translate(200, 0)">${ruralDetails}</g>
                    </g>
                    <!-- Pasto + camino rural de tierra -->
                    <rect x="0" y="96" width="200" height="7" fill="#4F6338"/>
                    <rect x="0" y="103" width="200" height="29" fill="#8C6D46"/>
                    <line x1="0" y1="103" x2="200" y2="103" stroke="#6D5435" stroke-width="1.5"/>
                    <g class="${scrollCls}" fill="#C9B28B" opacity="0.52">
                        <ellipse cx="32" cy="116" rx="9" ry="1.6"/><ellipse cx="96" cy="123" rx="6" ry="1.3"/>
                        <ellipse cx="152" cy="113" rx="10" ry="1.6"/><ellipse cx="188" cy="122" rx="7" ry="1.3"/>
                        <ellipse cx="232" cy="116" rx="9" ry="1.6"/><ellipse cx="296" cy="123" rx="6" ry="1.3"/>
                        <ellipse cx="352" cy="113" rx="10" ry="1.6"/><ellipse cx="388" cy="122" rx="7" ry="1.3"/>
                    </g>
                `;
            }

            // CAMINATA → Fondo CIUDAD (misma composición del HTML anterior: horizonte, edificios, iglesia, comercio, farol, calle y vereda)
            const cityDetails = `
                <g transform="translate(0, -14) scale(0.416667, 0.66)">
                    <!-- Horizonte de ciudad -->
                    <path d="M 0 170 L 0 124 L 38 124 L 38 104 L 78 104 L 78 134 L 116 134 L 116 92 L 154 92 L 154 118 L 196 118 L 196 98 L 240 98 L 240 128 L 284 128 L 284 88 L 328 88 L 328 116 L 372 116 L 372 102 L 420 102 L 420 130 L 480 130 L 480 170 Z" fill="#4E7568" opacity="0.52"/>
                    <!-- Edificios traseros -->
                    <g fill="#22322E" opacity="0.62">
                        <rect x="10" y="98" width="42" height="68" rx="2"/>
                        <rect x="118" y="110" width="46" height="56" rx="2"/>
                        <rect x="318" y="94" width="48" height="72" rx="2"/>
                    </g>
                    <!-- Edificios principales -->
                    <g fill="#2C3E39" opacity="0.92">
                        <rect x="38" y="102" width="42" height="64" rx="2"/>
                        <rect x="86" y="76" width="48" height="90" rx="2"/>
                        <line x1="110" y1="76" x2="110" y2="58" stroke="#2C3E39" stroke-width="2"/>
                        <circle cx="110" cy="58" r="2" fill="#64748B"/>
                        <rect x="378" y="72" width="54" height="94" rx="2"/>
                        <rect x="392" y="62" width="20" height="10" rx="1"/>
                        <rect x="438" y="114" width="34" height="52" rx="2"/>
                    </g>
                    <!-- Ventanas -->
                    <g fill="${winColor}" opacity="${isDarkSky ? '0.88' : '0.45'}">
                        <rect x="48" y="112" width="6" height="8" rx="1"/><rect x="60" y="112" width="6" height="8" rx="1"/>
                        <rect x="48" y="128" width="6" height="8" rx="1"/><rect x="60" y="128" width="6" height="8" rx="1"/>
                        <rect x="96" y="88" width="6" height="8" rx="1"/><rect x="108" y="88" width="6" height="8" rx="1"/><rect x="120" y="88" width="6" height="8" rx="1"/>
                        <rect x="96" y="104" width="6" height="8" rx="1"/><rect x="120" y="104" width="6" height="8" rx="1"/>
                        <rect x="390" y="84" width="7" height="8" rx="1"/><rect x="406" y="84" width="7" height="8" rx="1"/><rect x="420" y="84" width="7" height="8" rx="1"/>
                        <rect x="390" y="102" width="7" height="8" rx="1"/><rect x="406" y="102" width="7" height="8" rx="1"/>
                    </g>
                    <!-- Iglesia con campanario y cruz -->
                    <g transform="translate(198, 62)">
                        <rect x="14" y="22" width="20" height="82" fill="#475569"/>
                        <polygon points="10,22 24,4 38,22" fill="#1E293B"/>
                        <line x1="24" y1="4" x2="24" y2="-6" stroke="#E2E8F0" stroke-width="2"/>
                        <line x1="20" y1="-2" x2="28" y2="-2" stroke="#E2E8F0" stroke-width="2"/>
                        <circle cx="24" cy="36" r="5" fill="${winColor}" opacity="${isDarkSky ? '0.92' : '0.65'}"/>
                        <rect x="0" y="54" width="48" height="50" fill="#334155"/>
                        <polygon points="-2,54 24,38 50,54" fill="#1E293B"/>
                        <path d="M 18 104 L 18 82 Q 24 76 30 82 L 30 104 Z" fill="#1E293B"/>
                    </g>
                    <!-- Comercio con toldo -->
                    <g transform="translate(274, 128)">
                        <rect x="0" y="0" width="42" height="38" fill="#3F4F4A"/>
                        <polygon points="-3,0 45,0 42,9 0,9" fill="#C2644F"/>
                        <rect x="8" y="16" width="14" height="12" fill="${winColor}" opacity="${isDarkSky ? '0.88' : '0.55'}"/>
                        <rect x="26" y="18" width="10" height="20" fill="#1E293B"/>
                    </g>
                    <!-- Faroles urbanos -->
                    <g transform="translate(158, 166)">
                        <rect x="-1.5" y="-44" width="3" height="44" fill="#334155"/>
                        <path d="M -1.5 -44 Q 6 -48 12 -44" fill="none" stroke="#334155" stroke-width="2.2"/>
                        ${lampGlow}
                    </g>
                    <g transform="translate(358, 166)">
                        <rect x="-1.5" y="-44" width="3" height="44" fill="#334155"/>
                        <path d="M -1.5 -44 Q 6 -48 12 -44" fill="none" stroke="#334155" stroke-width="2.2"/>
                        ${lampGlow}
                    </g>
                </g>
            `;

            return `
                <defs>
                    <linearGradient id="act-sky-${type}" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="${skyTop}"/>
                        <stop offset="100%" stop-color="${skyBot}"/>
                    </linearGradient>
                </defs>
                <rect width="200" height="132" fill="url(#act-sky-${type})"/>
                ${celestial}
                <g class="${scrollCls}">
                    ${cityDetails}
                    <g transform="translate(200, 0)">${cityDetails}</g>
                </g>
                <!-- Calle asfaltada + cordón + vereda -->
                <rect x="0" y="96" width="200" height="12" fill="#334155"/>
                <line x1="0" y1="102" x2="200" y2="102" stroke="#F8FAFC" stroke-width="1" stroke-dasharray="10 14" opacity="0.45" class="${roadCls}"/>
                <rect x="0" y="108" width="200" height="2.5" fill="#64748B"/>
                <rect x="0" y="110.5" width="200" height="21.5" fill="#CBD5E1"/>
                <line x1="0" y1="120" x2="200" y2="120" stroke="#94A3B8" stroke-width="0.9" opacity="0.65"/>
                <line x1="0" y1="125" x2="200" y2="125" stroke="#64748B" stroke-width="1.2" stroke-dasharray="2 22" class="${roadCls}" opacity="0.5"/>
            `;
        }

function buildFoxSVG(type, env) {
            const p = PALETTE;
            const { timeKey, weather: activeWeather } = env;
            const isDarkSky = timeKey === 'dawn' || timeKey === 'midnight' || timeKey === 'sunset';
            const weatherOverlay = buildWeatherOverlay(activeWeather);

            if (type === 'cycling') {
                const bikeLights = isDarkSky ? `
                    <polygon points="134,124 225,102 225,154" fill="#FEF08A" opacity="0.22"/>
                    <circle cx="133" cy="124" r="3.4" fill="#FEF08A"/>
                    <rect x="68" y="131" width="5.5" height="4.5" rx="1.5" fill="#EF4444"/>
                ` : '';
                return `
                    <svg viewBox="0 0 200 132" class="act-scene" aria-hidden="true" focusable="false">
                        ${buildCardBackdrop('cycling', env)}
                        <g transform="translate(36, 4) scale(0.68)">
                            <g class="act-a-bob-bike">
                                ${bikeLights}
                                <!-- Ruedas -->
                                <g class="act-a-wheel">
                                    <circle cx="64" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.8"/>
                                    <circle cx="64" cy="160" r="3" fill="${p.dark}"/>
                                    <line x1="64" y1="142" x2="64" y2="178" stroke="${p.sageLight}" stroke-width="1.3"/>
                                    <line x1="46" y1="160" x2="82" y2="160" stroke="${p.sageLight}" stroke-width="1.3"/>
                                </g>
                                <g class="act-a-wheel">
                                    <circle cx="138" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.8"/>
                                    <circle cx="138" cy="160" r="3" fill="${p.dark}"/>
                                    <line x1="138" y1="142" x2="138" y2="178" stroke="${p.sageLight}" stroke-width="1.3"/>
                                    <line x1="120" y1="160" x2="156" y2="160" stroke="${p.sageLight}" stroke-width="1.3"/>
                                </g>
                                <!-- Cuadro, asiento y manubrio -->
                                <polygon points="64,160 88,134 98,158" fill="none" stroke="${p.fur}" stroke-width="3.4" stroke-linejoin="round"/>
                                <line x1="88" y1="134" x2="122" y2="134" stroke="${p.fur}" stroke-width="3.4" stroke-linecap="round"/>
                                <line x1="98" y1="158" x2="122" y2="134" stroke="${p.fur}" stroke-width="3.4" stroke-linecap="round"/>
                                <line x1="119" y1="126" x2="138" y2="160" stroke="${p.dark}" stroke-width="3.2" stroke-linecap="round"/>
                                <line x1="88" y1="134" x2="84" y2="124" stroke="${p.dark}" stroke-width="2.6"/>
                                <path d="M 76 124 L 93 124" stroke="${p.dark}" stroke-width="4" stroke-linecap="round"/>
                                <path d="M 119 126 L 128 122 Q 134 122 132 130" fill="none" stroke="${p.dark}" stroke-width="3" stroke-linecap="round"/>
                                <circle cx="98" cy="158" r="6" fill="${p.dark}"/>
                                <circle cx="98" cy="158" r="2.2" fill="${p.cream}"/>
                                <!-- Cola -->
                                <g class="act-a-tail">
                                    <path d="M 82 124 Q 46 122 44 96 Q 43 82 56 84 Q 70 86 82 115 Z" fill="${p.fur}"/>
                                    <path d="M 44 96 Q 43 82 56 84 Q 58 92 49 101 Z" fill="${p.cream}"/>
                                </g>
                                <!-- Pierna trasera (IK) -->
                                <path id="act-thigh-back" d="M 90 128 L 100 142 L 98 158" fill="none" stroke="${p.furDark}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                                <g id="act-shoe-back" transform="translate(87, 158)"><rect x="-7" y="-4" width="14" height="6" rx="3" fill="${p.cream}"/><rect x="-7" y="1" width="14" height="2.4" rx="1" fill="${p.dark}"/></g>
                                <!-- Torso -->
                                <g transform="rotate(20 96 120)">
                                    <path d="M 85 96 L 107 96 L 109 128 L 83 128 Z" fill="${p.sage}"/>
                                    <rect x="84" y="109" width="24" height="5" fill="${p.dark}"/>
                                    <path d="M 83 127 L 109 127 L 110 137 L 82 137 Z" fill="${p.dark}"/>
                                </g>
                                <!-- Brazo -->
                                <path d="M 102 103 L 118 116 L 128 122" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                                <circle cx="128" cy="122" r="4" fill="${p.cream}"/>
                                <!-- Biela y pierna delantera (IK) -->
                                <line id="act-crank-front" x1="98" y1="158" x2="109" y2="158" stroke="${p.cream}" stroke-width="2.4" stroke-linecap="round"/>
                                <path id="act-thigh-front" d="M 90 128 L 104 142 L 108 158" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
                                <g id="act-shoe-front" transform="translate(109, 158)"><rect x="-7" y="-4" width="14" height="6" rx="3" fill="${p.cream}"/><rect x="-7" y="1" width="14" height="2.4" rx="1" fill="${p.dark}"/></g>
                                <!-- Cabeza con casco -->
                                <g transform="translate(2, 4)">
                                    <polygon points="88,62 84,38 102,54" fill="${p.fur}"/>
                                    <polygon points="90,59 87,44 99,55" fill="${p.dark}"/>
                                    <ellipse cx="102" cy="70" rx="23" ry="21" fill="${p.fur}"/>
                                    <path d="M 84 74 Q 106 76 131 76 Q 124 89 102 89 Q 86 88 84 74 Z" fill="${p.cream}"/>
                                    <path d="M 79 64 Q 82 43 108 45 Q 124 47 127 60 Q 104 56 79 64 Z" fill="${p.sage}"/>
                                    <path d="M 82 61 Q 104 54 126 59 L 126 62 Q 104 57 81 64 Z" fill="${p.cream}" opacity="0.9"/>
                                    <circle cx="113" cy="67" r="3.4" fill="${p.dark}"/><circle cx="112" cy="65.8" r="1.1" fill="#FFFFFF"/>
                                    <ellipse cx="132" cy="72" rx="3.4" ry="2.6" fill="${p.dark}"/>
                                    <path d="M 118 81 Q 124 85 129 80" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                                </g>
                            </g>
                        </g>
                        ${weatherOverlay}
                    </svg>
                `;
            }

            const isRun = type === 'running';
            const bobCls = isRun ? 'act-a-bob-run' : 'act-a-bob-walk';
            const legA = isRun ? 'act-a-leg-run-a' : 'act-a-leg-walk-a';
            const legB = isRun ? 'act-a-leg-run-b' : 'act-a-leg-walk-b';
            const armA = isRun ? 'act-a-arm-run-a' : 'act-a-arm-walk-a';
            const armB = isRun ? 'act-a-arm-run-b' : 'act-a-arm-walk-b';
            const lean = isRun ? 9 : 1.5;

            return `
                <svg viewBox="0 0 200 132" class="act-scene" aria-hidden="true" focusable="false">
                    ${buildCardBackdrop(type, env)}
                    <g transform="translate(36, 4) scale(0.68)">
                        <g class="${bobCls}">
                            <g transform="rotate(${lean} 100 132)">
                                <!-- Cola perfil -->
                                <g class="act-a-tail">
                                    <path d="M 88 134 Q 52 132 48 104 Q 46 88 60 90 Q 74 92 88 124 Z" fill="${p.fur}"/>
                                    <path d="M 48 104 Q 46 88 60 90 Q 62 98 53 108 Z" fill="${p.cream}"/>
                                </g>
                                <!-- Pierna trasera -->
                                <g class="${legB}">
                                    <rect x="95" y="136" width="9" height="31" rx="4.5" fill="${p.furDark}"/>
                                    <path d="M 92 164 L 111 164 Q 114 164 114 169 L 114 173 L 92 173 Z" fill="${p.cream}"/>
                                    <rect x="92" y="170.5" width="22" height="3" rx="1" fill="${p.dark}"/>
                                </g>
                                <!-- Brazo trasero -->
                                <g class="${armB}">
                                    <path d="M 101 106 L 109 124 L 118 129" fill="none" stroke="${p.furDark}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    <circle cx="118" cy="129" r="3.8" fill="${p.cream}"/>
                                </g>
                                <!-- Torso -->
                                <path d="M 88 96 L 112 96 L 114 134 L 86 134 Z" fill="${p.sage}"/>
                                <rect x="87" y="112" width="26" height="5" fill="${p.dark}"/>
                                <path d="M 86 132 L 114 132 L 116 146 L 84 146 Z" fill="${p.dark}"/>
                                <!-- Pierna delantera -->
                                <g class="${legA}">
                                    <rect x="95" y="136" width="9" height="31" rx="4.5" fill="${p.fur}"/>
                                    <path d="M 92 164 L 111 164 Q 114 164 114 169 L 114 173 L 92 173 Z" fill="${p.cream}"/>
                                    <rect x="92" y="170.5" width="22" height="3" rx="1" fill="${p.dark}"/>
                                </g>
                                <!-- Brazo delantero -->
                                <g class="${armA}">
                                    <path d="M 99 106 L 107 124 L 116 129" fill="none" stroke="${p.fur}" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>
                                    <circle cx="116" cy="129" r="4" fill="${p.cream}"/>
                                </g>
                                <!-- Cabeza perfil con vincha -->
                                <g transform="translate(0, 6)">
                                    <polygon points="88,62 84,38 102,54" fill="${p.fur}"/>
                                    <polygon points="90,59 87,44 99,55" fill="${p.dark}"/>
                                    <ellipse cx="102" cy="70" rx="23" ry="21" fill="${p.fur}"/>
                                    <path d="M 84 74 Q 106 76 131 76 Q 124 89 102 89 Q 86 88 84 74 Z" fill="${p.cream}"/>
                                    <path d="M 79 62 Q 102 58 125 62 L 125 68 Q 102 64 79 68 Z" fill="${p.cream}"/>
                                    <path d="M 79 64 Q 102 60 125 64 L 125 66.5 Q 102 62.5 79 66.5 Z" fill="${p.sage}"/>
                                    <circle cx="113" cy="67" r="3.4" fill="${p.dark}"/><circle cx="112" cy="65.8" r="1.1" fill="#FFFFFF"/>
                                    <ellipse cx="132" cy="72" rx="3.4" ry="2.6" fill="${p.dark}"/>
                                    <path d="M 118 81 Q 124 85 129 80" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
                                </g>
                            </g>
                        </g>
                    </g>
                    ${weatherOverlay}
                </svg>
            `;
        }

// Cielo, colina y paleta por franja horaria. Las claves coinciden con foxTimeOfDay() de mascota.js.
const TIME_CONFIGS = {
  dawn:      { skyTop: '#0E1C2E', skyBot: '#1E3A56', hill: '#1F3640' },
  sunrise:   { skyTop: '#EEB78B', skyBot: '#F7E1C4', hill: '#59756B' },
  noon:      { skyTop: '#8EC5E8', skyBot: '#E6F4F9', hill: '#4E7568' },
  afternoon: { skyTop: '#9CCBE6', skyBot: '#F3E7C9', hill: '#52725F' },
  sunset:    { skyTop: '#4A4063', skyBot: '#D98E6C', hill: '#37434D' },
  midnight:  { skyTop: '#0C1726', skyBot: '#193047', hill: '#1D323A' },
};

export const ACTIVITY_SCENE_HOT_THRESHOLD_C = 30;

/**
 * Traduce el estado de la app (foxTimeOfDay + foxWeather + pronóstico) a las claves que dibuja la escena.
 * Sin pronóstico cargado el clima se muestra despejado, que es lo mismo que hacía la mascota.
 */
export function resolveActivitySceneEnvironment({ time, weather, temperatureC } = {}) {
  const timeKey = TIME_CONFIGS[time] ? time : 'noon';
  let weatherKey = ['cloudy', 'windy', 'cold', 'rainy', 'storm', 'hot'].includes(weather) ? weather : 'sunny';
  if (weatherKey === 'sunny' && Number.isFinite(temperatureC) && temperatureC >= ACTIVITY_SCENE_HOT_THRESHOLD_C) {
    weatherKey = 'hot';
  }
  return { timeKey, weather: weatherKey };
}

export function activitySceneKey(env) {
  return `${env.timeKey}|${env.weather}`;
}

export function renderActivityScene(activity, env) {
  const type = ['running', 'walking', 'cycling'].includes(activity) ? activity : 'running';
  const safeEnv = TIME_CONFIGS[env?.timeKey] ? env : { timeKey: 'noon', weather: 'sunny' };
  return buildFoxSVG(type, { timeKey: safeEnv.timeKey, weather: safeEnv.weather || 'sunny' });
}

// ---------- Pedaleo del zorro en Ciclismo (cinemática inversa de la pierna) ----------
function solveIK(hipX, hipY, footX, footY, l1, l2) {
  const dx = footX - hipX;
  const dy = footY - hipY;
  const d = Math.min(l1 + l2 - 0.1, Math.max(Math.abs(l1 - l2) + 0.1, Math.hypot(dx, dy)));
  const a = Math.atan2(dy, dx);
  const b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const knee = a - b;
  return { x: hipX + Math.cos(knee) * l1, y: hipY + Math.sin(knee) * l1 };
}

/**
 * Anima las piernas del zorro en bicicleta mientras `container` esté a la vista.
 * Se pausa sola cuando la pestaña está oculta, el contenedor sale de pantalla o el usuario
 * prefiere menos movimiento. Devuelve una función para detenerla.
 */
export function startActivityPedaling(container) {
  if (!container || typeof requestAnimationFrame !== 'function') return () => {};
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let visible = true;
  let angle = 0;
  let last = performance.now();
  let observer = null;

  const step = (now) => {
    frame = 0;
    if (!visible || document.hidden || reducedMotion?.matches) {
      last = now;
      schedule();
      return;
    }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    angle = (angle + ((Math.PI * 2) / 0.95) * dt) % (Math.PI * 2);

    const frontThigh = container.querySelector('#act-thigh-front');
    if (frontThigh) {
      const cx = 98; const cy = 158; const r = 11; const hipX = 90; const hipY = 128;
      const fx = cx + Math.cos(angle) * r; const fy = cy + Math.sin(angle) * r;
      const bx = cx + Math.cos(angle + Math.PI) * r; const by = cy + Math.sin(angle + Math.PI) * r;
      const fK = solveIK(hipX, hipY, fx, fy, 19, 19);
      const bK = solveIK(hipX, hipY, bx, by, 19, 19);
      frontThigh.setAttribute('d', `M ${hipX} ${hipY} L ${fK.x.toFixed(1)} ${fK.y.toFixed(1)} L ${fx.toFixed(1)} ${fy.toFixed(1)}`);
      container.querySelector('#act-shoe-front')?.setAttribute('transform', `translate(${fx.toFixed(1)}, ${fy.toFixed(1)})`);
      const crank = container.querySelector('#act-crank-front');
      crank?.setAttribute('x2', fx.toFixed(1));
      crank?.setAttribute('y2', fy.toFixed(1));
      container.querySelector('#act-thigh-back')
        ?.setAttribute('d', `M ${hipX} ${hipY} L ${bK.x.toFixed(1)} ${bK.y.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`);
      container.querySelector('#act-shoe-back')?.setAttribute('transform', `translate(${bx.toFixed(1)}, ${by.toFixed(1)})`);
    }
    schedule();
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(step); };

  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    });
    observer.observe(container);
  }
  schedule();

  return () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
  };
}
