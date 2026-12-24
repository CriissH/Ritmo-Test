import { Map as MapLibreMap, NavigationControl, LngLatBounds, setWorkerUrl } from 'maplibre-gl';
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import './foxlab-map.css';
import {
  calculateCardioAutoSplits,
  calculateHeadingEndpoint,
  calculateRouteCumulativeDistancesKm,
  calculateRouteDistanceRemainingMeters,
  clampRouteProgressKm,
  formatDistanceToTurn,
  getLocationMapZoom,
  normalizeHeadingDegrees,
  sliceCardioRouteByDistance,
} from './physical-calculations.js';
import { classifyCardioSceneEnvironment } from './cardio-scene-environment.js';

setWorkerUrl(mapLibreWorkerUrl);

export const FOXLAB_MAP_PALETTES = {
  day: {
    background: '#F6F5F0',
    greenSoft: '#DCEAD5',
    park: '#C4DFBC',
    parkBorder: '#9EC294',
    water: '#92CAE0',
    waterway: '#86C2DA',
    waterCasing: '#6CA8C2',
    waterLabel: '#256078',
    building: '#EAE6DB',
    roadMinor: '#FFFFFF',
    roadMajor: '#FFFFFF',
    roadCasing: '#D8D3C5',
    roadUnpaved: '#E8D9C0',
    roadUnpavedCasing: '#C9B596',
    motorway: '#F6E4C1',
    motorwayCasing: '#D4B682',
    path: '#6E9E88',
    rail: '#7A7465',
    railAbandoned: '#A89F8D',
    railDash: '#F6F5F0',
    textPrimary: '#264E43',
    textHalo: '#F6F5F0',
    routeDone: '#C2644F',
    routeRemaining: '#2E6F4E',
    routeGlow: '#F6F5F0',
  },
  night: {
    background: '#0B1613',
    greenSoft: '#10241D',
    park: '#163329',
    parkBorder: '#244D3E',
    water: '#143A4E',
    waterway: '#194A63',
    waterCasing: '#2B6E8C',
    waterLabel: '#7CC4E0',
    building: '#11211C',
    roadMinor: '#213D35',
    roadMajor: '#2E5449',
    roadCasing: '#0E1C18',
    roadUnpaved: '#3B3429',
    roadUnpavedCasing: '#262119',
    motorway: '#7A6338',
    motorwayCasing: '#A6884E',
    path: '#4F9E84',
    rail: '#789087',
    railAbandoned: '#566962',
    railDash: '#0B1613',
    textPrimary: '#C5D8D1',
    textHalo: '#0B1613',
    routeDone: '#E07A5F',
    routeRemaining: '#5DB896',
    routeGlow: '#0B1613',
  },
};

export function createFoxLabMapStyle(mode = 'day') {
  const colors = FOXLAB_MAP_PALETTES[mode] || FOXLAB_MAP_PALETTES.day;
  return {
    version: 8,
    name: `FoxLab Nature & Rivers (${mode})`,
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
        attribution: '&copy; OpenFreeMap &copy; OpenStreetMap contributors',
      },
    },
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': colors.background },
      },
      {
        id: 'landcover-nature',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', 'class', 'wood', 'forest', 'grass', 'wetland', 'scrub'],
        paint: { 'fill-color': colors.greenSoft, 'fill-opacity': 0.85 },
      },
      {
        id: 'landuse-park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        filter: ['in', 'class', 'park', 'grass', 'wood', 'forest', 'recreation_ground', 'garden', 'village_green', 'cemetery', 'stadium', 'pitch', 'nature_reserve'],
        paint: { 'fill-color': colors.park, 'fill-opacity': 0.95 },
      },
      {
        id: 'landuse-park-outline',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        minzoom: 12,
        filter: ['in', 'class', 'park', 'recreation_ground', 'nature_reserve', 'wood', 'forest'],
        paint: { 'line-color': colors.parkBorder, 'line-width': 1.1, 'line-opacity': 0.75 },
      },
      {
        id: 'water-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': colors.waterCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1, 15, 2.2],
        },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: { 'fill-color': colors.water },
      },
      {
        id: 'waterway-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.waterCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, ['match', ['get', 'class'], 'river', 3.5, 1.8], 13, ['match', ['get', 'class'], 'river', 7.5, 3.8], 16, ['match', ['get', 'class'], 'river', 14, 7]],
        },
      },
      {
        id: 'waterway-fill',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.waterway,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, ['match', ['get', 'class'], 'river', 2.2, 1], 13, ['match', ['get', 'class'], 'river', 5.5, 2.4], 16, ['match', ['get', 'class'], 'river', 11, 5]],
        },
      },
      {
        id: 'building',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 14,
        paint: { 'fill-color': colors.building, 'fill-opacity': 0.72 },
      },
      {
        id: 'paths-cycleways',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', 'class', 'path', 'cycleway', 'footway'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.path,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.4, 16, 3.2],
          'line-dasharray': [2, 1.5],
        },
      },
      {
        id: 'rail-abandoned',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: ['all', ['==', 'class', 'rail'], ['in', 'service', 'spur', 'yard', 'siding']],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': colors.railAbandoned,
          'line-opacity': 0.72,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.0, 15, 1.6, 17, 2.2],
          'line-dasharray': [1.5, 2.5],
        },
      },
      {
        id: 'rail-base',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 11,
        filter: ['all', ['==', 'class', 'rail'], ['!in', 'service', 'spur', 'yard', 'siding']],
        layout: { 'line-join': 'round', 'line-cap': 'butt' },
        paint: {
          'line-color': colors.rail,
          'line-opacity': 0.85,
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.9, 14, 1.3, 17, 1.8],
        },
      },
      {
        id: 'rail-ties',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: ['all', ['==', 'class', 'rail'], ['!in', 'service', 'spur', 'yard', 'siding']],
        layout: { 'line-join': 'round', 'line-cap': 'butt' },
        paint: {
          'line-color': colors.rail,
          'line-opacity': 0.75,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 3.2, 14, 4.4, 17, 5.6],
          'line-dasharray': [0.35, 3.2],
        },
      },
      {
        id: 'roads-minor-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: ['all', ['in', 'class', 'minor', 'service'], ['!=', 'surface', 'unpaved']],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.roadCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.0, 15, 4.2, 18, 12],
        },
      },
      {
        id: 'roads-minor-fill',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 12,
        filter: ['all', ['in', 'class', 'minor', 'service'], ['!=', 'surface', 'unpaved']],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.roadMinor,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 0.5, 15, 2.8, 18, 9.5],
        },
      },
      {
        id: 'roads-unpaved-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 10,
        filter: [
          'any',
          ['==', 'class', 'track'],
          [
            'all',
            ['in', 'class', 'minor', 'service', 'tertiary', 'secondary', 'primary'],
            ['==', 'surface', 'unpaved'],
          ],
        ],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.roadUnpavedCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.0, 14, 4.2, 18, 11.5],
        },
      },
      {
        id: 'roads-unpaved-fill',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 10,
        filter: [
          'any',
          ['==', 'class', 'track'],
          [
            'all',
            ['in', 'class', 'minor', 'service', 'tertiary', 'secondary', 'primary'],
            ['==', 'surface', 'unpaved'],
          ],
        ],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.roadUnpaved,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.6, 14, 2.8, 18, 9.0],
          'line-dasharray': [2.2, 1.2],
        },
      },
      {
        id: 'roads-major-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['all', ['in', 'class', 'tertiary', 'secondary', 'primary'], ['!=', 'surface', 'unpaved']],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.roadCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.2, 14, 6.2, 17, 15],
        },
      },
      {
        id: 'roads-major-fill',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['all', ['in', 'class', 'tertiary', 'secondary', 'primary'], ['!=', 'surface', 'unpaved']],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.roadMajor,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.7, 14, 4.4, 17, 12.2],
        },
      },
      {
        id: 'roads-motorway-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', 'class', 'trunk', 'motorway'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.motorwayCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.8, 12, 4.8, 16, 13.5],
        },
      },
      {
        id: 'roads-motorway-fill',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', 'class', 'trunk', 'motorway'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.motorway,
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.0, 12, 3.2, 16, 10.8],
        },
      },
      {
        id: 'water-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'water_name',
        minzoom: 11.5,
        layout: {
          'symbol-placement': 'line',
          'text-field': '{name:latin}',
          'text-font': ['Noto Sans Italic'],
          'text-size': 11.5,
          'text-letter-spacing': 0.08,
        },
        paint: {
          'text-color': colors.waterLabel,
          'text-halo-color': colors.textHalo,
          'text-halo-width': 2,
        },
      },
      {
        id: 'road-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        minzoom: 13.5,
        layout: {
          'symbol-placement': 'line',
          'text-field': '{name:latin}',
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
          'text-max-angle': 30,
        },
        paint: {
          'text-color': colors.textPrimary,
          'text-halo-color': colors.textHalo,
          'text-halo-width': 1.8,
        },
      },
      {
        id: 'place-villages',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 10,
        filter: ['in', 'class', 'village', 'hamlet', 'isolated_dwelling', 'suburb', 'neighbourhood'],
        layout: {
          'text-field': '{name:latin}',
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 10, 10.5, 13, 12.5, 15, 13.5],
          'text-max-width': 8,
        },
        paint: {
          'text-color': colors.textPrimary,
          'text-halo-color': colors.textHalo,
          'text-halo-width': 2.2,
        },
      },
      {
        id: 'place-towns',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 8,
        filter: ['in', 'class', 'city', 'town'],
        layout: {
          'text-field': '{name:latin}',
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 8, 12, 12, 15, 15, 17],
          'text-max-width': 8,
        },
        paint: {
          'text-color': colors.textPrimary,
          'text-halo-color': colors.textHalo,
          'text-halo-width': 2.4,
        },
      },
    ],
  };
}

const MAP_ROUTE_SOURCE_ID = 'foxlab-route-data';
const CARDIO_ROUTE_SOURCE_ID = 'cardio-detail-route-data';
const CARDIO_MARKER_SOURCE_ID = 'cardio-detail-marker-data';
const CARDIO_ROUTE_LAYER_ID = 'cardio-detail-route-lines';
const CARDIO_MARKER_LAYER_ID = 'cardio-detail-route-markers';
export const CARDIO_EFFORT_COLORS = { soft: '#73ad88', strong: '#d99b4e', peak: '#c2644f', warmup: '#81918a' };

const maps = { distance: null, routePlanner: null, immersive: null, cardioDetail: null };
const onewayArrowsVisible = { distance: false, routePlanner: false, immersive: false, cardioDetail: false };
const ONEWAY_ARROW_LAYER_IDS = ['foxlab-oneway-forward', 'foxlab-oneway-reverse'];
const mapRouteDisplays = new WeakMap();
const mapThemes = new WeakMap();
let activeTheme = 'day';
let routePlannerMapClickHandler = null;
let attachedRoutePlannerMapClickHandler = null;
let immersiveMapTracker = null;
let immersiveFollowLocation = true;
let distanceMapDisplay = {
  points: [],
  plannedPoints: [],
  markers: [],
  currentLocation: null,
  currentLocationAccuracy: null,
  title: 'El mapa aparece al iniciar un recorrido o elegirlo del historial.',
};
let routePlannerMapDisplay = { points: [], markers: [], title: 'Elegí puntos en este mapa para planificar tu ruta.' };
let immersiveMapView = 'full';
let immersiveDistanceMapSignature = '';
let cardioDetailData = null;
let cardioDetailEnvironmentHandler = null;
let cardioDetailEnvironmentLookupSignature = '';

const IMMERSIVE_MAP_ICONS = {
  partial: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 8h8M8 12h5M8 16h8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hidden: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A11 11 0 0 1 21 12a11.8 11.8 0 0 1-3.1 3.8M6.2 6.2A11.5 11.5 0 0 0 3 12a11 11 0 0 0 4.1 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function createActivityMap(containerId, { controls = true, interactive = true, zoom = 4, center = [-63.6161, -38.4161], pitch = 0 } = {}) {
  const map = new MapLibreMap({
    container: containerId,
    style: createFoxLabMapStyle(activeTheme),
    center,
    zoom,
    pitch,
    attributionControl: true,
    interactive,
  });
  mapThemes.set(map, activeTheme);
  mapRouteDisplays.set(map, { display: { points: [], plannedPoints: [], markers: [] }, fit: false });
  if (controls) map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  map.on('style.load', () => {
    ensureOnewayArrowLayers(map, activeTheme);
    ensureMapRouteLayers(map, activeTheme);
    const state = mapRouteDisplays.get(map);
    if (state) drawMapDisplay(map, state.display, { fit: state.fit, center: state.center, zoom: state.zoom });
  });
  return map;
}

function ensureOnewayArrowLayers(map, theme) {
  const name = Object.keys(maps).find((key) => maps[key] === map);
  if (!name || !map.getSource('openmaptiles')) return;
  const colors = FOXLAB_MAP_PALETTES[theme] || FOXLAB_MAP_PALETTES.day;
  const visibility = onewayArrowsVisible[name] ? 'visible' : 'none';
  const pavedRoads = ['all', ['in', 'class', 'minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'], ['!=', 'surface', 'unpaved']];
  const definitions = [
    { id: ONEWAY_ARROW_LAYER_IDS[0], arrow: '>', oneway: 1 },
    { id: ONEWAY_ARROW_LAYER_IDS[1], arrow: '<', oneway: -1 },
  ];
  for (const { id, arrow, oneway } of definitions) {
    if (map.getLayer(id)) continue;
    map.addLayer({
      id,
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 14.5,
      filter: [...pavedRoads, ['==', 'oneway', oneway]],
      layout: {
        visibility,
        'symbol-placement': 'line',
        'symbol-spacing': 70,
        'text-field': arrow,
        'text-font': ['Noto Sans Bold'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 14.5, 12, 18, 18],
        'text-keep-upright': false,
        'text-rotation-alignment': 'map',
        'text-padding': 2,
      },
      paint: {
        'text-color': colors.textPrimary,
        'text-halo-color': colors.textHalo,
        'text-halo-width': 1.4,
        'text-opacity': 0.95,
      },
    });
  }
}

export function setOnewayArrows(name, visible) {
  const show = Boolean(visible);
  if (onewayArrowsVisible[name] === show) return;
  onewayArrowsVisible[name] = show;
  const map = maps[name];
  if (!map) return;
  try {
    for (const id of ONEWAY_ARROW_LAYER_IDS) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', show ? 'visible' : 'none');
    }
  } catch {
    // El estilo todavía no cargó: la visibilidad se aplica en style.load.
  }
}

function ensureMapRouteLayers(map, theme) {
  const colors = FOXLAB_MAP_PALETTES[theme] || FOXLAB_MAP_PALETTES.day;
  if (!map.getSource(MAP_ROUTE_SOURCE_ID)) {
    map.addSource(MAP_ROUTE_SOURCE_ID, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  }
  const source = MAP_ROUTE_SOURCE_ID;
  const layers = [
    { id: 'foxlab-route-planned-glow', type: 'line', filter: ['==', ['get', 'kind'], 'planned'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeGlow, 'line-width': 8, 'line-opacity': 0.85 } },
    { id: 'foxlab-route-planned-line', type: 'line', filter: ['==', ['get', 'kind'], 'planned'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeRemaining, 'line-width': 4.5, 'line-opacity': 0.95, 'line-dasharray': [2, 1.6] } },
    { id: 'foxlab-route-planned-complete-glow', type: 'line', filter: ['==', ['get', 'kind'], 'planned-complete'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeGlow, 'line-width': 9.5, 'line-opacity': 0.95 } },
    { id: 'foxlab-route-planned-complete-line', type: 'line', filter: ['==', ['get', 'kind'], 'planned-complete'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeDone, 'line-width': 5.5 } },
    { id: 'foxlab-route-actual-glow', type: 'line', filter: ['==', ['get', 'kind'], 'actual'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeGlow, 'line-width': 9.5, 'line-opacity': 0.95 } },
    { id: 'foxlab-route-actual-line', type: 'line', filter: ['==', ['get', 'kind'], 'actual'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeDone, 'line-width': 5.5 } },
    { id: 'foxlab-route-heading-line-glow', type: 'line', filter: ['==', ['get', 'kind'], 'user-heading-line'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeGlow, 'line-width': 10, 'line-opacity': 0.9 } },
    { id: 'foxlab-route-heading-line', type: 'line', filter: ['==', ['get', 'kind'], 'user-heading-line'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colors.routeDone, 'line-width': 4.5 } },
    { id: 'foxlab-route-location-halo', type: 'circle', filter: ['==', ['get', 'kind'], 'user-location'], paint: { 'circle-color': '#1675D1', 'circle-opacity': 0.24, 'circle-radius': ['interpolate', ['linear'], ['coalesce', ['get', 'accuracy'], 50], 0, 12, 50, 16, 500, 28] } },
    { id: 'foxlab-route-markers', type: 'circle', filter: ['in', 'kind', 'planned-start', 'planned-end', 'actual-start', 'actual-end', 'stop', 'user-location'], paint: { 'circle-color': ['match', ['get', 'kind'], 'planned-start', colors.routeRemaining, 'planned-end', colors.routeRemaining, 'actual-start', '#164B42', 'actual-end', colors.routeDone, 'stop', '#2E6F4E', 'user-location', '#1675D1', '#164B42'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 4, 16, 6], 'circle-stroke-color': ['match', ['get', 'kind'], 'user-location', '#FFFFFF', colors.routeGlow], 'circle-stroke-width': ['match', ['get', 'kind'], 'user-location', 3, 2] } },
    { id: 'foxlab-route-stop-labels', type: 'symbol', filter: ['==', ['get', 'kind'], 'stop'], layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 10, 'text-offset': [0, 1.2], 'text-anchor': 'top' }, paint: { 'text-color': colors.textPrimary, 'text-halo-color': colors.textHalo, 'text-halo-width': 1.5 } },
    { id: 'foxlab-route-heading-tip', type: 'symbol', filter: ['==', ['get', 'kind'], 'user-heading-tip'], layout: { 'text-field': '▲', 'text-font': ['Noto Sans Bold'], 'text-size': 18, 'text-rotate': ['get', 'heading'], 'text-rotation-alignment': 'map', 'text-anchor': 'center', 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': colors.routeDone, 'text-halo-color': colors.routeGlow, 'text-halo-width': 2 } },
  ];
  for (const layer of layers) {
    if (!map.getLayer(layer.id)) map.addLayer({ ...layer, source });
  }
}

function createMapRouteGeoJson(display) {
  const features = [];
  const isValidPoint = (point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]);
  const asLngLat = ([latitude, longitude]) => [longitude, latitude];
  const addPoint = (point, kind, label = '', accuracy = null, heading = null) => {
    if (!isValidPoint(point)) return;
    features.push({
      type: 'Feature',
      properties: { kind, label, ...(Number.isFinite(accuracy) ? { accuracy } : {}), ...(Number.isFinite(heading) ? { heading: normalizeHeadingDegrees(heading) } : {}) },
      geometry: { type: 'Point', coordinates: asLngLat(point) },
    });
  };
  const plannedPoints = (display.plannedPoints || []).filter(isValidPoint);
  if (plannedPoints.length > 1) {
    const cumulativeDistances = calculateRouteCumulativeDistancesKm(plannedPoints);
    const routeLengthKm = cumulativeDistances[cumulativeDistances.length - 1];
    const progressKm = clampRouteProgressKm(display.plannedProgressKm, routeLengthKm);
    let completedPoints = [];
    let remainingPoints = plannedPoints;
    if (progressKm > 0) {
      let nextIndex = 1;
      completedPoints = [plannedPoints[0]];
      while (nextIndex < plannedPoints.length && cumulativeDistances[nextIndex] <= progressKm) {
        completedPoints.push(plannedPoints[nextIndex]);
        nextIndex += 1;
      }
      if (nextIndex < plannedPoints.length) {
        const previous = plannedPoints[nextIndex - 1];
        const next = plannedPoints[nextIndex];
        const segmentLengthKm = cumulativeDistances[nextIndex] - cumulativeDistances[nextIndex - 1];
        const ratio = segmentLengthKm > 0 ? (progressKm - cumulativeDistances[nextIndex - 1]) / segmentLengthKm : 0;
        const progressPoint = [previous[0] + (next[0] - previous[0]) * ratio, previous[1] + (next[1] - previous[1]) * ratio];
        completedPoints.push(progressPoint);
        remainingPoints = [progressPoint, ...plannedPoints.slice(nextIndex)];
      } else remainingPoints = [];
    }
    for (const [kind, points] of [['planned-complete', completedPoints], ['planned', remainingPoints]]) {
      if (points.length > 1) features.push({ type: 'Feature', properties: { kind }, geometry: { type: 'LineString', coordinates: points.map(asLngLat) } });
    }
    addPoint(plannedPoints[0], 'planned-start');
    addPoint(plannedPoints[plannedPoints.length - 1], 'planned-end');
  }
  const segments = [];
  for (const point of display.points || []) {
    if (point === null) {
      if (segments[segments.length - 1]?.length) segments.push([]);
    } else if (isValidPoint(point)) {
      if (!segments.length) segments.push([]);
      segments[segments.length - 1].push(point);
    }
  }
  const validSegments = segments.filter((segment) => segment.length);
  validSegments.filter((segment) => segment.length > 1).forEach((segment) => features.push({
    type: 'Feature', properties: { kind: 'actual' }, geometry: { type: 'LineString', coordinates: segment.map(asLngLat) },
  }));
  if (validSegments.length) {
    addPoint(validSegments[0][0], 'actual-start');
    const lastSegment = validSegments[validSegments.length - 1];
    addPoint(lastSegment[lastSegment.length - 1], 'actual-end');
  }
  for (const marker of display.markers || []) addPoint(marker.point, marker.kind || 'stop', marker.label || '');
  const heading = Number.isFinite(display.currentHeadingDegrees) ? normalizeHeadingDegrees(display.currentHeadingDegrees) : null;
  if (isValidPoint(display.currentLocation)) {
    addPoint(display.currentLocation, 'user-location', '', display.currentLocationAccuracy, heading);
    if (heading !== null) {
      const endpoint = calculateHeadingEndpoint(display.currentLocation, heading);
      features.push({ type: 'Feature', properties: { kind: 'user-heading-line' }, geometry: { type: 'LineString', coordinates: [display.currentLocation, endpoint].map(asLngLat) } });
      addPoint(endpoint, 'user-heading-tip', '', null, heading);
    }
  }
  return { type: 'FeatureCollection', features };
}

function fitMapToDisplay(map, display) {
  const isValidPoint = (point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]);
  const points = [
    ...(display.points || []).filter(isValidPoint),
    ...(display.plannedPoints || []).filter(isValidPoint),
    ...(display.markers || []).map((marker) => marker.point).filter(isValidPoint),
    ...(isValidPoint(display.currentLocation) ? [display.currentLocation] : []),
  ].map(([latitude, longitude]) => [longitude, latitude]);
  if (points.length === 1) map.easeTo({ center: points[0], zoom: 16, duration: 0 });
  else if (points.length > 1) {
    const bounds = new LngLatBounds(points[0], points[0]);
    points.slice(1).forEach((point) => bounds.extend(point));
    map.fitBounds(bounds, { padding: 24, maxZoom: 16, duration: 0 });
  }
}

function drawMapDisplay(map, display, { fit = false, center = display.currentLocation || null, zoom = 16 } = {}) {
  if (!map) return;
  mapRouteDisplays.set(map, { display, fit, center, zoom });
  if (!map.isStyleLoaded()) return;
  ensureMapRouteLayers(map, activeTheme);
  map.getSource(MAP_ROUTE_SOURCE_ID).setData(createMapRouteGeoJson(display));
  if (center) map.easeTo({ center: [center[1], center[0]], zoom, duration: 300 });
  else if (fit) fitMapToDisplay(map, display);
}

export function drawDistanceMap(options) {
  drawMapDisplay(maps.distance, distanceMapDisplay, options);
}

export function drawRoutePlannerMap(options) {
  drawMapDisplay(maps.routePlanner, routePlannerMapDisplay, options);
}

function ensureCardioDetailMapLayers() {
  const map = maps.cardioDetail;
  if (!map?.isStyleLoaded()) return false;
  if (!map.getSource(CARDIO_ROUTE_SOURCE_ID)) map.addSource(CARDIO_ROUTE_SOURCE_ID, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  if (!map.getSource(CARDIO_MARKER_SOURCE_ID)) map.addSource(CARDIO_MARKER_SOURCE_ID, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  if (!map.getLayer(CARDIO_ROUTE_LAYER_ID)) map.addLayer({
    id: CARDIO_ROUTE_LAYER_ID, type: 'line', source: CARDIO_ROUTE_SOURCE_ID,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': ['get', 'color'], 'line-width': 5, 'line-opacity': 0.94 },
  });
  if (!map.getLayer(CARDIO_MARKER_LAYER_ID)) map.addLayer({
    id: CARDIO_MARKER_LAYER_ID, type: 'circle', source: CARDIO_MARKER_SOURCE_ID,
    paint: { 'circle-color': ['match', ['get', 'kind'], 'start', '#2e8b57', '#c2644f'], 'circle-radius': 7, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 },
  });
  return true;
}

export function getCardioActivityRoute(activity) {
  const groups = [];
  let group = [];
  for (const point of activity.route || []) {
    if (!Array.isArray(point)) {
      if (group.length > 1) groups.push(group);
      group = [];
      continue;
    }
    if (Number.isFinite(Number(point[0])) && Number.isFinite(Number(point[1]))) group.push([Number(point[0]), Number(point[1])]);
  }
  if (group.length > 1) groups.push(group);
  return groups;
}

export function getCardioEffortColor(rpe, warmup = false) {
  if (warmup) return CARDIO_EFFORT_COLORS.warmup;
  const value = Number(rpe);
  if (!Number.isFinite(value)) return CARDIO_EFFORT_COLORS.soft;
  return value <= 4 ? CARDIO_EFFORT_COLORS.soft : value <= 7 ? CARDIO_EFFORT_COLORS.strong : CARDIO_EFFORT_COLORS.peak;
}

function getCardioMapFeatures(activity, rpe, mode) {
  const features = [];
  const samples = activity.routeSamples || [];
  const validSamples = samples.filter((sample) => sample?.point && Number.isFinite(Number(sample.distanceMeters)));
  const sampleDistanceMeters = validSamples.reduce((maximum, sample) => Math.max(maximum, Number(sample.distanceMeters)), 0);
  const addParts = (parts, effort, isWarmup = false) => {
    const color = getCardioEffortColor(effort, isWarmup);
    for (const part of parts || []) {
      if (Array.isArray(part) && part.length > 1) features.push({
        type: 'Feature', properties: { color },
        geometry: { type: 'LineString', coordinates: part.map(([latitude, longitude]) => [longitude, latitude]) },
      });
    }
  };
  if (mode === 'manual' && sampleDistanceMeters > 0) {
    const blocks = Array.isArray(activity.cardioBlocks) ? activity.cardioBlocks : [];
    const totalBlockDistance = blocks.reduce((sum, block) => sum + Math.max(0, Number(block.distanceKm) || 0), 0);
    if (totalBlockDistance > 0) {
      let startMeters = 0;
      for (const block of blocks) {
        const endMeters = startMeters + (Math.max(0, Number(block.distanceKm) || 0) / totalBlockDistance * sampleDistanceMeters);
        addParts(sliceCardioRouteByDistance(samples, startMeters, endMeters), block.rpe, Boolean(block.isWarmup));
        startMeters = endMeters;
      }
    }
  } else if (sampleDistanceMeters > 0) {
    calculateCardioAutoSplits(samples, activity.type, activity.durationSeconds, activity.cardioBlockDistanceKm)
      .forEach((split) => addParts(split.routeParts, rpe));
  }
  if (!features.length) {
    const color = getCardioEffortColor(rpe);
    getCardioActivityRoute(activity).forEach((part) => features.push({
      type: 'Feature', properties: { color },
      geometry: { type: 'LineString', coordinates: part.map(([latitude, longitude]) => [longitude, latitude]) },
    }));
  }
  const allPoints = getCardioActivityRoute(activity).flat();
  if (allPoints.length) {
    const [start, end] = [allPoints[0], allPoints[allPoints.length - 1]];
    features.push(
      { type: 'Feature', properties: { kind: 'start' }, geometry: { type: 'Point', coordinates: [start[1], start[0]] } },
      { type: 'Feature', properties: { kind: 'end' }, geometry: { type: 'Point', coordinates: [end[1], end[0]] } },
    );
  }
  return { features, allPoints };
}

export function drawCardioDetailMap() {
  const map = maps.cardioDetail;
  const { activity, rpe, mode } = cardioDetailData || {};
  if (!map || !activity || !ensureCardioDetailMapLayers()) return;
  const { features, allPoints } = getCardioMapFeatures(activity, rpe, mode);
  map.getSource(CARDIO_ROUTE_SOURCE_ID).setData({ type: 'FeatureCollection', features: features.filter((feature) => feature.geometry.type === 'LineString') });
  map.getSource(CARDIO_MARKER_SOURCE_ID).setData({ type: 'FeatureCollection', features: features.filter((feature) => feature.geometry.type === 'Point') });
  if (allPoints.length === 1) map.easeTo({ center: [allPoints[0][1], allPoints[0][0]], zoom: 15, duration: 0 });
  else if (allPoints.length > 1) {
    const bounds = new LngLatBounds([allPoints[0][1], allPoints[0][0]], [allPoints[0][1], allPoints[0][0]]);
    allPoints.slice(1).forEach(([latitude, longitude]) => bounds.extend([longitude, latitude]));
    map.fitBounds(bounds, { padding: { top: 32, right: 32, bottom: 76, left: 56 }, maxZoom: 16, duration: 0 });
  }
  scheduleCardioSceneEnvironmentLookup(map, activity, allPoints);
}

const CARDIO_ENVIRONMENT_MAP_LAYERS = [
  'landuse-park',
  'landcover-nature',
  'water',
  'waterway-fill',
  'building',
  'place-villages',
  'place-towns',
  'roads-unpaved-fill',
  'roads-motorway-fill',
];

function getCardioSceneEnvironmentAtPoint(map, [latitude, longitude]) {
  const mapPoint = map.project([longitude, latitude]);
  const radius = 30;
  const layers = CARDIO_ENVIRONMENT_MAP_LAYERS.filter((id) => map.getLayer(id));
  if (!layers.length) return null;
  const features = map.queryRenderedFeatures([
    [mapPoint.x - radius, mapPoint.y - radius],
    [mapPoint.x + radius, mapPoint.y + radius],
  ], { layers });
  return classifyCardioSceneEnvironment(features);
}

function scheduleCardioSceneEnvironmentLookup(map, activity, points) {
  if (points.length < 2) return;
  const start = points[0];
  const end = points[points.length - 1];
  const signature = `${activity.id}|${start.join(',')}|${end.join(',')}`;
  if (signature === cardioDetailEnvironmentLookupSignature) return;
  cardioDetailEnvironmentLookupSignature = signature;

  let completed = false;
  const inspect = () => {
    if (completed) return;
    completed = true;
    if (map !== maps.cardioDetail || cardioDetailData?.activity?.id !== activity.id || !map.isStyleLoaded()) return;
    cardioDetailEnvironmentHandler?.({
      activityId: activity.id,
      start: getCardioSceneEnvironmentAtPoint(map, start),
      end: getCardioSceneEnvironmentAtPoint(map, end),
    });
  };
  if (map.loaded() && map.areTilesLoaded()) requestAnimationFrame(inspect);
  else map.once('idle', inspect);
}

export function setCardioDetailEnvironmentHandler(handler) {
  cardioDetailEnvironmentHandler = typeof handler === 'function' ? handler : null;
}

export function resetCardioDetailEnvironmentLookup() {
  cardioDetailEnvironmentLookupSignature = '';
}

export function renderCardioDetailMap(activity, rpe, mode) {
  if (cardioDetailData?.activity?.id !== activity.id) resetCardioDetailEnvironmentLookup();
  cardioDetailData = { activity, rpe, mode };
  if (!maps.cardioDetail) {
    maps.cardioDetail = createActivityMap('cardioDetailMap', { zoom: 5 });
    maps.cardioDetail.on('style.load', drawCardioDetailMap);
    maps.cardioDetail.once('load', drawCardioDetailMap);
  } else {
    requestAnimationFrame(() => {
      maps.cardioDetail?.resize();
      drawCardioDetailMap();
    });
  }
}

export function resizeCardioDetailMap() {
  maps.cardioDetail?.resize();
  drawCardioDetailMap();
}

export function ensureDistanceMap() {
  if (maps.distance || !document.querySelector('#distanceMap')) return;
  maps.distance = createActivityMap('distanceMap');
  drawDistanceMap();
}

export function ensureRoutePlannerMap(onClick) {
  if (onClick) routePlannerMapClickHandler = onClick;
  if (maps.routePlanner) {
    if (routePlannerMapClickHandler !== attachedRoutePlannerMapClickHandler) {
      if (attachedRoutePlannerMapClickHandler) maps.routePlanner.off('click', attachedRoutePlannerMapClickHandler);
      if (routePlannerMapClickHandler) maps.routePlanner.on('click', routePlannerMapClickHandler);
      attachedRoutePlannerMapClickHandler = routePlannerMapClickHandler;
    }
    return;
  }
  if (!document.querySelector('#routePlannerMap')) return;
  maps.routePlanner = createActivityMap('routePlannerMap');
  if (routePlannerMapClickHandler) {
    maps.routePlanner.on('click', routePlannerMapClickHandler);
    attachedRoutePlannerMapClickHandler = routePlannerMapClickHandler;
  }
  drawRoutePlannerMap();
}

export function setMapDisplay(points, title, fit = false, markers = [], plannedPoints = [], currentLocation = null, currentLocationAccuracy = null, currentHeadingDegrees = null) {
  distanceMapDisplay = { points, plannedPoints, markers, currentLocation, currentLocationAccuracy, currentHeadingDegrees, title };
  const caption = document.querySelector('#distanceMapCaption');
  if (caption) caption.textContent = title;
  if (document.hidden) return; // en segundo plano solo se guarda; al volver la app lo vuelve a pedir
  drawMapDisplay(maps.distance, distanceMapDisplay, { fit, center: currentLocation, zoom: getLocationMapZoom(currentLocationAccuracy) });
}

export function setRoutePlannerMapDisplay(points, title, fit = false, markers = []) {
  routePlannerMapDisplay = { points, markers, title };
  const caption = document.querySelector('#routePlannerMapCaption');
  if (caption) caption.textContent = title;
  drawRoutePlannerMap({ fit });
}

export function setFoxLabMapTheme(theme) {
  activeTheme = FOXLAB_MAP_PALETTES[theme] ? theme : 'day';
  for (const map of Object.values(maps)) {
    if (!map || mapThemes.get(map) === activeTheme) continue;
    mapThemes.set(map, activeTheme);
    map.setStyle(createFoxLabMapStyle(activeTheme));
  }
}

export function resizeFoxLabMap(name) {
  maps[name]?.resize();
}

export function centerFoxLabMapOnLocation(name, onError = () => {}) {
  const map = maps[name];
  if (!map) return;
  if (!navigator.geolocation) {
    onError('Este dispositivo no ofrece ubicación. Podés mover el mapa manualmente.');
    return;
  }
  navigator.geolocation.getCurrentPosition((position) => {
    map.easeTo({ center: [position.coords.longitude, position.coords.latitude], zoom: 15 });
  }, () => {
    onError('No se pudo obtener tu ubicación. Podés mover el mapa manualmente.');
  }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 15000 });
}

export function getImmersiveMapView() {
  return immersiveMapView;
}

export function setImmersiveMapView(view) {
  if (!['partial', 'full', 'hidden'].includes(view)) return false;
  immersiveMapView = view;
  return true;
}

export function invalidateImmersiveDistanceMap() {
  immersiveDistanceMapSignature = '';
}

export function destroyImmersiveDistanceMap() {
  maps.immersive?.remove();
  maps.immersive = null;
  immersiveDistanceMapSignature = '';
  immersiveMapTracker = null;
  immersiveFollowLocation = true;
  document.querySelector('#foxImmersiveActivity .fox-immersive-route-map-panel')?.remove();
  document.querySelector('#foxImmersiveActivity .fox-immersive-route-guidance')?.remove();
}

function setImmersiveMapFollowLocation(follow) {
  immersiveFollowLocation = follow;
  const button = document.querySelector('#foxImmersiveActivity [data-map-recenter]');
  if (button) button.hidden = follow;
}

function getFoxLabManeuverId(instruction) {
  const phrase = String(instruction || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/arriv|destin|llegad|llegaste/.test(phrase)) return resolveOsrmManeuver({ type: 'arrive' });
  if (/roundabout|rotatoria|rotonda/.test(phrase)) return resolveOsrmManeuver({ type: 'roundabout' });
  if (/u.?turn|giro en u|retorne|retornar|vuelta en u/.test(phrase)) return resolveOsrmManeuver({ modifier: 'uturn' });
  const direction = /left|izquierda/.test(phrase) ? 'left' : /right|derecha/.test(phrase) ? 'right' : '';
  if (!direction) return resolveOsrmManeuver({});
  if (/sharp|cerrad|pronunciad/.test(phrase)) return resolveOsrmManeuver({ modifier: `sharp ${direction}` });
  if (/slight|leve|suave/.test(phrase)) return resolveOsrmManeuver({ modifier: `slight ${direction}` });
  return resolveOsrmManeuver({ modifier: direction });
}

function getImmersiveRouteGuidance(plannedRoute, progressKm = 0) {
  const instructions = (plannedRoute?.instructions || [])
    .filter((item) => item && typeof item.instruction === 'string' && item.instruction.trim() && Number.isFinite(Number(item.routeDistanceKm)))
    .sort((a, b) => Number(a.routeDistanceKm) - Number(b.routeDistanceKm));
  if (!instructions.length) {
    return {
      maneuverId: 'keep_trail',
      customLabel: 'Seguí el trazado marcado en el mapa',
      distanceMeters: Number.isFinite(plannedRoute?.distanceKm)
        ? calculateRouteDistanceRemainingMeters(plannedRoute.distanceKm, progressKm)
        : null,
    };
  }
  const nextInstruction = instructions.find((item) => Number(item.routeDistanceKm) >= progressKm - 0.025);
  if (!nextInstruction) return { maneuverId: 'arrived', customLabel: '¡Llegaste al destino!' };
  const distanceMeters = calculateRouteDistanceRemainingMeters(Number(nextInstruction.routeDistanceKm), progressKm);
  const maneuverId = getFoxLabManeuverId(nextInstruction.instruction);
  return { maneuverId, customLabel: FOX_NAV_MANEUVERS[maneuverId]?.label || nextInstruction.instruction, distanceMeters };
}

function positionImmersiveRouteGuidance(panel) {
  const stage = panel?.closest('.fox-immersive-stage');
  const topHud = stage?.querySelector('.fox-immersive-hud-top');
  if (!panel || !stage || !topHud) return;
  panel.style.top = `${Math.max(0, Math.round(topHud.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 8))}px`;
}

export function repositionImmersiveRouteGuidance() {
  positionImmersiveRouteGuidance(document.querySelector('#foxImmersiveActivity .fox-immersive-route-guidance'));
}

function renderImmersiveRouteGuidance(stage, tracker) {
  let panel = stage.querySelector('.fox-immersive-route-guidance');
  const hasPlannedRoute = (tracker.plannedRoute?.points || []).filter((point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1])).length >= 2;
  if (!hasPlannedRoute) {
    panel?.remove();
    return;
  }
  if (!panel) {
    panel = document.createElement('section');
    panel.className = 'fox-immersive-route-guidance';
    panel.setAttribute('aria-label', 'Indicaciones de navegación');
    stage.append(panel);
  }
  positionImmersiveRouteGuidance(panel);
  const guidance = getImmersiveRouteGuidance(tracker.plannedRoute, tracker.routeProgressKm || 0);
  const signature = JSON.stringify({ ...guidance, isNight: stage.classList.contains('is-night') });
  if (panel.dataset.signature !== signature) {
    panel.innerHTML = renderNavTurnWidget({ ...guidance, isNight: stage.classList.contains('is-night') });
    panel.dataset.signature = signature;
  }
}

export function renderImmersiveDistanceMap(bottomHud, tracker, { showControls = true, completed = false } = {}) {
  if (!bottomHud || !tracker) return;
  setOnewayArrows('immersive', tracker.type === 'cycling');
  const stage = bottomHud.closest('.fox-immersive-stage');
  if (!stage) return;
  if (immersiveMapTracker !== tracker) {
    immersiveMapTracker = tracker;
    setImmersiveMapFollowLocation(true);
  }
  stage.dataset.distanceComplete = String(completed);
  let viewControls = bottomHud.querySelector('.fox-immersive-map-view-controls');
  if (showControls && !viewControls) {
    viewControls = document.createElement('div');
    viewControls.className = 'fox-immersive-map-view-controls';
    viewControls.setAttribute('role', 'group');
    viewControls.setAttribute('aria-label', 'Visualización del mapa');
    viewControls.innerHTML = Object.entries(IMMERSIVE_MAP_ICONS).map(([view, icon]) => `<button type="button" data-map-view="${view}">${icon}<span>${view === 'partial' ? 'Parcial' : view === 'full' ? 'Completo' : 'Oculto'}</span></button>`).join('');
    const actionRow = bottomHud.querySelector('.fox-immersive-secondary-actions');
    (actionRow?.parentElement || bottomHud).insertBefore(viewControls, actionRow || null);
  } else if (!showControls) {
    viewControls?.remove();
    viewControls = null;
  }
  viewControls?.querySelectorAll('[data-map-view]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mapView === immersiveMapView)));
  stage.dataset.mapView = immersiveMapView;

  let panel = stage.querySelector('.fox-immersive-route-map-panel');
  if (!panel) {
    panel = document.createElement('section');
    panel.className = 'fox-immersive-route-map-panel';
    panel.setAttribute('aria-label', 'Mapa de la ruta');
    panel.innerHTML = `
      <div class="fox-immersive-route-map-heading"><strong>MAPA DE LA RUTA</strong><span data-route-name></span></div>
      <button class="fox-immersive-map-recenter" type="button" data-map-recenter hidden>◎ Recentrar</button>
      <div id="foxImmersiveDistanceMap" class="fox-immersive-route-map-canvas" role="region" aria-label="Mapa del recorrido"></div>
      <p class="fox-immersive-route-map-empty" role="status" hidden></p>
      <div class="fox-immersive-route-map-legend" aria-label="Referencias del mapa">
        <span><i class="is-completed"></i>Recorrido</span><span data-planned-legend><i class="is-planned"></i>Restante</span>
        <span data-heading-legend hidden><i class="is-heading"></i>Dirección de marcha</span>
      </div>`;
    stage.append(panel);
  }
  const recenterButton = panel.querySelector('[data-map-recenter]');
  recenterButton.hidden = immersiveFollowLocation;
  if (recenterButton.dataset.bound !== 'true') {
    recenterButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setImmersiveMapFollowLocation(true);
      const location = immersiveMapTracker?.currentLocation;
      if (!maps.immersive || !Array.isArray(location)) return;
      maps.immersive.easeTo({
        center: [location[1], location[0]],
        zoom: getLocationMapZoom(immersiveMapTracker.currentLocationAccuracy),
        duration: 350,
      });
    });
    recenterButton.dataset.bound = 'true';
  }
  const mapCanvas = panel.querySelector('#foxImmersiveDistanceMap');
  const plannedPoints = (tracker.plannedRoute?.points || []).filter((point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]));
  const actualPoints = tracker.route || [];
  const hasActualPoints = actualPoints.some((point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]));
  const hasCurrentLocation = Array.isArray(tracker.currentLocation) && Number.isFinite(tracker.currentLocation[0]) && Number.isFinite(tracker.currentLocation[1]);
  const hasHeading = Number.isFinite(tracker.currentHeadingDegrees);
  panel.querySelector('[data-route-name]').textContent = tracker.plannedRoute?.name || 'Recorrido GPS';
  panel.querySelector('[data-planned-legend]').hidden = plannedPoints.length < 2;
  panel.querySelector('.fox-immersive-route-map-legend').hidden = plannedPoints.length < 2 && !hasActualPoints && !hasHeading;
  panel.querySelector('[data-heading-legend]').hidden = !hasHeading;
  mapCanvas.setAttribute('aria-label', `Mapa del recorrido${tracker.plannedRoute?.name ? ` ${tracker.plannedRoute.name}` : ' GPS'}`);
  const emptyNote = panel.querySelector('.fox-immersive-route-map-empty');
  if (plannedPoints.length < 2 && !hasActualPoints && !hasCurrentLocation) {
    maps.immersive?.remove();
    maps.immersive = null;
    immersiveDistanceMapSignature = '';
    mapCanvas.hidden = true;
    emptyNote.textContent = completed ? 'No se registraron puntos GPS ni hay una ruta cargada para mostrar.' : tracker.started ? 'Buscando señal GPS para centrar el mapa en tu ubicación.' : 'Iniciá la actividad para centrar el mapa en tu ubicación.';
    emptyNote.hidden = false;
    panel.querySelector('.fox-immersive-route-map-legend').hidden = true;
    if (completed) stage.querySelector('.fox-immersive-route-guidance')?.remove();
    else renderImmersiveRouteGuidance(stage, tracker);
    return;
  }
  emptyNote.hidden = true;
  mapCanvas.hidden = false;
  if (completed) stage.querySelector('.fox-immersive-route-guidance')?.remove();
  else renderImmersiveRouteGuidance(stage, tracker);
  if (!maps.immersive) {
    maps.immersive = createActivityMap('foxImmersiveDistanceMap', { controls: false, interactive: true, zoom: 12, pitch: 52 });
    maps.immersive.on('dragstart', () => setImmersiveMapFollowLocation(false));
  }
  const signature = JSON.stringify({ routeId: tracker.plannedRoute?.id || '', actualPoints, plannedPoints, plannedProgressKm: tracker.routeProgressKm || 0, currentLocation: tracker.currentLocation, currentLocationAccuracy: tracker.currentLocationAccuracy, currentHeadingDegrees: tracker.currentHeadingDegrees });
  if (signature !== immersiveDistanceMapSignature) {
    const currentLocation = tracker.currentLocation
      || [...actualPoints].reverse().find((point) => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]))
      || null;
    drawMapDisplay(maps.immersive, {
      points: actualPoints, plannedPoints, plannedProgressKm: tracker.routeProgressKm || 0,
      markers: tracker.plannedRoute?.stops || [], currentLocation,
      currentLocationAccuracy: tracker.currentLocationAccuracy, currentHeadingDegrees: tracker.currentHeadingDegrees,
    }, {
      fit: !currentLocation && immersiveFollowLocation,
      center: immersiveFollowLocation ? currentLocation : null,
      zoom: getLocationMapZoom(tracker.currentLocationAccuracy),
    });
    immersiveDistanceMapSignature = signature;
  }
  requestAnimationFrame(() => maps.immersive?.resize());
}

export const FOX_NAV_TONES = {
    forest: {
        badgeBg: 'bg-[#132A24]',
        badgeText: 'text-[#F6F5F0]',
        accentText: 'text-[#2E594D]',
        hexBg: '#132A24',
        hexText: '#F6F5F0'
    },
    sage: {
        badgeBg: 'bg-[#2E594D]',
        badgeText: 'text-[#F6F5F0]',
        accentText: 'text-[#2E594D]',
        hexBg: '#2E594D',
        hexText: '#F6F5F0'
    },
    terracotta: {
        badgeBg: 'bg-[#C2644F]',
        badgeText: 'text-white',
        accentText: 'text-[#C2644F]',
        hexBg: '#C2644F',
        hexText: '#FFFFFF'
    },
    gold: {
        badgeBg: 'bg-[#C6A463]',
        badgeText: 'text-[#132A24]',
        accentText: 'text-[#9A7B3E]',
        hexBg: '#C6A463',
        hexText: '#132A24'
    }
};

export const FOX_NAV_MANEUVERS = {
    straight: {
        id: 'straight',
        label: 'Seguí derecho',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M18 29V9" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M11 15.5L18 8.5L25 15.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    slight_right: {
        id: 'slight_right',
        label: 'Leve a la derecha',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M14 29V11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.25"/>
            <path d="M14 29V20.5C14 18.8 14.7 17.2 15.9 16L23.5 9.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M17.5 9H24V15.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    slight_left: {
        id: 'slight_left',
        label: 'Leve a la izquierda',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M22 29V11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.25"/>
            <path d="M22 29V20.5C22 18.8 21.3 17.2 20.1 16L12.5 9.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M18.5 9H12V15.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    turn_right: {
        id: 'turn_right',
        label: 'Doblar a la derecha',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M13 29V10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.24"/>
            <path d="M13 29V19C13 16.8 14.8 15 17 15H26.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M21.5 9.5L27 15L21.5 20.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    turn_left: {
        id: 'turn_left',
        label: 'Doblar a la izquierda',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M23 29V10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.24"/>
            <path d="M23 29V19C23 16.8 21.2 15 19 15H9.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M14.5 9.5L9 15L14.5 20.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    sharp_right: {
        id: 'sharp_right',
        label: 'Curva cerrada derecha',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M11 28V13.5C11 11.2 13.8 10.2 15.3 11.9L25.5 23.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M26 17V24H19" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    sharp_left: {
        id: 'sharp_left',
        label: 'Curva cerrada izquierda',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M25 28V13.5C25 11.2 22.2 10.2 20.7 11.9L10.5 23.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M10 17V24H17" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    uturn: {
        id: 'uturn',
        label: 'Giro en U',
        tone: 'terracotta',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M12 28V15.5C12 11.9 14.9 9 18.5 9C22.1 9 25 11.9 25 15.5V25.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M20 21.5L25 26.5L30 21.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    roundabout: {
        id: 'roundabout',
        label: 'Rotonda',
        tone: 'forest',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <circle cx="18" cy="18" r="5.5" stroke="currentColor" stroke-width="3.2"/>
            <path d="M18 29.5V23.5" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M18 12.5V7.5" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M14 10.5L18 6.5L22 10.5" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
    },
    keep_trail: {
        id: 'keep_trail',
        label: 'Mantenerse en sendero',
        tone: 'sage',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M12 28C12 22 24 20 24 14V8.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M19.5 12L24 7.5L28.5 12" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="11" cy="12" r="2.2" fill="#C6A463"/>
        </svg>`
    },
    off_route: {
        id: 'off_route',
        label: 'Fuera de ruta · Volvé',
        tone: 'terracotta',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M10 27L22 15" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M15 14H23V22" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="26.5" cy="9.5" r="3" fill="#FDE047"/>
        </svg>`
    },
    arrived: {
        id: 'arrived',
        label: '¡Llegaste al destino!',
        tone: 'gold',
        svg: `<svg viewBox="0 0 36 36" class="w-7 h-7" fill="none">
            <path d="M11 29V8" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M11 9H25.5L22.5 14.5L25.5 20H11V9Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="27" cy="8" r="2" fill="currentColor"/>
        </svg>`
    }
};

/**
 * Convierte el objeto `maneuver` de una respuesta OSRM (`type` y `modifier`)
 * en una clave válida de `FOX_NAV_MANEUVERS`.
 */
export function resolveOsrmManeuver(maneuver = {}) {
    const { type = '', modifier = '' } = maneuver;

    if (type === 'arrive') return 'arrived';
    if (type === 'roundabout' || type === 'rotary' || type === 'roundabout turn') return 'roundabout';
    if (modifier === 'uturn') return 'uturn';
    if (modifier === 'sharp right') return 'sharp_right';
    if (modifier === 'sharp left') return 'sharp_left';
    if (modifier === 'slight right') return 'slight_right';
    if (modifier === 'slight left') return 'slight_left';
    if (modifier === 'right') return 'turn_right';
    if (modifier === 'left') return 'turn_left';

    return 'straight';
}

/**
 * Renderiza el widget flotante turn-by-turn para colocar en el HUD superior
 * izquierdo de `renderImmersiveWorkoutStage`.
 */
export function renderNavTurnWidget({
    maneuverId = 'straight',
    distanceMeters = null,
    distanceText = null,
    streetName = '',
    customLabel = null,
    isNight = false
} = {}) {
    const item = FOX_NAV_MANEUVERS[maneuverId] || FOX_NAV_MANEUVERS.straight;
    const tone = FOX_NAV_TONES[item.tone] || FOX_NAV_TONES.forest;
    const escapeMarkup = (value) => String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);

    const resolvedDist = distanceText || formatDistanceToTurn(distanceMeters);

    const safeDistance = resolvedDist ? escapeMarkup(resolvedDist) : '';
    const safeLabel = escapeMarkup(customLabel || item.label);
    const safeStreetName = streetName ? escapeMarkup(streetName) : '';

    return `
        <div class="fox-nav-turn-widget${isNight ? ' is-night' : ''}" data-tone="${item.tone}" role="status" aria-live="polite">
            <div class="fox-nav-turn-icon">
                ${item.svg}
            </div>
            <div class="fox-nav-turn-copy">
                ${safeDistance ? `<p class="fox-nav-turn-distance">${safeDistance}</p>` : ''}
                <p class="fox-nav-turn-label">${safeLabel}</p>
                ${safeStreetName ? `<p class="fox-nav-turn-street">${safeStreetName}</p>` : ''}
            </div>
        </div>
    `;
}
