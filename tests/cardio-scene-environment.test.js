import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyCardioSceneEnvironment } from '../cardio-scene-environment.js';

const feature = (layer, value) => ({ layer: { id: layer }, properties: { class: value } });

test('classifies scene environments from rendered OpenMapTiles features', () => {
  assert.equal(classifyCardioSceneEnvironment([feature('landuse-park', 'park')]), 'park');
  assert.equal(classifyCardioSceneEnvironment([feature('water', 'ocean')]), 'coast');
  assert.equal(classifyCardioSceneEnvironment([feature('waterway-fill', 'river')]), 'ribera');
  assert.equal(classifyCardioSceneEnvironment([feature('landcover-nature', 'forest')]), 'rural');
  assert.equal(classifyCardioSceneEnvironment([feature('place-towns', 'town')]), 'city');
  assert.equal(classifyCardioSceneEnvironment([feature('roads-motorway-fill', 'motorway')]), 'route');
});

test('prefers a mapped park over nearby urban features and leaves unmapped areas unknown', () => {
  assert.equal(classifyCardioSceneEnvironment([
    feature('building', 'yes'),
    feature('landuse-park', 'recreation_ground'),
  ]), 'park');
  assert.equal(classifyCardioSceneEnvironment([feature('roads-minor-fill', 'minor')]), null);
});
