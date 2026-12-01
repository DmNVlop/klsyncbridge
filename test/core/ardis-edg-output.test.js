'use strict';

const { makeTempDir } = require('../helpers/test-env');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const edgOutput = require('../../src/core/outputs/ardis-edg/ardis-edg.output');

const ok = (id) => ({ payload: { ID: id, EdgeThick: '1' } });
const bad = { payload: { ID: 'X' } };
const config = (dir) => ({ outputDir: dir, storeName: 'Almacen Cantos', jobName: 'j', jobId: 'id' });

test('escribe el almacén .EDG y luego no lo reescribe', async () => {
  const dir = makeTempDir();
  const r1 = await edgOutput.write({ items: [ok('A'), ok('B')], config: config(dir) });
  assert.equal(r1.status, 'success');
  assert.equal(r1.written, 2);
  assert.deepEqual(r1.filePaths, [path.join(dir, 'Almacen Cantos.EDG')]);
  const r2 = await edgOutput.write({ items: [ok('A'), ok('B')], config: config(dir) });
  assert.equal(r2.unchanged, true);
});

test('descartados ⇒ warning con motivos y se escriben los válidos', async () => {
  const dir = makeTempDir();
  const r = await edgOutput.write({ items: [ok('A'), bad], config: config(dir) });
  assert.equal(r.status, 'warning');
  assert.equal(r.written, 1);
  assert.match(r.message, /1 registro descartado: fila 2 \(ID=X\): falta EdgeThick/);
});

test('0 válidos ⇒ conserva el almacén anterior y avisa', async () => {
  const dir = makeTempDir();
  const file = path.join(dir, 'Almacen Cantos.EDG');
  fs.writeFileSync(file, 'ANTERIOR');
  const r = await edgOutput.write({ items: [bad], config: config(dir) });
  assert.equal(r.status, 'warning');
  assert.equal(r.written, 0);
  assert.deepEqual(r.filePaths, []);
  assert.equal(fs.readFileSync(file, 'utf8'), 'ANTERIOR');
});

test('config incompleta ⇒ error', async () => {
  await assert.rejects(() => edgOutput.write({ items: [], config: { storeName: 'x' } }), { code: 'INVALID_PATH' });
  await assert.rejects(() => edgOutput.write({ items: [], config: { outputDir: 'x' } }), { code: 'INVALID_EDG_STORE' });
});
