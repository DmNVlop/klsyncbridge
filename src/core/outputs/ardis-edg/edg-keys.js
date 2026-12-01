'use strict';

/** Claves del registro [EDGE-n] del almacén de cantos de Ardis (.EDG), en el orden en que se escriben. */
const EDG_RECORD_KEYS = [
  'ID', 'DESCR', 'EdgeThick', 'SUPPL', 'PRIJS', 'CORR', 'EdgeMinHeight', 'EdgeMaxHeight',
  'EdgeExt01', 'EdgeExt02', 'EdgeColor', 'EdgeDrawing',
];
const REQUIRED_KEYS = ['ID', 'EdgeThick'];
const NUMERIC_KEYS = ['EdgeThick', 'SUPPL', 'PRIJS', 'CORR', 'EdgeMinHeight', 'EdgeMaxHeight'];
const EDG_DEFAULTS = { SUPPL: '50' };
/** Lo autogenera Ardis: se descarta en silencio aunque venga mapeado. */
const EDG_IGNORED_KEYS = ['EdgeIndexID'];
const EDG_KEY_PATTERN = /^[A-Za-z0-9_$]+$/;

module.exports = { EDG_RECORD_KEYS, REQUIRED_KEYS, NUMERIC_KEYS, EDG_DEFAULTS, EDG_IGNORED_KEYS, EDG_KEY_PATTERN };
