let state = {};

const palettes = {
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

const timeConfigs = {
    dawn: {
        label: 'Madrugada',
        icon: '🌌',
        skyTop: '#16273B',
        skyBot: '#2C4966',
        hillBack: '#3F656D',
        hillFront: '#305058',
        celestial: 'crescent_low',
        stars: true,
        isNight: true,
        heroBg: 'linear-gradient(135deg, #122133 0%, #233E59 100%)'
    },
    sunrise: {
        label: 'Amanecer',
        icon: '🌅',
        skyTop: '#F3C69F',
        skyBot: '#F7E3C6',
        hillBack: '#8CA89C',
        hillFront: '#587A6E',
        celestial: 'sun_low',
        stars: false,
        isNight: false,
        heroBg: 'linear-gradient(135deg, #1B3630 0%, #3D5B4E 100%)'
    },
    noon: {
        label: 'Mediodía',
        icon: '☀️',
        skyTop: '#BCE0EE',
        skyBot: '#E8F3F5',
        hillBack: '#8EB0A2',
        hillFront: '#537C6D',
        celestial: 'sun_high',
        stars: false,
        isNight: false,
        heroBg: 'linear-gradient(135deg, #16362E 0%, #275649 100%)'
    },
    afternoon: {
        label: 'Tarde',
        icon: '🌤️',
        skyTop: '#DCE6DF',
        skyBot: '#F2EFE6',
        hillBack: '#94ADA2',
        hillFront: '#587B6E',
        celestial: 'sun_mid',
        stars: false,
        isNight: false,
        heroBg: 'linear-gradient(135deg, #132A24 0%, #1F443A 100%)'
    },
    sunset: {
        label: 'Anochecer',
        icon: '🌇',
        skyTop: '#4A4366',
        skyBot: '#D98E6C',
        hillBack: '#5D6673',
        hillFront: '#3D4B54',
        celestial: 'sun_setting',
        stars: true,
        isNight: true,
        heroBg: 'linear-gradient(135deg, #1E2438 0%, #3E3A59 100%)'
    },
    midnight: {
        label: 'Medianoche',
        icon: '🌕',
        skyTop: '#132538',
        skyBot: '#1E3852',
        hillBack: '#3F656D',
        hillFront: '#305058',
        celestial: 'full_moon',
        stars: true,
        isNight: true,
        heroBg: 'linear-gradient(135deg, #0F1D2C 0%, #1B334B 100%)'
    }
};

const weatherConfigs = {
    temperate: {
        label: 'Templado',
        icon: '🌤️',
        temp: '21°C',
        status: 'ideal',
        advice: '✓ Apto para salir',
        autoOutfit: 'sporty',
        heroNote: 'Clima ideal afuera. Tu rutina te espera para sumar movimiento hoy.'
    },
    sunny: {
        label: 'Soleado',
        icon: '☀️',
        temp: '26°C',
        status: 'ideal',
        advice: '✓ Ideal aire libre',
        autoOutfit: 'pro',
        heroNote: 'Día despejado y luminoso. Buen momento para salir a caminar, trotar o pedalear.'
    },
    hot: {
        label: 'Muy caluroso',
        icon: '🥵',
        temp: '35°C',
        status: 'caution',
        advice: '⚠ Hidratate bien',
        autoOutfit: 'summer',
        heroNote: 'Hace mucho calor afuera: evitá horas pico, hidratate o entrená fresco en casa.'
    },
    cloudy: {
        label: 'Nublado',
        icon: '☁️',
        temp: '17°C',
        status: 'ideal',
        advice: '✓ Fresco agradable',
        autoOutfit: 'casual',
        heroNote: 'Cielo cubierto y temperatura pareja: perfecto para moverte sin sol fuerte.'
    },
    windy: {
        label: 'Ventoso',
        icon: '💨',
        temp: '15°C',
        status: 'caution',
        advice: '⚠ Viento fuerte',
        autoOutfit: 'hoodie',
        heroNote: 'Sopla viento afuera: abrigáte liviano si salís o elegí una sesión indoor.'
    },
    cold: {
        label: 'Frío',
        icon: '❄️',
        temp: '7°C',
        status: 'caution',
        advice: '⚠ Abrigarse bien',
        autoOutfit: 'hoodie',
        heroNote: 'Está fresco afuera: entrá en calor despacio o activá el cuerpo en casa.'
    },
    rainy: {
        label: 'Lluvioso',
        icon: '🌧️',
        temp: '14°C',
        status: 'indoor',
        advice: '🏠 Mejor indoor',
        autoOutfit: 'raincoat',
        heroNote: 'Llueve afuera, pero tu racha sigue: probá una rutina corta en casa.'
    },
    storm: {
        label: 'Tormenta',
        icon: '⛈️',
        temp: '13°C',
        status: 'indoor',
        advice: '🏠 Quedate en casa',
        autoOutfit: 'raincoat',
        heroNote: 'Tormenta eléctrica afuera: cuidate y hacé movilidad o estiramiento indoor.'
    }
};

const locationConfigs = {
    rural: { label: 'Rural', icon: '🌾' },
    suburb: { label: 'Barrio', icon: '🏡' },
    urban: { label: 'Ciudad', icon: '🏙️' },
    park: { label: 'Parque', icon: '🌳' },
    coastal: { label: 'Costa', icon: '🌊' }
};

const outfitConfigs = {
    sporty: { label: 'Deportista D1', icon: '🎽' },
    pro: { label: 'Entreno Pro', icon: '⚡' },
    casual: { label: 'Ropa Tranqui', icon: '👕' },
    hoodie: { label: 'Abrigo / Buzo', icon: '🧥' },
    raincoat: { label: 'Piloto Lluvia', icon: '☔' },
    summer: { label: 'Calor / Sol', icon: '🕶️' }
};

const activityConfigs = {
    welcome: {
        label: 'Bienvenida',
        icon: '👋',
        title: 'Bienvenida del día',
        desc: '¡Hola! ¿Listo para sumar un paso hoy?',
        indoor: false,
        animClass: 'state-welcome'
    },
    cycling: {
        label: 'Ciclismo',
        icon: '🚴',
        title: 'Ruta en Bicicleta',
        desc: 'Pedaleando constante y disfrutando el recorrido.',
        indoor: false,
        animClass: 'state-cycling'
    },
    running: {
        label: 'Corriendo',
        icon: '🏃',
        title: 'Cardio / Corriendo',
        desc: 'Ritmo constante y buena respiración.',
        indoor: false,
        animClass: 'state-running'
    },
    walking: {
        label: 'Caminando',
        icon: '🚶',
        title: 'Caminata diaria',
        desc: 'Paso tranquilo para despejar la mente.',
        indoor: false,
        animClass: 'state-walking'
    },
    warmup: {
        label: 'Preparándose',
        icon: '🤸',
        title: 'Elongación y movilidad',
        desc: 'Estirando suave antes de arrancar.',
        indoor: false,
        animClass: 'state-warmup'
    },
    exhausted: {
        label: 'Post-entreno',
        icon: '💦',
        title: 'Entrenamiento completado',
        desc: '¡Buen esfuerzo! Momento de recuperar aire.',
        indoor: false,
        animClass: ''
    },
    hydrating: {
        label: 'Hidratación',
        icon: '💧',
        title: 'Tomando agua',
        desc: 'Sumando vasos de agua a tu registro.',
        indoor: false,
        animClass: ''
    },
    indoor: {
        label: 'Entreno en casa',
        icon: '🧘',
        title: 'Rutina en casa',
        desc: 'Sin excusas por el clima: sesión indoor.',
        indoor: true,
        animClass: 'state-indoor'
    },
    eating: {
        label: 'Comida',
        icon: '🥗',
        title: 'Alimentación saludable',
        desc: 'Registrando una comida nutritiva.',
        indoor: true,
        animClass: ''
    },
    tired: {
        label: 'Poco sueño',
        icon: '☕',
        title: 'Despertar con poco sueño',
        desc: 'Hoy vamos suave: café y objetivos flexibles.',
        indoor: true,
        animClass: ''
    },
    bedtime: {
        label: 'Hora de dormir',
        icon: '😴',
        title: 'Descanso nocturno',
        desc: 'Cerrando el día para recuperar energía.',
        indoor: true,
        animClass: ''
    },
    streak: {
        label: 'Objetivo cumplido',
        icon: '🔥',
        title: '¡Meta diaria alcanzada!',
        desc: 'Seguís apareciendo día tras día.',
        indoor: false,
        animClass: 'state-streak'
    },
    trophies: {
        label: 'Sala de Trofeos',
        icon: '🏆',
        title: 'Vitrina de Constancia',
        desc: 'Tus diplomas y trofeos desbloqueados.',
        indoor: true,
        animClass: 'state-trophies'
    }
};
function buildWeatherParticles(isWindow) {
    const w = state.weather;
    if (w === 'rainy' || w === 'storm') {
        const bolt = w === 'storm' && !isWindow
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
    if (w === 'windy') {
        return `
            <g fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.65">
                <path d="M 60 66 Q 90 60 120 66" class="fx-wind-1"/>
                <path d="M 190 88 Q 225 82 260 88" class="fx-wind-2"/>
            </g>
        `;
    }
    if (w === 'hot') {
        return `
            <g fill="none" stroke="#F59E0B" stroke-width="1.6" stroke-linecap="round" opacity="0.55" class="fx-heat">
                <path d="M 55 138 Q 62 132 69 138 T 83 138"/>
                <path d="M 235 135 Q 242 129 249 135 T 263 135"/>
            </g>
        `;
    }
    return '';
}

// =========================================================
// ZORRO D1 EN CICLISMO (VISTA LATERAL EN BICICLETA)
// =========================================================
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
            <!-- Sombra debajo de la bici -->
            <ellipse cx="101" cy="182" rx="48" ry="4.5" fill="#000000" opacity="0.16"/>

            <g class="anim-bike-group">
                <!-- Rueda Trasera -->
                <g class="anim-wheel-rear">
                    <circle cx="64" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.5"/>
                    <circle cx="64" cy="160" r="15" fill="none" stroke="${p.cream}" stroke-width="1"/>
                    <line x1="64" y1="142" x2="64" y2="178" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <line x1="46" y1="160" x2="82" y2="160" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <circle cx="64" cy="160" r="3" fill="${p.accent}"/>
                </g>

                <!-- Rueda Delantera -->
                <g class="anim-wheel-front">
                    <circle cx="138" cy="160" r="19" fill="none" stroke="${p.dark}" stroke-width="3.5"/>
                    <circle cx="138" cy="160" r="15" fill="none" stroke="${p.cream}" stroke-width="1"/>
                    <line x1="138" y1="142" x2="138" y2="178" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <line x1="120" y1="160" x2="156" y2="160" stroke="${p.sageLight}" stroke-width="1.2"/>
                    <circle cx="138" cy="160" r="3" fill="${p.accent}"/>
                </g>

                <!-- Pierna trasera pedaleando -->
                <g class="anim-pedal-leg-b">
                    <path d="M 88 134 L 98 148 L 93 160" fill="none" stroke="${p.furDark}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <rect x="88" y="157" width="14" height="6" rx="2.5" fill="${p.sage}"/>
                </g>

                <!-- Cuadro de la bicicleta editorial -->
                <g fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <!-- Triángulo trasero y principal -->
                    <polygon points="64,160 88,134 98,158" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="88" y1="134" x2="122" y2="134" stroke="${p.fur}" stroke-width="3.2"/>
                    <line x1="98" y1="158" x2="122" y2="134" stroke="${p.fur}" stroke-width="3.2"/>
                    <!-- Horquilla delantera -->
                    <line x1="119" y1="126" x2="138" y2="160" stroke="${p.dark}" stroke-width="3"/>
                    <!-- Manubrio de ruta -->
                    <path d="M 118 126 L 125 120 Q 131 120 130 126" stroke="${p.dark}" stroke-width="2.8"/>
                    <!-- Asiento -->
                    <line x1="86" y1="134" x2="84" y2="127" stroke="${p.dark}" stroke-width="2.8"/>
                    <rect x="78" y="124" width="13" height="4" rx="2" fill="${p.dark}"/>
                </g>

                <!-- Cola al viento -->
                <g class="anim-tail" style="transform-origin: 82px 124px;">
                    <path d="M 82 124 Q 46 122 44 96 Q 43 82 56 84 Q 70 86 82 115 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 44 96 Q 43 82 56 84 Q 58 92 49 100 Z" fill="${p.cream}"/>
                </g>

                <!-- Torso inclinado hacia el manubrio -->
                <g transform="rotate(18 96 120)">
                    <path d="M 85 96 L 107 96 L 109 128 L 83 128 Z" fill="${jerseyFill}" ${strokeAttr}/>
                    <rect x="84" y="109" width="24" height="4.5" fill="${stripeFill}"/>
                    <path d="M 83 127 L 109 127 L 110 137 L 82 137 Z" fill="${p.dark}" ${strokeAttr}/>
                </g>

                <!-- Pierna delantera pedaleando -->
                <g class="anim-pedal-leg-a">
                    <path d="M 90 134 L 104 146 L 98 160" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M 93 160 Q 93 155 100 155 L 108 155 Q 112 155 112 160 L 112 164 L 93 164 Z" fill="${p.cream}" ${strokeAttr}/>
                    <rect x="93" y="162" width="19" height="2.5" rx="1" fill="${p.dark}"/>
                </g>

                <!-- Brazo tomando el manubrio -->
                <path d="M 102 104 L 116 116 L 126 121" fill="none" stroke="${p.fur}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="126" cy="121" r="4.2" fill="${p.cream}" ${strokeAttr}/>

                <!-- Cabeza de perfil bien apoyada sobre el cuello/hombros -->
                <g transform="translate(2, 4)">
                    <!-- Orejas asomando -->
                    <polygon points="88,62 84,38 102,54" fill="${p.fur}" ${strokeAttr}/>
                    <polygon points="90,60 88,43 99,54" fill="${p.dark}"/>

                    <!-- Cráneo y hocico -->
                    <ellipse cx="102" cy="70" rx="23" ry="21" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 114 64 L 132 71 Q 134 74 131 77 L 112 81 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 84 74 Q 106 76 131 76 Q 124 89 102 89 Q 86 88 84 74 Z" fill="${p.cream}"/>

                    <!-- Casco aerodinámico -->
                    <path d="M 79 64 Q 82 43 108 45 Q 124 47 127 60 Q 104 56 79 64 Z" fill="${p.sage}" ${strokeAttr}/>
                    <path d="M 86 56 Q 104 52 120 57" fill="none" stroke="${p.cream}" stroke-width="2.2" stroke-linecap="round"/>

                    <!-- Ojo, nariz y sonrisa -->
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

// =========================================================
// ZORRO D1 EN VISTA LATERAL (CORRIENDO / CAMINANDO)
// =========================================================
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

            <!-- Pierna lejana -->
            <g class="anim-side-leg-b">
                <rect x="94" y="152" width="8" height="17" rx="3" fill="${p.furDark}"/>
                <path d="M 92 169 Q 92 164 98 164 L 106 164 Q 111 164 111 169 L 111 174 L 92 174 Z" fill="#DCDAD2"/>
                <rect x="92" y="171.5" width="19" height="2.5" rx="1" fill="${p.dark}"/>
            </g>

            <!-- Brazo lejano -->
            <g class="anim-side-arm-b">
                <path d="M 101 116 L 110 128 L 118 126" fill="none" stroke="${p.furDark}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="119" cy="126" r="4" fill="#DCDAD2"/>
            </g>

            <!-- Cuerpo lateral -->
            <g class="anim-side-body">
                <!-- Cola extendida hacia atrás -->
                <g class="anim-tail" style="transform-origin: 86px 142px;">
                    <path d="M 88 142 Q 52 142 50 114 Q 49 98 63 100 Q 77 103 88 133 Z" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 50 114 Q 49 98 63 100 Q 65 109 55 118 Z" fill="${p.cream}"/>
                </g>

                <!-- Camiseta de perfil -->
                <path d="M 88 108 L 112 108 L 114 144 L 86 144 Z" fill="${jerseyFill}" ${strokeAttr}/>
                <rect x="87" y="122" width="26" height="5" fill="${stripeFill}"/>
                <!-- Short de perfil -->
                <path d="M 86 143 L 114 143 L 115 155 L 85 155 Z" fill="${p.dark}" ${strokeAttr}/>

                <!-- Pierna cercana -->
                <g class="anim-side-leg-a">
                    <rect x="95" y="152" width="8.5" height="17" rx="3" fill="${p.fur}" ${strokeAttr}/>
                    <path d="M 93 169 Q 93 164 99 164 L 108 164 Q 113 164 113 169 L 113 175 L 93 175 Z" fill="${p.cream}" ${strokeAttr}/>
                    <rect x="98" y="164" width="7" height="3" rx="1.2" fill="${p.sage}"/>
                    <rect x="93" y="172.5" width="20" height="2.8" rx="1" fill="${p.dark}"/>
                </g>

                <!-- Brazo cercano -->
                <g class="anim-side-arm-a">
                    <path d="M 99 116 L 92 130 L 103 133" fill="none" stroke="${p.fur}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="104" cy="133" r="4.3" fill="${p.cream}" ${strokeAttr}/>
                </g>

                <!-- Cabeza de perfil mirando a la derecha -->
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

// =========================================================
// CONSTRUCCIÓN DEL ZORRO D1 CANÓNICO (FRONTAL + LATERALES)
// =========================================================
function buildFoxD1(override = {}) {
    const p = palettes[state.palette];
    const actKey = override.activity || state.activity;
    const act = activityConfigs[actKey] || activityConfigs.welcome;
    const outfit = override.outfit || state.outfit;
    const windClass = state.weather === 'windy' ? 'wind-active' : '';

    let strokeAttr = '';
    let stickerFilter = '';
    if (state.strokeMode === 'thin') {
        strokeAttr = `stroke="${p.dark}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
    } else if (state.strokeMode === 'sticker') {
        stickerFilter = `style="filter: drop-shadow(0px 0px 2.5px #FFFFFF) drop-shadow(0px 2px 3px rgba(0,0,0,0.18));"`;
    }

    if (actKey === 'cycling') {
        return buildCyclingFoxD1(p, outfit, strokeAttr, stickerFilter, windClass);
    }
    if (actKey === 'running' || actKey === 'walking') {
        return buildSideFoxD1(p, actKey, outfit, strokeAttr, stickerFilter, windClass);
    }

    // Vestimenta torso y accesorios de cabeza (vista frontal)
    let torsoMarkup = `
        <path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.sage}" ${strokeAttr}/>
        <rect x="81" y="123" width="38" height="5.5" fill="${p.dark}"/>
    `;
    let headAccessory = `
        <path d="M 65 71 Q 100 66 135 71 L 135 79 Q 100 74 65 79 Z" fill="${p.cream}" ${strokeAttr}/>
        <path d="M 65 74 Q 100 69 135 74 L 135 77 Q 100 72 65 77 Z" fill="${p.sage}"/>
    `;

    if (outfit === 'pro') {
        torsoMarkup = `
            <path d="M 83 110 L 117 110 L 120 146 L 80 146 Z" fill="${p.dark}" ${strokeAttr}/>
            <rect x="92" y="120" width="16" height="9" rx="2" fill="${p.accent}"/>
        `;
    } else if (outfit === 'casual') {
        torsoMarkup = `
            <path d="M 81 110 L 119 110 L 122 147 L 78 147 Z" fill="${p.cream}" ${strokeAttr}/>
            <circle cx="100" cy="126" r="5" fill="${p.sageLight}" opacity="0.6"/>
        `;
        headAccessory = '';
    } else if (outfit === 'hoodie') {
        torsoMarkup = `
            <path d="M 80 110 L 120 110 L 123 148 L 77 148 Z" fill="${p.sage}" ${strokeAttr}/>
            <line x1="100" y1="112" x2="100" y2="148" stroke="${p.dark}" stroke-width="1.5"/>
            <path d="M 85 110 Q 100 118 115 110" fill="none" stroke="${p.cream}" stroke-width="3" stroke-linecap="round"/>
        `;
        headAccessory = `
            <path d="M 69 64 Q 100 44 131 64 L 133 72 Q 100 67 67 72 Z" fill="${p.sage}" ${strokeAttr}/>
            <circle cx="100" cy="49" r="4.8" fill="${p.cream}" ${strokeAttr}/>
        `;
    } else if (outfit === 'raincoat') {
        torsoMarkup = `
            <path d="M 80 110 L 120 110 L 124 149 L 76 149 Z" fill="#EAB308" ${strokeAttr}/>
            <line x1="100" y1="110" x2="100" y2="149" stroke="#A16207" stroke-width="1.5"/>
        `;
        headAccessory = `
            <path d="M 64 68 Q 100 46 136 68 L 138 75 Q 100 68 62 75 Z" fill="#EAB308" ${strokeAttr}/>
        `;
    } else if (outfit === 'summer') {
        headAccessory = `
            <path d="M 66 71 Q 100 66 134 71 L 134 77 Q 100 72 66 77 Z" fill="${p.cream}" ${strokeAttr}/>
            <path d="M 76 74 Q 100 79 124 74" fill="${p.accent}" opacity="0.85"/>
            <rect x="77" y="82" width="18" height="10" rx="3" fill="${p.dark}"/>
            <rect x="105" y="82" width="18" height="10" rx="3" fill="${p.dark}"/>
            <line x1="95" y1="86" x2="105" y2="86" stroke="${p.dark}" stroke-width="2"/>
        `;
    }

    let eyesMarkup = `
        <circle cx="86" cy="87" r="4" fill="${p.dark}"/>
        <circle cx="84.7" cy="85.7" r="1.3" fill="#FFFFFF"/>
        <circle cx="114" cy="87" r="4" fill="${p.dark}"/>
        <circle cx="112.7" cy="85.7" r="1.3" fill="#FFFFFF"/>
    `;
    let mouthMarkup = `
        <path d="M 94 100 Q 100 105 106 100" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>
    `;

    if (outfit === 'summer') {
        eyesMarkup = '';
    } else if (actKey === 'welcome' || actKey === 'streak' || actKey === 'trophies' || actKey === 'eating' || actKey === 'warmup') {
        eyesMarkup = `
            <path d="M 81 88 Q 86 82 91 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>
            <path d="M 109 88 Q 114 82 119 88" fill="none" stroke="${p.dark}" stroke-width="2.3" stroke-linecap="round"/>
        `;
    } else if (actKey === 'bedtime') {
        eyesMarkup = `
            <path d="M 81 88 Q 86 92 91 88" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M 109 88 Q 114 92 119 88" fill="none" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>
        `;
        mouthMarkup = `<circle cx="100" cy="102" r="2.6" fill="${p.dark}"/>`;
    } else if (actKey === 'tired') {
        eyesMarkup = `
            <circle cx="86" cy="88" r="3.4" fill="${p.dark}"/>
            <line x1="81" y1="84" x2="91" y2="85" stroke="${p.furDark}" stroke-width="2"/>
            <circle cx="114" cy="88" r="3.4" fill="${p.dark}"/>
            <line x1="109" y1="85" x2="119" y2="84" stroke="${p.furDark}" stroke-width="2"/>
        `;
        mouthMarkup = `<path d="M 94 103 Q 100 100 106 103" fill="none" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>`;
    }

    const leftArm = `
        <g class="anim-arm-l">
            <path d="M 83 114 L 71 128 L 81 135" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="82" cy="135" r="4.6" fill="${p.cream}" ${strokeAttr}/>
        </g>
    `;

    let rightArm = `
        <g class="anim-arm-r">
            <path d="M 117 114 L 129 128 L 119 135" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="118" cy="135" r="4.6" fill="${p.cream}" ${strokeAttr}/>
        </g>
    `;

    if (actKey === 'welcome') {
        rightArm = `
            <g class="anim-wave-arm">
                <path d="M 117 114 L 133 96" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round"/>
                <circle cx="134" cy="94" r="4.8" fill="${p.cream}" ${strokeAttr}/>
            </g>
        `;
    } else if (actKey === 'warmup') {
        rightArm = `
            <g class="anim-stretch-arm">
                <path d="M 117 114 Q 134 94 112 72" fill="none" stroke="${p.fur}" stroke-width="7.2" stroke-linecap="round"/>
                <circle cx="110" cy="70" r="4.8" fill="${p.cream}" ${strokeAttr}/>
            </g>
        `;
    }

    let stateExtras = '';
    if (actKey === 'bedtime') {
        stateExtras = `
            <text x="134" y="62" fill="${p.accent}" font-size="11" font-weight="800" class="fx-float-1">Z</text>
            <text x="144" y="50" fill="${p.accent}" font-size="9" font-weight="800" class="fx-float-2">z</text>
        `;
    } else if (actKey === 'exhausted') {
        stateExtras = `
            <path d="M 136 74 Q 139 80 136 83 Q 133 80 136 74 Z" fill="#60A5FA" class="fx-float-1"/>
        `;
    } else if (actKey === 'hydrating') {
        stateExtras = `
            <rect x="131" y="102" width="10" height="18" rx="3" fill="#38BDF8" ${strokeAttr}/>
            <rect x="133" y="98" width="6" height="4" rx="1" fill="${p.dark}"/>
        `;
    }

    return `
        <g class="${act.animClass} ${windClass}" ${stickerFilter}>
            <ellipse cx="100" cy="180" rx="26" ry="4.8" fill="#000000" class="anim-shadow"/>

            <!-- Cola esponjosa D1 -->
            <g class="anim-tail">
                <path d="M 115 146 Q 152 146 150 112 Q 148 92 133 94 Q 118 98 113 134 Z" fill="${p.fur}" ${strokeAttr}/>
                <path d="M 150 112 Q 148 92 133 94 Q 129 104 140 114 Z" fill="${p.cream}"/>
            </g>

            <!-- Piernitas y zapatillas -->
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

            <!-- Cuerpo y cabeza estilizada -->
            <g class="anim-body">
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

                    <!-- Silueta facial estilizada -->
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

// =========================================================
// PAISAJES EXTERIORES MINIMALISTAS Y SUAVES
// =========================================================
function buildOutdoorLandscape(p, t) {
    const loc = state.location;
    const isFast = state.activity === 'running' || state.activity === 'cycling';
    const speedClass = isFast ? 'parallax-fast' : (state.activity === 'walking' ? 'parallax-slow' : '');
    const winLight = t.isNight ? '#F8F1DC' : '#FFFFFF';

    const clouds = `
        <g opacity="${t.isNight ? '0.12' : '0.65'}">
            <path d="M 36 62 Q 44 50 58 54 Q 68 48 76 58 Q 84 60 80 66 L 34 66 Q 30 64 36 62 Z" fill="#FFFFFF"/>
            <path d="M 205 74 Q 212 65 224 68 Q 232 63 238 71 Q 244 73 240 78 L 203 78 Q 200 76 205 74 Z" fill="#FFFFFF"/>
        </g>
    `;

    let horizonDetail = '';
    if (loc === 'rural') {
        horizonDetail = `
            <circle cx="54" cy="146" r="11" fill="${t.hillBack}"/>
            <circle cx="65" cy="149" r="8" fill="${t.hillBack}"/>
            <circle cx="264" cy="147" r="10" fill="${t.hillBack}"/>
        `;
    } else if (loc === 'suburb') {
        horizonDetail = `
            <g opacity="0.75">
                <path d="M 38 156 L 38 142 L 50 133 L 62 142 L 62 156 Z" fill="${t.hillBack}"/>
                <circle cx="46" cy="146" r="2" fill="${winLight}" opacity="0.8"/>
                <path d="M 248 155 L 248 143 L 258 135 L 268 143 L 268 155 Z" fill="${t.hillBack}"/>
                <circle cx="255" cy="146" r="2" fill="${winLight}" opacity="0.8"/>
            </g>
        `;
    } else if (loc === 'urban') {
        horizonDetail = `
            <g opacity="0.55">
                <rect x="30" y="124" width="18" height="36" rx="2" fill="${t.hillBack}"/>
                <rect x="52" y="134" width="14" height="26" rx="2" fill="${t.hillBack}"/>
                <circle cx="39" cy="133" r="1.5" fill="${winLight}"/>
                <circle cx="39" cy="141" r="1.5" fill="${winLight}"/>
                <rect x="246" y="120" width="20" height="40" rx="2" fill="${t.hillBack}"/>
                <rect x="270" y="132" width="15" height="28" rx="2" fill="${t.hillBack}"/>
                <circle cx="256" cy="130" r="1.5" fill="${winLight}"/>
                <circle cx="256" cy="138" r="1.5" fill="${winLight}"/>
            </g>
        `;
    } else if (loc === 'park') {
        horizonDetail = `
            <g opacity="0.85">
                <circle cx="44" cy="144" r="15" fill="${t.hillBack}"/>
                <circle cx="62" cy="148" r="12" fill="${t.hillBack}"/>
                <circle cx="254" cy="143" r="16" fill="${t.hillBack}"/>
                <circle cx="274" cy="148" r="11" fill="${t.hillBack}"/>
            </g>
        `;
    } else if (loc === 'coastal') {
        horizonDetail = `
            <path d="M 0 152 Q 160 148 320 152 L 320 172 L 0 172 Z" fill="#5D9AA6" opacity="0.55"/>
            <path d="M 38 158 Q 56 155 74 158" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
            <path d="M 226 160 Q 246 157 266 160" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
        `;
    }

    return `
        <g class="${speedClass}">
            ${clouds}
            <g transform="translate(320, 0)">${clouds}</g>
        </g>

        <g class="${speedClass}">
            ${horizonDetail}
            <g transform="translate(320, 0)">${horizonDetail}</g>
        </g>

        <path d="M 0 158 Q 85 144 170 155 Q 250 164 320 152 L 320 230 L 0 230 Z" fill="${t.hillBack}"/>
        <path d="M 0 171 Q 155 157 320 172" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="${t.isNight ? '0.16' : '0.32'}"/>
        <path d="M 0 172 Q 155 158 320 173 L 320 230 L 0 230 Z" fill="${t.hillFront}"/>
    `;
}

// =========================================================
// ESCENA INTERIOR DE CASA (VENTANA CON CLIMA + CALENDARIO DINÁMICO)
// =========================================================
function buildIndoorSceneSVG(p, t, celestialMarkup, starsMarkup) {
    const now = new Date();
    const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    const monthLabel = months[now.getMonth()];
    const dayNum = now.getDate();

    const wallColor = t.isNight ? '#243834' : '#EDE8DC';
    const floorColor = t.isNight ? '#332922' : '#C9B393';
    const trimColor = t.isNight ? '#192825' : '#D9D1C1';

    let shelfItems = `
        <rect x="242" y="68" width="6" height="16" rx="1" fill="${p.sage}"/>
        <rect x="249" y="70" width="6" height="14" rx="1" fill="${p.fur}"/>
    `;
    if (state.streak >= 3) {
        shelfItems += `
            <g>
                <rect x="210" y="34" width="24" height="30" rx="3" fill="#FFFFFF" stroke="${p.accent}" stroke-width="2"/>
                <line x1="215" y1="42" x2="229" y2="42" stroke="${p.dark}" stroke-width="1.5"/>
                <line x1="215" y1="47" x2="226" y2="47" stroke="${p.sageLight}" stroke-width="1.5"/>
                <circle cx="222" cy="56" r="3.5" fill="${p.accent}"/>
            </g>
        `;
    }
    if (state.streak >= 7) {
        shelfItems += `
            <g>
                <path d="M 264 71 L 274 71 L 272 79 Q 269 81 266 79 Z" fill="${p.accent}"/>
                <rect x="268" y="79" width="2" height="4" fill="${p.accent}"/>
                <rect x="265" y="82" width="8" height="2" rx="1" fill="${p.dark}"/>
            </g>
        `;
    }

    let roomProps = '';
    if (state.activity === 'tired') {
        roomProps = `
            <g>
                <rect x="228" y="144" width="64" height="6" rx="2" fill="#8C6239"/>
                <rect x="236" y="150" width="5" height="44" fill="#6E4B2A"/>
                <rect x="279" y="150" width="5" height="44" fill="#6E4B2A"/>
                <circle cx="246" cy="135" r="8" fill="${p.fur}" stroke="${p.dark}" stroke-width="1.5"/>
                <circle cx="246" cy="135" r="5.5" fill="#FFFFFF"/>
                <path d="M 246 135 L 246 132 M 246 135 L 249 135" stroke="${p.dark}" stroke-width="1.3" stroke-linecap="round"/>
                <rect x="264" y="133" width="13" height="11" rx="2" fill="#FFFFFF"/>
                <path d="M 277 135 Q 281 135 281 139 Q 281 142 277 142" fill="none" stroke="#FFFFFF" stroke-width="2"/>
                <path d="M 268 128 Q 270 123 268 119" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7" class="fx-float-1"/>
            </g>
        `;
    } else if (state.activity === 'eating') {
        roomProps = `
            <g>
                <rect x="226" y="148" width="68" height="6" rx="2" fill="#8C6239"/>
                <rect x="236" y="154" width="5" height="40" fill="#6E4B2A"/>
                <rect x="279" y="154" width="5" height="40" fill="#6E4B2A"/>
                <path d="M 246 136 L 274 136 Q 272 148 260 148 Q 248 148 246 136 Z" fill="${p.sage}"/>
                <circle cx="255" cy="135" r="4" fill="#65A30D"/>
                <circle cx="264" cy="135" r="4" fill="${p.accent2}"/>
            </g>
        `;
    } else if (state.activity === 'bedtime') {
        roomProps = `
            <g>
                <rect x="218" y="142" width="84" height="32" rx="4" fill="${p.sage}"/>
                <rect x="218" y="142" width="84" height="12" rx="3" fill="${p.cream}"/>
                <rect x="274" y="134" width="22" height="10" rx="4" fill="#FFFFFF"/>
                <rect x="296" y="122" width="6" height="58" rx="2" fill="#6E4B2A"/>
                <rect x="216" y="156" width="6" height="24" rx="2" fill="#6E4B2A"/>
            </g>
        `;
    } else if (state.activity === 'indoor') {
        roomProps = `
            <g>
                <ellipse cx="160" cy="196" rx="64" ry="8" fill="${p.sage}" opacity="0.85"/>
                <rect x="242" y="178" width="24" height="4" rx="2" fill="${p.dark}"/>
                <rect x="239" y="174" width="5" height="12" rx="1.5" fill="${p.sage}"/>
                <rect x="264" y="174" width="5" height="12" rx="1.5" fill="${p.sage}"/>
            </g>
        `;
    }

    return `
        <defs>
            <linearGradient id="winSkyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${t.skyTop}"/>
                <stop offset="100%" stop-color="${t.skyBot}"/>
            </linearGradient>
            <clipPath id="windowClip">
                <rect x="28" y="32" width="96" height="84" rx="6"/>
            </clipPath>
        </defs>

        <rect width="320" height="184" fill="${wallColor}"/>
        <rect y="178" width="320" height="6" fill="${trimColor}"/>
        <rect y="184" width="320" height="46" fill="${floorColor}"/>

        <g clip-path="url(#windowClip)">
            <rect x="28" y="32" width="96" height="84" fill="url(#winSkyGrad)"/>
            <g transform="translate(-145, 6) scale(0.85)">
                ${starsMarkup}
                ${celestialMarkup}
            </g>
            <g transform="translate(-25, 10) scale(0.55)">
                ${buildWeatherParticles(true)}
            </g>
            <path d="M 28 104 Q 76 96 124 104 L 124 116 L 28 116 Z" fill="${t.hillFront}"/>
        </g>
        <rect x="28" y="32" width="96" height="84" rx="6" fill="none" stroke="#8C6239" stroke-width="4.5"/>
        <line x1="76" y1="32" x2="76" y2="116" stroke="#8C6239" stroke-width="3"/>
        <line x1="28" y1="74" x2="124" y2="74" stroke="#8C6239" stroke-width="3"/>
        <rect x="23" y="115" width="106" height="5" rx="2" fill="#6E4B2A"/>

        <polygon points="38,115 48,115 46,106 40,106" fill="${p.fur}"/>
        <circle cx="43" cy="102" r="5" fill="${p.sage}"/>

        <g transform="translate(244, 28)">
            <rect width="42" height="44" rx="5" fill="#FFFFFF" stroke="${trimColor}" stroke-width="1.5"/>
            <path d="M 0 5 Q 0 0 5 0 L 37 0 Q 42 0 42 5 L 42 13 L 0 13 Z" fill="${p.fur}"/>
            <text x="21" y="9.5" text-anchor="middle" fill="#FFFFFF" font-size="6.5" font-weight="800" letter-spacing="0.8">${monthLabel}</text>
            <text x="21" y="33" text-anchor="middle" fill="${p.dark}" font-size="17" font-weight="800">${dayNum}</text>
        </g>

        <rect x="236" y="84" width="56" height="4.5" rx="2" fill="#8C6239"/>
        ${shelfItems}

        ${roomProps}

        <g transform="translate(60, 22)">
            ${buildFoxD1()}
        </g>
    `;
}

// =========================================================
// SALA DE TROFEOS REDISEÑADA (CON TROFEO BICICLETA DORADA)
// =========================================================
function buildTrophyRoomSVG(p) {
    const has3 = state.streak >= 3;
    const has7 = state.streak >= 7;
    const has30 = state.streak >= 30;

    return `
        <defs>
            <linearGradient id="trophyWall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#10241F"/>
                <stop offset="100%" stop-color="#1B3A32"/>
            </linearGradient>
            <radialGradient id="centerGlow" cx="50%" cy="55%" r="48%">
                <stop offset="0%" stop-color="#C6A463" stop-opacity="0.22"/>
                <stop offset="100%" stop-color="#132A24" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <rect width="320" height="184" fill="url(#trophyWall)"/>
        <rect width="320" height="184" fill="url(#centerGlow)"/>

        <!-- Molduras editoriales -->
        <rect x="10" y="10" width="300" height="168" rx="12" fill="none" stroke="#C6A463" stroke-opacity="0.22" stroke-width="1.2"/>
        <path d="M 106 184 L 106 86 Q 160 44 214 86 L 214 184 Z" fill="#23493F" opacity="0.55" stroke="#C6A463" stroke-opacity="0.3" stroke-width="1"/>

        <!-- Piso de madera y alfombra de honor -->
        <rect y="184" width="320" height="46" fill="#27473E"/>
        <path d="M 96 184 L 224 184 L 244 222 L 76 222 Z" fill="${p.fur}" opacity="0.85"/>
        <path d="M 102 186 L 218 186 L 235 218 L 85 218 Z" fill="none" stroke="#C6A463" stroke-width="1.2" stroke-dasharray="4 3"/>

        <!-- Cartel superior -->
        <rect x="86" y="14" width="148" height="18" rx="9" fill="#0D1E19" stroke="#C6A463" stroke-width="1"/>
        <text x="160" y="25.5" text-anchor="middle" fill="#C6A463" font-size="7.5" font-weight="800" letter-spacing="1.4">VITRINA · RACHA ${state.streak} DÍAS</text>

        <!-- VITRINA IZQUIERDA (Diplomas y Medallas) -->
        <g transform="translate(16, 40)">
            <rect width="78" height="128" rx="6" fill="#162F28" stroke="#C6A463" stroke-opacity="0.45" stroke-width="1.5"/>
            <rect x="4" y="64" width="70" height="4" rx="1" fill="#8C6239"/>
            <rect x="4" y="122" width="70" height="6" rx="2" fill="#6E4B2A"/>

            <!-- Diploma 3D -->
            <g opacity="${has3 ? '1' : '0.24'}">
                <rect x="11" y="14" width="26" height="36" rx="3" fill="#F6F5F0" stroke="#C6A463" stroke-width="1.8"/>
                <line x1="16" y1="22" x2="32" y2="22" stroke="#132A24" stroke-width="1.6"/>
                <line x1="16" y1="27" x2="29" y2="27" stroke="#7A9A90" stroke-width="1.4"/>
                <circle cx="24" cy="40" r="4.2" fill="#C2644F"/>
                <rect x="15" y="53" width="18" height="8" rx="2" fill="#0D1E19"/>
                <text x="24" y="59" text-anchor="middle" fill="#C6A463" font-size="5.2" font-weight="800">3 DÍAS</text>
            </g>

            <!-- Medalla 7D -->
            <g opacity="${has7 ? '1' : '0.24'}">
                <polygon points="52,12 58,12 61,28 55,32 49,28" fill="#C2644F"/>
                <circle cx="55" cy="36" r="10" fill="#FBBF24" stroke="#F59E0B" stroke-width="1.5"/>
                <polygon points="55,30 57,34 61,34 58,37 59,41 55,38 51,41 52,37 49,34 53,34" fill="#FFFBEB"/>
                <rect x="46" y="53" width="18" height="8" rx="2" fill="#0D1E19"/>
                <text x="55" y="59" text-anchor="middle" fill="#C6A463" font-size="5.2" font-weight="800">7 DÍAS</text>
            </g>

            <!-- Estante inferior: libros y plantita -->
            <rect x="12" y="96" width="7" height="26" rx="1" fill="${p.sage}"/>
            <rect x="20" y="99" width="7" height="23" rx="1" fill="${p.fur}"/>
            <rect x="28" y="94" width="7" height="28" rx="1" fill="#C6A463"/>
            <polygon points="50,122 64,122 61,108 53,108" fill="${p.fur}"/>
            <circle cx="57" cy="102" r="7" fill="#4D7C6F"/>
        </g>

        <!-- VITRINA DERECHA (Copas + Trofeo Bicicleta Dorada) -->
        <g transform="translate(226, 40)">
            <rect width="78" height="128" rx="6" fill="#162F28" stroke="#C6A463" stroke-opacity="0.45" stroke-width="1.5"/>
            <rect x="4" y="64" width="70" height="4" rx="1" fill="#8C6239"/>
            <rect x="4" y="122" width="70" height="6" rx="2" fill="#6E4B2A"/>

            <!-- Copa Semanal -->
            <g opacity="${has7 ? '1' : '0.24'}">
                <path d="M 14 26 L 32 26 L 29 41 Q 23 46 17 41 Z" fill="#FBBF24"/>
                <rect x="21" y="43" width="4" height="6" fill="#F59E0B"/>
                <rect x="15" y="49" width="16" height="3.5" rx="1" fill="#F6F5F0"/>
                <rect x="14" y="54" width="18" height="8" rx="2" fill="#0D1E19"/>
                <text x="23" y="60" text-anchor="middle" fill="#C6A463" font-size="5" font-weight="800">META 7D</text>
            </g>

            <!-- Trofeo Maestro 30D -->
            <g opacity="${has30 ? '1' : '0.24'}">
                <path d="M 44 20 L 66 20 L 62 40 Q 55 46 48 40 Z" fill="#C6A463"/>
                <polygon points="55,8 57.5,13.5 63.5,13.5 58.5,17 60.5,22.5 55,19 49.5,22.5 51.5,17 46.5,13.5 52.5,13.5" fill="#FDE047" class="fx-trophy-star"/>
                <rect x="53" y="42" width="4" height="7" fill="#C6A463"/>
                <rect x="46" y="49" width="18" height="3.5" rx="1" fill="#F6F5F0"/>
                <rect x="45" y="54" width="20" height="8" rx="2" fill="#0D1E19"/>
                <text x="55" y="60" text-anchor="middle" fill="#FDE047" font-size="5" font-weight="800">30 DÍAS</text>
            </g>

            <!-- Estante inferior: Trofeo Bicicleta Dorada -->
            <g opacity="${has7 || state.activity === 'cycling' ? '1' : '0.3'}">
                <circle cx="24" cy="107" r="7" fill="none" stroke="#FBBF24" stroke-width="2"/>
                <circle cx="52" cy="107" r="7" fill="none" stroke="#FBBF24" stroke-width="2"/>
                <polyline points="24,107 34,97 46,97 52,107" fill="none" stroke="#FDE047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="34" y1="97" x2="38" y2="107" stroke="#FDE047" stroke-width="2"/>
                <rect x="18" y="114" width="40" height="6" rx="2" fill="#0D1E19"/>
                <text x="38" y="118.5" text-anchor="middle" fill="#FDE047" font-size="4.6" font-weight="800">RUTA BICI</text>
            </g>
        </g>

        <!-- Zorro D1 en el centro -->
        <g transform="translate(60, 22)">
            ${buildFoxD1()}
        </g>
    `;
}

// =========================================================
// GENERADOR DE ESCENA COMPLETA (320x230)
// =========================================================
function buildSceneSVG() {
    const p = palettes[state.palette];
    const t = timeConfigs[state.time];
    const act = activityConfigs[state.activity];

    if (state.activity === 'trophies') {
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" class="w-full h-full">${buildTrophyRoomSVG(p)}</svg>`;
    }

    let celestialMarkup = '';
    if (t.celestial === 'full_moon') {
        celestialMarkup = `
            <circle cx="242" cy="34" r="24" fill="#F8F1DC" opacity="0.16"/>
            <circle cx="242" cy="34" r="15" fill="#F8F1DC"/>
            <circle cx="238" cy="30" r="2.5" fill="#DFD2B0" opacity="0.6"/>
            <circle cx="246" cy="37" r="1.8" fill="#DFD2B0" opacity="0.5"/>
        `;
    } else if (t.celestial === 'crescent_low') {
        celestialMarkup = `
            <circle cx="248" cy="54" r="14" fill="#E6D7B3"/>
            <circle cx="254" cy="50" r="12" fill="${t.skyTop}"/>
        `;
    } else if (t.celestial === 'sun_high') {
        celestialMarkup = `
            <circle cx="252" cy="40" r="24" fill="#FDE047" opacity="0.25"/>
            <circle cx="252" cy="40" r="15" fill="#FBBF24"/>
        `;
    } else if (t.celestial === 'sun_mid' || t.celestial === 'sun_low' || t.celestial === 'sun_setting') {
        const sunY = t.celestial === 'sun_mid' ? 52 : (t.celestial === 'sun_low' ? 76 : 86);
        celestialMarkup = `
            <circle cx="254" cy="${sunY}" r="25" fill="${p.cream}" opacity="0.5"/>
            <circle cx="254" cy="${sunY}" r="16" fill="${p.accent2}"/>
        `;
    }

    const starsMarkup = t.stars ? `
        <g fill="#F8F1DC">
            <circle cx="46" cy="32" r="1.6" class="fx-star"/>
            <circle cx="110" cy="24" r="1.3" class="fx-star"/>
            <circle cx="176" cy="38" r="1.8" class="fx-star"/>
            <circle cx="292" cy="52" r="1.4" class="fx-star"/>
        </g>
    ` : '';

    if (act.indoor) {
        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" class="w-full h-full">
                ${buildIndoorSceneSVG(p, t, celestialMarkup, starsMarkup)}
            </svg>
        `;
    }

    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 230" class="w-full h-full">
            <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${t.skyTop}"/>
                    <stop offset="100%" stop-color="${t.skyBot}"/>
                </linearGradient>
            </defs>
            <rect width="320" height="230" fill="url(#skyGrad)"/>
            ${starsMarkup}
            ${celestialMarkup}
            ${buildOutdoorLandscape(p, t)}
            ${buildWeatherParticles(false)}
            <g transform="translate(60, 22)">
                ${buildFoxD1()}
            </g>
        </svg>
    `;
}


export const FOX_ENVIRONMENTS = locationConfigs;
export const FOX_ACTIVITY_CONFIGS = activityConfigs;
export const FOX_TIME_CONFIGS = timeConfigs;

export function foxTimeOfDay(date = new Date()) {
  const hour = date.getHours();
  if (hour < 4) return 'midnight';
  if (hour < 7) return 'dawn';
  if (hour < 11) return 'sunrise';
  if (hour < 15) return 'noon';
  if (hour < 19) return 'afternoon';
  if (hour < 21) return 'sunset';
  return 'midnight';
}

export function foxWeatherFromCode(code) {
  if (code === 0) return 'clear';
  if ([1, 2, 3, 45, 48].includes(code)) return 'cloudy';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rainy';
  if ([95, 96, 99].includes(code)) return 'storm';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'cold';
  return 'temperate';
}

export function foxOutfitForWeather(weather) {
  return weatherConfigs[weather]?.autoOutfit || 'sporty';
}

function configureFoxState(input = {}) {
  const weather = weatherConfigs[input.weather] ? input.weather : 'temperate';
  const time = timeConfigs[input.time] ? input.time : foxTimeOfDay();
  const activity = activityConfigs[input.activity] ? input.activity : 'welcome';
  const location = locationConfigs[input.location] ? input.location : 'park';
  const streak = Number(input.streak);
  state = {
    activity,
    streak: Number.isFinite(streak) ? Math.max(0, streak) : 0,
    location,
    outfit: foxOutfitForWeather(weather),
    autoOutfit: true,
    time,
    weather,
    strokeMode: 'none',
    palette: 'editorial',
    viewMode: 'scene',
  };
  return state;
}

export function renderFoxAvatar(input = {}) {
  configureFoxState(input);
  const label = FOX_ACTIVITY_CONFIGS[state.activity]?.label || 'acompa?ante';
  return `<svg viewBox="20 20 160 175" class="fox-avatar-svg" role="img" aria-label="Zorro, ${label}">${buildFoxD1()}</svg>`;
}

export function renderFoxHero(input = {}) {
  configureFoxState({ ...input, activity: 'welcome' });
  const time = timeConfigs[state.time];
  const isFullMoon = time.celestial === 'full_moon';
  const orbY = isFullMoon ? 42 : 76;
  const orbFill = isFullMoon ? '#F8F1DC' : '#C6A463';
  return {
    background: time.heroBg,
    backgroundSvg: `
      <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" class="fox-hero-background" aria-hidden="true">
        <ellipse cx="560" cy="140" rx="220" ry="72" transform="rotate(-24 560 140)" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>
        <ellipse cx="560" cy="140" rx="185" ry="56" transform="rotate(-24 560 140)" fill="none" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1.2"/>
        <circle cx="650" cy="${orbY}" r="48" fill="${orbFill}" opacity="0.92"/>
        ${time.stars ? `
          <polygon points="725,36 728,44 736,47 728,50 725,58 722,50 714,47 722,44" fill="#F8F1DC" opacity="0.85"/>
          <circle cx="480" cy="48" r="2.2" fill="#F8F1DC" opacity="0.7"/>
        ` : ''}
        <path d="M 340 300 Q 520 155 800 215 L 800 300 Z" fill="#2E594D" opacity="0.85"/>
        ${buildWeatherParticles(false)}
      </svg>`,
    characterSvg: `<svg viewBox="30 25 140 165" class="fox-hero-character" role="img" aria-label="Zorro saludando">${buildFoxD1({ activity: 'welcome' })}</svg>`,
  };
}

export function renderFoxScene(input = {}) {
  configureFoxState(input);
  return buildSceneSVG();
}
