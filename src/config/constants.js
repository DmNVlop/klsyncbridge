'use strict';

const SYNC_MODES = {
  FULL: 'full',
  INCREMENTAL: 'incremental',
};

const SCHEDULE_TYPES = {
  CRON: 'cron',
  INTERVAL: 'interval',
};

const AUTH_TYPES = {
  NONE: 'none',
  BEARER: 'bearer',
  API_KEY: 'api_key',
  BASIC: 'basic',
  LOGIN: 'login',
};

const JOB_STATUSES = {
  RUNNING: 'running',
  SUCCESS: 'success',
  ERROR: 'error',
  PARTIAL: 'partial',
};

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

const TRANSFORMS = {
  NONE: 'none',
  UPPERCASE: 'uppercase',
  LOWERCASE: 'lowercase',
  TRIM: 'trim',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  DATE_ISO: 'date_iso',
  STRING: 'string',
};

const OP_MODES = {
  SNAPSHOT: 'snapshot',
  PASSTHROUGH: 'passthrough',
};

const DESTINATION_MODES = {
  ENDPOINT: 'endpoint',
  FILE: 'file',
  BOTH: 'both',
};

const FILE_FORMATS = {
  CSV: 'csv',
  JSON: 'json',
  ARDIS_STD: 'ardis_std',
  ARDIS_EDG: 'ardis_edg',
};

const FILE_RETENTION = {
  KEEP_ALL: 'keep_all',
  KEEP_LAST: 'keep_last',
};

const ITEM_TYPES = {
  MATERIAL: 'material',
  EDGE: 'edge',
  HANDLE: 'handle',
  KITCHEN_DOOR: 'kitchenDoor',
};

const ROLES = {
  ADMIN: 'admin',
};

const ERROR_CATEGORIES = {
  CONNECTION_ERROR: 'CONNECTION_ERROR',
  CLIENT_ERROR: 'CLIENT_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  RATE_LIMIT: 'RATE_LIMIT',
};

const RETRY = {
  CONNECTION_MAX_DURATION_MS: 2 * 60 * 60 * 1000, // 2 horas
  DELAYS_MS: {
    CONNECTION_ERROR: [60000, 120000, 240000, 600000], // luego cada 600000
    CLIENT_ERROR: [60000, 120000, 240000],
    SERVER_ERROR: [60000, 120000, 240000],
  },
  MAX_ATTEMPTS: {
    CLIENT_ERROR: 4,
    SERVER_ERROR: 4,
  },
};

const BATCH_DEFAULTS = {
  SIZE: 500,
  CONCURRENCY: 2,
};

// ── Motor de automatizaciones ────────────────────────────────
const AUTOMATION_ITEM_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  RETRY_WAIT: 'retry_wait',
  DONE: 'done',
  REJECTED: 'rejected',
  INVALID: 'invalid',
  FAILED: 'failed',
};

const AUTOMATION_OUTCOMES = {
  DONE: 'done',
  REJECTED: 'rejected',
  INVALID: 'invalid',
  RETRY: 'retry',
  HALT: 'halt',
};

const AUTOMATION_HEALTH = {
  OK: 'ok',
  FOLDER_UNREACHABLE: 'folder_unreachable',
  NEEDS_ATTENTION: 'needs_attention',
};

// Esperas tras el 1.º, 2.º, 3.º y 4.º fallo; el 5.º fallo deja el ítem en 'failed'
const AUTOMATION_RETRY = {
  delaysMs: [60000, 300000, 900000, 3600000],
  maxAttempts: 5,
};

const AUTOMATION_ATTEMPTS_RETENTION_DAYS = 90;

const BCRYPT_ROUNDS = 12;
const JWT_EXPIRY_SECONDS = 8 * 60 * 60; // 8 horas
const ENCRYPTION_KEY_BYTES = 32;
const GCM_IV_BYTES = 12;
const GCM_AUTH_TAG_BYTES = 16;

const DEFAULT_PORT = 3847;
const DEFAULT_APP_NAME = 'KLSyncBridge';

module.exports = {
  SYNC_MODES,
  SCHEDULE_TYPES,
  AUTH_TYPES,
  JOB_STATUSES,
  HTTP_METHODS,
  TRANSFORMS,
  OP_MODES,
  DESTINATION_MODES,
  FILE_FORMATS,
  FILE_RETENTION,
  ITEM_TYPES,
  ROLES,
  ERROR_CATEGORIES,
  RETRY,
  BATCH_DEFAULTS,
  AUTOMATION_ITEM_STATUSES,
  AUTOMATION_OUTCOMES,
  AUTOMATION_HEALTH,
  AUTOMATION_RETRY,
  AUTOMATION_ATTEMPTS_RETENTION_DAYS,
  BCRYPT_ROUNDS,
  JWT_EXPIRY_SECONDS,
  ENCRYPTION_KEY_BYTES,
  GCM_IV_BYTES,
  GCM_AUTH_TAG_BYTES,
  DEFAULT_PORT,
  DEFAULT_APP_NAME,
};
