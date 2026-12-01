'use strict';

const { makeTempDir } = require('../helpers/test-env');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { hashContent, writeStoreFile } = require('../../src/core/outputs/ardis-store/store-file');

const A = '﻿\r\n[X-1]\r\nID=1\r\n[X-1]\r\n';
const B = A.replace('ID=1', 'ID=2');
const common = { errorCode: 'X_WRITE_FAILED', storeLabel: '.X' };

test('hashContent ignora BOM y CRLF/LF y aplica normalize', () => {
  assert.equal(hashContent(A), hashContent(A.replace(/\r\n/g, '\n').replace('﻿', '')));
  assert.notEqual(hashContent(A), hashContent(B));
  const strip = s => s.replace(/ID=.*\n/, '');
  assert.equal(hashContent(A, strip), hashContent(B, strip));
});

test('sin cambios no reescribe; con cambios sí', async () => {
  const dir = makeTempDir();
  const first = await writeStoreFile({ dir, fileName: 'S.X', content: A, ...common });
  assert.deepEqual(first, { filePath: path.join(dir, 'S.X'), changed: true });
  assert.equal(fs.readFileSync(first.filePath, 'utf8'), A);
  assert.equal((await writeStoreFile({ dir, fileName: 'S.X', content: A, ...common })).changed, false);
  assert.equal((await writeStoreFile({ dir, fileName: 'S.X', content: B, ...common })).changed, true);
  assert.equal(fs.readFileSync(first.filePath, 'utf8'), B);
});

test('EBUSY ⇒ un reintento tras 5 s', async () => {
  const dir = makeTempDir();
  let calls = 0;
  const waits = [];
  const rename = (from, to) => {
    calls++;
    if (calls === 1) { const e = new Error('busy'); e.code = 'EBUSY'; throw e; }
    fs.renameSync(from, to);
  };
  const r = await writeStoreFile({ dir, fileName: 'S.X', content: A, rename, sleep: async ms => { waits.push(ms); }, ...common });
  assert.equal(r.changed, true);
  assert.deepEqual(waits, [5000]);
  assert.equal(calls, 2);
});

test('fallo ⇒ error con code y sin temporales', async () => {
  const dir = makeTempDir();
  const rename = () => { const e = new Error('perm'); e.code = 'EPERM'; throw e; };
  await assert.rejects(
    () => writeStoreFile({ dir, fileName: 'S.X', content: A, rename, sleep: async () => {}, ...common }),
    err => err.code === 'X_WRITE_FAILED' && /«S\.X»/.test(err.message),
  );
  assert.deepEqual(fs.readdirSync(dir), []);
});
