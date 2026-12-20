import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getFoxEngineDebugCatalog,
  renderHydrationCard,
  renderHydrationTableSVG,
} from '../foxlab-d1-engine.js';

test('keeps the hydration card summary and capped illustration in sync with recorded volume', () => {
  const card = renderHydrationCard({ ml: 750, bottleSize: 500 });
  const illustration = renderHydrationTableSVG({ ml: 4500, bottleSize: 500 });

  assert.match(card, /750 ml/);
  assert.match(card, /0,8 L acumulados · 1 botellita de 500 ml \+ 250 ml/);
  assert.match(illustration, />\+3<\/text>/);
});

test('lists Fox Engine animation, state, background, and climate IDs for debugging', () => {
  const catalog = getFoxEngineDebugCatalog({
    environments: { park: { label: 'Parque' }, coastal: { label: 'Costa' } },
  });

  assert.ok(catalog.animations.keyframes.includes('wheelSpin'));
  assert.ok(catalog.animations.classes.includes('state-cycling'));
  assert.ok(catalog.foxStates.some(({ id }) => id === 'cycling_effort_wiped'));
  assert.ok(catalog.backgrounds.environments.some(({ id }) => id === 'coastal'));
  assert.ok(catalog.backgrounds.times.some(({ id }) => id === 'midnight'));
  assert.ok(catalog.backgrounds.palettes.some(({ id }) => id === 'editorial'));
  assert.ok(catalog.climates.some(({ id }) => id === 'storm'));
});
