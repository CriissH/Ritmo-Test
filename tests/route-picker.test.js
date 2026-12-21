import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRouteEta } from '../route-picker.js';

test('formatea la duración estimada de una ruta de forma legible', () => {
  assert.equal(formatRouteEta(26 * 60), '26 min');
  assert.equal(formatRouteEta(32 * 60 + 20), '32 min');
  assert.equal(formatRouteEta(65 * 60), '1 h 05 min');
  assert.equal(formatRouteEta(60 * 60), '1 h');
  assert.equal(formatRouteEta(2 * 3600 + 60), '2 h 01 min');
});

test('devuelve vacío cuando no hay una duración válida', () => {
  assert.equal(formatRouteEta(0), '');
  assert.equal(formatRouteEta(-30), '');
  assert.equal(formatRouteEta(Number.NaN), '');
  assert.equal(formatRouteEta(undefined), '');
});
