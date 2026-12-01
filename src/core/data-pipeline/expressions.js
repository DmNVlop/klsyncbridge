'use strict';

const logger = require('../../services/logger.service');

function compile(body, record) {
  const varNames = Object.keys(record);
  // eslint-disable-next-line no-new-func
  const fn = new Function(...varNames, `"use strict"; ${body}`);
  return fn(...varNames.map(k => record[k]));
}

/** Evalúa una expresión con las columnas de la fila como variables. Error ⇒ null (y aviso en el log). */
function evaluateExpression(expression, record) {
  try {
    return compile(`return (${expression});`, record);
  } catch (err) {
    logger.warn('Error evaluando expresión de campo', { expression, error: err.message });
    return null;
  }
}

/**
 * Filtro de filas. Sin expresión ⇒ pasa.
 * Error al evaluar: por defecto la fila pasa (comportamiento histórico de los jobs a API).
 * Con `strict: true` (salidas de almacén completo) se lanza FILTER_EXPRESSION_ERROR: un filtro roto
 * no debe dejar pasar filas que el usuario quería excluir (p. ej. tableros en el almacén de cantos).
 */
function matchesFilter(record, filterExpression, logMeta = {}, { strict = false } = {}) {
  if (!filterExpression) return true;
  try {
    return compile(`return !!(${filterExpression});`, record);
  } catch (err) {
    logger.warn('Error evaluando row_filter_expression', { ...logMeta, expression: filterExpression, error: err.message });
    if (!strict) return true;
    const error = new Error(`El filtro de filas falla al evaluarse (${err.message}). Revisa los nombres de columna: distinguen mayúsculas y minúsculas.`);
    error.code = 'FILTER_EXPRESSION_ERROR';
    error.statusCode = 400;
    throw error;
  }
}

/**
 * Comprueba que una expresión de campo o de filtro compila, SIN ejecutarla (solo sintaxis).
 * @param {string} expression
 * @param {'field'|'filter'} kind
 * @returns {string|null} mensaje del error de sintaxis, o null si es válida
 */
function checkExpressionSyntax(expression, kind = 'field') {
  try {
    // Construir la función no ejecuta su cuerpo: solo valida la sintaxis
    // eslint-disable-next-line no-new-func
    new Function(`"use strict"; return ${kind === 'filter' ? '!!' : ''}(${expression});`);
    return null;
  } catch (err) {
    return err.message;
  }
}

module.exports = { evaluateExpression, matchesFilter, checkExpressionSyntax };
