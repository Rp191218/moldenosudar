import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluar } from '../nucleo/molde-sin-sudar.mjs';
import api from '../netlify/functions/molde-sin-sudar.mjs';

const leer = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const URL_API = 'https://ejemplo.test/api/molde-sin-sudar';
const post = body => api(new Request(URL_API, { method: 'POST', body }));

test('valores de referencia', () => {
  for (const [temp, hr, rocio, aguaMinima, chiller] of [
    [30.7, 82, 27.3, 28, 27], ['30,7', '82', 27.3, 28, 27], [30.1, 82, 26.7, 27, 26],
    [25, 74, 20, 20, 19], [25, 100, 25, 25, 24], [20, 50, 9.3, 10, 9]]) {
    const r = evaluar({ temp, hr });
    assert.deepEqual([r.estado, r.rocio, r.aguaMinima, r.chiller], ['ok', rocio, aguaMinima, chiller]);
  }
});

test('aire seco no ordena chiller', () => {
  const r = evaluar({ temp: 8, hr: 30 });
  assert.equal(r.estado, 'seco');
  assert.equal(r.chiller, null);
});

test('datos malos o incompletos', () => {
  for (const [temp, hr, estado] of [[82, 30.7, 'error'], ['abc', 50, 'error'], ['.', 50, 'error'], [-1, 50, 'error'],
    [25, 5, 'error'], [25, 101, 'error'], ['', 60, 'incompleto'], [25, undefined, 'incompleto'], [null, null, 'incompleto']]) {
    const r = evaluar({ temp, hr });
    assert.equal(r.estado, estado, `${temp} / ${hr}`);
    assert.equal(r.chiller, null);
  }
});

test('API: GET y POST', async () => {
  const g = await api(new Request(URL_API + '?temp=30.7&hr=82'));
  assert.equal(g.status, 200);
  assert.equal((await g.json()).chiller, 27);
  const p = await post('{"temp":25,"hr":74}');
  assert.equal(p.status, 200);
  assert.equal((await p.json()).chiller, 19);
});

test('API: errores', async () => {
  assert.equal((await api(new Request(URL_API))).status, 400);
  assert.equal((await post('no es json')).status, 400);
  assert.equal((await post('null')).status, 400);
  assert.equal((await post('{"temp":82,"hr":30}')).status, 400);
  assert.equal((await api(new Request(URL_API, { method: 'DELETE' }))).status, 405);
});

test('index.html lleva las mismas reglas que el núcleo', () => {
  const copia = leer('../index.html').match(/\/\/ <nucleo>\n([\s\S]*?)\/\/ <\/nucleo>/)[1];
  assert.equal(copia, leer('../nucleo/molde-sin-sudar.mjs').replace(/^export /gm, ''));
});

test('el plan de integración lleva el código actual', () => {
  const plan = leer('../PLAN-INTEGRACION.md');
  for (const f of ['../nucleo/molde-sin-sudar.mjs', '../netlify/functions/molde-sin-sudar.mjs']) assert.ok(plan.includes(leer(f)), f);
});
