'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { AppError } = require('../../../utils/errors');
const logger = require('../../../services/logger.service');

const RETRY_DELAY_MS = 5000;
const BUSY_CODES = new Set(['EBUSY', 'EPERM', 'EACCES']);

/** Hash del contenido sin BOM y con LF, tras aplicar `normalize` (opcional). */
function hashContent(content, normalize) {
  const base = String(content).replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const normalized = normalize ? normalize(base) : base;
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

function defaultSleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function removeQuietly(file, storeLabel) {
  try {
    if (fs.existsSync(file)) fs.unlinkSync(file);
  } catch (err) {
    logger.warn(`No se pudo borrar el temporal del almacén ${storeLabel}`, { path: file, error: err.message });
  }
}

/**
 * Escribe <dir>\<fileName> de forma atómica (temporal en la misma carpeta + renombrar).
 * Si el contenido (tras normalizeForHash) es igual al existente, no lo toca.
 */
async function writeStoreFile({
  dir, fileName, content, normalizeForHash, errorCode = 'STORE_WRITE_FAILED', storeLabel = 'Ardis',
  rename = fs.renameSync, sleep = defaultSleep,
}) {
  const finalPath = path.join(dir, fileName);
  if (fs.existsSync(finalPath)
    && hashContent(fs.readFileSync(finalPath, 'utf8'), normalizeForHash) === hashContent(content, normalizeForHash)) {
    return { filePath: finalPath, changed: false };
  }
  const tmpPath = `${finalPath}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmpPath, content, 'utf8');
    try {
      rename(tmpPath, finalPath);
    } catch (err) {
      if (!BUSY_CODES.has(err.code)) throw err;
      logger.warn(`Almacén ${storeLabel} ocupado; se reintenta en 5 s`, { path: finalPath, code: err.code });
      await sleep(RETRY_DELAY_MS);
      rename(tmpPath, finalPath);
    }
  } catch (err) {
    removeQuietly(tmpPath, storeLabel);
    throw new AppError(
      `No se pudo sustituir el almacén «${fileName}» (${err.code || err.message}). Comprueba que no esté bloqueado y que la cuenta tenga permiso de escritura.`,
      errorCode, 500,
    );
  }
  return { filePath: finalPath, changed: true };
}

module.exports = { hashContent, writeStoreFile };
