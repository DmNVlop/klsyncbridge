'use strict';

const { AppError } = require('../../../utils/errors');

/** Formato común de los almacenes de Ardis (.STD, .EDG…): UTF-8 con BOM, CRLF, secciones [TAG]…[TAG]. */
const BOM = '﻿';
const EOL = '\r\n';
const MAX_REASONS = 20;

/** Sección `[tag]` líneas `[tag]`, cada línea terminada en CRLF. */
function section(tag, lines) {
  return `[${tag}]${EOL}${lines.map(l => l + EOL).join('')}[${tag}]${EOL}`;
}

/**
 * Valor como texto de una línea; null si no hay valor. Coma decimal ⇒ punto en claves numéricas.
 * numericKeys: Set de claves en mayúsculas.
 */
function normalizeValue(key, value, { numericKeys = new Set(), storeLabel = 'Ardis', errorCode = 'INVALID_STORE_KEY' } = {}) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object' && !(value instanceof Date)) {
    throw new AppError(`La clave «${key}» tiene un valor compuesto; las claves del almacén ${storeLabel} no admiten objetos ni listas`, errorCode, 400);
  }
  let str;
  if (typeof value === 'number') str = Number.isFinite(value) ? String(value) : null;
  else if (typeof value === 'boolean') str = value ? '1' : '0';
  else if (value instanceof Date) str = value.toISOString();
  else str = String(value);
  if (str === null) return null;
  str = str.replace(/[\r\n]+/g, ' ').trim();
  if (str === '') return null;
  if (numericKeys.has(key.toUpperCase()) && /^-?\d+,\d+$/.test(str)) str = str.replace(',', '.');
  return str;
}

function assertKey(key, pattern, storeLabel = 'Ardis', errorCode = 'INVALID_STORE_KEY') {
  if (!pattern.test(key)) {
    throw new AppError(`Clave no válida para el almacén ${storeLabel}: «${key}». Solo letras, números, «_» y «$».`, errorCode, 400);
  }
}

function describeDiscarded(discarded) {
  const shown = discarded.slice(0, MAX_REASONS)
    .map(d => `fila ${d.row}${d.label ? ` (${d.label})` : ''}: ${d.reason}`)
    .join('; ');
  const more = discarded.length > MAX_REASONS ? `; y ${discarded.length - MAX_REASONS} más` : '';
  const noun = discarded.length === 1 ? 'registro descartado' : 'registros descartados';
  return `${discarded.length} ${noun}: ${shown}${more}`;
}

module.exports = { BOM, EOL, MAX_REASONS, section, normalizeValue, assertKey, describeDiscarded };
