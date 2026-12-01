'use strict';

require('../helpers/test-env');
const test = require('node:test');
const assert = require('node:assert/strict');
const { validate, createJobSchema } = require('../../src/utils/validators');
const { ValidationError } = require('../../src/utils/errors');
const jobsRouter = require('../../src/modules/jobs/jobs.routes');

function jobBody(overrides = {}) {
  return {
    name: 'job-edg',
    connection_id: '00000000-0000-4000-8000-000000000000',
    table_or_view: 'datos',
    key_field: 'id',
    schedule_type: 'interval',
    schedule_value: '3600',
    destination_mode: 'file',
    file_formats: 'ardis_edg',
    output_dir: 'C:\salida',
    ...overrides,
  };
}

test('validador: ardis_edg exige nombre de almacén válido y no se mezcla con csv, json ni std', () => {
  assert.throws(() => validate(createJobSchema, jobBody()), ValidationError);
  assert.throws(() => validate(createJobSchema, jobBody({ std_store_name: 'Mal:nombre' })), ValidationError);
  assert.throws(() => validate(createJobSchema, jobBody({ std_store_name: 'A', file_formats: 'csv,ardis_edg' })), ValidationError);
  assert.throws(() => validate(createJobSchema, jobBody({ std_store_name: 'A', file_formats: 'ardis_std,ardis_edg' })), ValidationError);
  const ok = validate(createJobSchema, jobBody({ std_store_name: 'Cantos Caroball' }));
  assert.equal(ok.std_store_name, 'Cantos Caroball');
});

test('GET /api/jobs/edg-keys: registrada antes de /:id y protegida por requireAuth', () => {
  const routes = jobsRouter.stack.filter((layer) => layer.route && layer.route.methods.get).map((layer) => layer.route.path);
  assert.ok(routes.includes('/edg-keys'));
  assert.ok(routes.indexOf('/edg-keys') < routes.indexOf('/:id'));
  assert.equal(jobsRouter.stack[0].name, 'requireAuth');
});
