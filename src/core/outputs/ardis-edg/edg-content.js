'use strict';

const {
  EDG_RECORD_KEYS, REQUIRED_KEYS, NUMERIC_KEYS, EDG_DEFAULTS, EDG_IGNORED_KEYS, EDG_KEY_PATTERN,
} = require('./edg-keys');
const { BOM, EOL, section, normalizeValue, assertKey } = require('../ardis-store/store-format');

const STORE_LABEL = '.EDG';
const ERROR_CODE = 'INVALID_EDG_KEY';
const NUMERIC = new Set(NUMERIC_KEYS.map(k => k.toUpperCase()));
const IGNORED = new Set(EDG_IGNORED_KEYS.map(k => k.toUpperCase()));
const CATALOG_SPELLING = new Map(EDG_RECORD_KEYS.map(k => [k.toUpperCase(), k]));
const CATALOG_ORDER = new Map(EDG_RECORD_KEYS.map((k, i) => [k, i]));

/** Líneas CLAVE=valor de un registro (orden del catálogo y luego extras), o el motivo de descarte. */
function buildRecordLines(payload) {
  const values = new Map();
  for (const [rawKey, raw] of Object.entries(payload)) {
    assertKey(rawKey, EDG_KEY_PATTERN, STORE_LABEL, ERROR_CODE);
    const upper = rawKey.toUpperCase();
    if (IGNORED.has(upper)) continue;
    const key = CATALOG_SPELLING.get(upper) || rawKey;
    const value = normalizeValue(key, raw, { numericKeys: NUMERIC, storeLabel: STORE_LABEL, errorCode: ERROR_CODE });
    if (value !== null) values.set(key, value);
  }
  for (const key of REQUIRED_KEYS) {
    if (!values.has(key)) return { reason: `falta ${key}` };
  }
  const thick = values.get('EdgeThick');
  if (!/^\d+(\.\d+)?$/.test(thick) || parseFloat(thick) <= 0) {
    return { reason: `EdgeThick no es un grosor válido («${thick}»)` };
  }
  for (const [key, value] of Object.entries(EDG_DEFAULTS)) {
    if (!values.has(key)) values.set(key, value);
  }
  const entries = [...values];
  const catalog = entries.filter(([k]) => CATALOG_ORDER.has(k)).sort((a, b) => CATALOG_ORDER.get(a[0]) - CATALOG_ORDER.get(b[0]));
  const extras = entries.filter(([k]) => !CATALOG_ORDER.has(k));
  return { lines: [...catalog, ...extras].map(([k, v]) => `${k}=${v}`) };
}

function describeRecord(payload) {
  const entry = Object.entries(payload).find(([k]) => k.toUpperCase() === 'ID');
  return entry && entry[1] !== null && entry[1] !== undefined ? `ID=${String(entry[1]).trim()}` : '';
}

/**
 * Contenido completo de un almacén .EDG (UTF-8 con BOM, CRLF): todos los [EDGE-n] y luego todos los [EDGE$FORM-n] vacíos.
 * @param {{ records: object[] }} input
 */
function buildEdgContent({ records }) {
  const edges = [];
  const discarded = [];
  records.forEach((payload, index) => {
    const { lines, reason } = buildRecordLines(payload);
    if (reason) {
      discarded.push({ row: index + 1, label: describeRecord(payload), reason });
      return;
    }
    edges.push(section(`EDGE-${edges.length + 1}`, lines));
  });
  const written = edges.length;
  const forms = edges.map((_, i) => section(`EDGE$FORM-${i + 1}`, []));
  const body = written === 0 ? '' : edges.join(EOL) + EOL + forms.join(EOL);
  return { content: BOM + EOL + body, written, discarded };
}

module.exports = { buildEdgContent };
