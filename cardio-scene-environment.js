const PARK_CLASSES = new Set([
  'park',
  'recreation_ground',
  'garden',
  'village_green',
  'nature_reserve',
  'cemetery',
  'stadium',
  'pitch',
]);
const WATER_CLASSES = new Set(['ocean', 'sea', 'bay', 'coastline']);
const RIVER_CLASSES = new Set(['river', 'stream', 'canal']);
const WOODLAND_CLASSES = new Set(['wood', 'forest', 'wetland', 'scrub']);

function getFeatureClass(feature) {
  return String(feature?.properties?.class || feature?.properties?.kind || '').toLowerCase();
}

function hasFeature(features, layerIds, classes) {
  return features.some((feature) => layerIds.includes(feature?.layer?.id)
    && (!classes || classes.has(getFeatureClass(feature))));
}

export function classifyCardioSceneEnvironment(features) {
  if (!Array.isArray(features) || !features.length) return null;

  if (hasFeature(features, ['water'], WATER_CLASSES)) return 'coast';
  if (hasFeature(features, ['landuse-park'], PARK_CLASSES)) return 'park';
  if (hasFeature(features, ['water', 'waterway-fill'], RIVER_CLASSES)) return 'ribera';
  if (hasFeature(features, ['landcover-nature'], WOODLAND_CLASSES)) return 'rural';

  const placeClasses = features
    .filter((feature) => ['place-towns', 'place-villages'].includes(feature?.layer?.id))
    .map(getFeatureClass);
  if (placeClasses.some((place) => ['city', 'town', 'suburb', 'neighbourhood'].includes(place))) return 'city';
  if (placeClasses.some((place) => ['village', 'hamlet', 'isolated_dwelling'].includes(place))) return 'rural';

  const buildingCount = features.filter((feature) => feature?.layer?.id === 'building').length;
  if (buildingCount >= 4) return 'city';
  if (hasFeature(features, ['roads-motorway-fill'])) return 'route';
  if (hasFeature(features, ['roads-unpaved-fill'])
    || hasFeature(features, ['landcover-nature'], new Set(['grass']))) return 'rural';
  if (buildingCount > 0) return 'city';

  return null;
}
