'use strict';

const fs = require('fs');
const { resolveConfiguredPath } = require('../../files/paths');
const { AppError } = require('../../../utils/errors');
const { FILE_FORMATS } = require('../../../config/constants');
const logger = require('../../../services/logger.service');
const { buildEdgContent } = require('./edg-content');
const { writeStoreFile } = require('../ardis-store/store-file');
const { MAX_REASONS, describeDiscarded } = require('../ardis-store/store-format');

/** Almacén de cantos de Ardis: un fichero completo por ejecución (la fuente de verdad es el ERP). */
async function write({ items, config }) {
  if (!config.outputDir) throw new AppError('output_dir no configurado para el almacén .EDG', 'INVALID_PATH', 400);
  if (!config.storeName) throw new AppError('Falta el nombre del almacén .EDG', 'INVALID_EDG_STORE', 400);

  const { content, written, discarded } = buildEdgContent({ records: items.map(i => i.payload ?? i) });
  const base = { discardedCount: discarded.length };
  if (discarded.length > 0) {
    logger.warn(`Almacén .EDG «${config.storeName}»: registros descartados`, {
      job_id: config.jobId, discarded: discarded.length, first: discarded.slice(0, MAX_REASONS),
    });
  }
  if (written === 0) {
    return {
      ...base, status: 'warning', filePaths: [], written: 0, unchanged: false,
      message: `No se ha escrito el almacén «${config.storeName}»: 0 registros válidos (se conserva el anterior).`
        + (discarded.length ? ` ${describeDiscarded(discarded)}` : ''),
    };
  }

  const dir = resolveConfiguredPath(config.outputDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const { filePath, changed } = await writeStoreFile({
    dir, fileName: `${config.storeName}.EDG`, content, errorCode: 'EDG_WRITE_FAILED', storeLabel: '.EDG',
  });
  logger.info(`Almacén .EDG «${config.storeName}» ${changed ? 'actualizado' : 'sin cambios'}`, {
    job_id: config.jobId, filePath, written,
  });
  return {
    ...base,
    status: discarded.length ? 'warning' : 'success',
    filePaths: [filePath],
    written,
    unchanged: !changed,
    message: discarded.length ? describeDiscarded(discarded) : null,
  };
}

module.exports = { type: 'ardis_edg', formats: [FILE_FORMATS.ARDIS_EDG], fullSet: true, write };
