import assert from 'node:assert/strict';
import test from 'node:test';
import {
  activitySceneKey,
  renderActivityScene,
  resolveActivitySceneEnvironment,
} from '../activity-scenes.js';

const ACTIVITIES = ['running', 'walking', 'cycling'];
const TIMES = ['dawn', 'sunrise', 'noon', 'afternoon', 'sunset', 'midnight'];
const WEATHERS = ['clear', 'temperate', 'cloudy', 'windy', 'cold', 'rainy', 'storm', 'hot'];

test('traduce hora y clima de la app a la escena', () => {
  assert.deepEqual(resolveActivitySceneEnvironment({ time: 'sunset', weather: 'rainy' }), { timeKey: 'sunset', weather: 'rainy' });
  assert.deepEqual(resolveActivitySceneEnvironment({ time: 'noon', weather: 'clear' }), { timeKey: 'noon', weather: 'sunny' });
  assert.deepEqual(resolveActivitySceneEnvironment({ time: 'noon', weather: 'temperate' }), { timeKey: 'noon', weather: 'sunny' });
});

test('sin pronóstico ni datos válidos usa un cielo despejado de día', () => {
  assert.deepEqual(resolveActivitySceneEnvironment(), { timeKey: 'noon', weather: 'sunny' });
  assert.deepEqual(resolveActivitySceneEnvironment({ time: 'zzz', weather: 'granizo' }), { timeKey: 'noon', weather: 'sunny' });
});

test('el calor solo aplica con cielo despejado y 30 °C o más', () => {
  assert.equal(resolveActivitySceneEnvironment({ time: 'noon', weather: 'clear', temperatureC: 33 }).weather, 'hot');
  assert.equal(resolveActivitySceneEnvironment({ time: 'noon', weather: 'clear', temperatureC: 29.9 }).weather, 'sunny');
  assert.equal(resolveActivitySceneEnvironment({ time: 'noon', weather: 'rainy', temperatureC: 35 }).weather, 'rainy');
});

test('la clave de escena cambia solo cuando cambia hora o clima', () => {
  const a = resolveActivitySceneEnvironment({ time: 'noon', weather: 'clear' });
  const b = resolveActivitySceneEnvironment({ time: 'noon', weather: 'temperate' });
  const c = resolveActivitySceneEnvironment({ time: 'sunset', weather: 'clear' });
  assert.equal(activitySceneKey(a), activitySceneKey(b));
  assert.notEqual(activitySceneKey(a), activitySceneKey(c));
});

test('dibuja una escena válida para cada actividad, hora y clima', () => {
  for (const activity of ACTIVITIES) {
    for (const time of TIMES) {
      for (const weather of WEATHERS) {
        const svg = renderActivityScene(activity, resolveActivitySceneEnvironment({ time, weather }));
        assert.match(svg.trim(), /^<svg [^>]*viewBox="0 0 200 132"/);
        assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), `${activity}/${time}/${weather}`);
      }
    }
  }
});

test('cada actividad conserva su fondo fijo sin importar el entorno', () => {
  const night = resolveActivitySceneEnvironment({ time: 'midnight', weather: 'storm' });
  const day = resolveActivitySceneEnvironment({ time: 'noon', weather: 'clear' });
  for (const env of [night, day]) {
    assert.ok(renderActivityScene('running', env).includes('#5C4033'), 'parque: troncos');
    assert.ok(renderActivityScene('walking', env).includes('Horizonte') || renderActivityScene('walking', env).includes('#2C3E39'), 'ciudad: edificios');
    assert.ok(renderActivityScene('cycling', env).includes('#8C6D46'), 'camino rural de tierra');
  }
});

test('solo la bicicleta lleva el pedaleo animado', () => {
  const env = resolveActivitySceneEnvironment({ time: 'noon', weather: 'clear' });
  assert.ok(renderActivityScene('cycling', env).includes('id="act-thigh-front"'));
  assert.ok(!renderActivityScene('running', env).includes('act-thigh-front'));
});
