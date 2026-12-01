'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildEdgContent } = require('../../src/core/outputs/ardis-edg/edg-content');

const a = { ID: 'CAN1', DESCR: 'Canto uno', EdgeThick: '1', EdgeExt01: '111', EdgeIndexID: '1012;CO' };
const b = { ID: 'CAN2', DESCR: 'Canto dos', EdgeThick: '0,8', SUPPL: '40' };

test('prueba dorada byte a byte: BOM, línea vacía, EDGE y luego FORM, CRLF, sin línea final en blanco', () => {
  const { content, written, discarded } = buildEdgContent({ records: [a, b] });
  const expected = '﻿\r\n'
    + '[EDGE-1]\r\nID=CAN1\r\nDESCR=Canto uno\r\nEdgeThick=1\r\nSUPPL=50\r\nEdgeExt01=111\r\n[EDGE-1]\r\n\r\n'
    + '[EDGE-2]\r\nID=CAN2\r\nDESCR=Canto dos\r\nEdgeThick=0.8\r\nSUPPL=40\r\n[EDGE-2]\r\n\r\n'
    + '[EDGE$FORM-1]\r\n[EDGE$FORM-1]\r\n\r\n'
    + '[EDGE$FORM-2]\r\n[EDGE$FORM-2]\r\n';
  assert.equal(content, expected);
  assert.equal(written, 2);
  assert.deepEqual(discarded, []);
});

test('EdgeIndexID nunca se escribe', () => {
  assert.ok(!buildEdgContent({ records: [a] }).content.includes('EdgeIndexID'));
});

test('falta ID o EdgeThick ⇒ descartado con motivo y el resto sigue', () => {
  const { written, discarded } = buildEdgContent({ records: [{ EdgeThick: '1' }, { ID: 'X' }, a] });
  assert.equal(written, 1);
  assert.deepEqual(discarded.map(d => [d.row, d.label, d.reason]), [[1, '', 'falta ID'], [2, 'ID=X', 'falta EdgeThick']]);
});

test('EdgeThick 0, -1 o texto ⇒ descartado', () => {
  for (const v of ['0', '-1', 'abc']) {
    const { written, discarded } = buildEdgContent({ records: [{ ID: 'X', EdgeThick: v }] });
    assert.equal(written, 0);
    assert.equal(discarded.length, 1);
    assert.match(discarded[0].reason, /EdgeThick no es un grosor válido/);
  }
});

test('SUPPL=50 por defecto y sobrescribible; numeración salta descartados', () => {
  const { content } = buildEdgContent({ records: [{ ID: 'M', EdgeThick: 2, SUPPL: '30' }, { ID: 'bad' }, { ID: 'N', EdgeThick: 2 }] });
  assert.match(content, /\[EDGE-1\]\r\nID=M\r\nEdgeThick=2\r\nSUPPL=30\r\n\[EDGE-1\]/);
  assert.match(content, /\[EDGE-2\]\r\nID=N\r\nEdgeThick=2\r\nSUPPL=50\r\n\[EDGE-2\]/);
  assert.ok(!content.includes('EDGE-3'));
});

test('grafía del catálogo (edgethick ⇒ EdgeThick) y claves extra al final', () => {
  const { content } = buildEdgContent({ records: [{ extra_1: 'z', edgethick: '1', id: 'Q' }] });
  assert.match(content, /\[EDGE-1\]\r\nID=Q\r\nEdgeThick=1\r\nSUPPL=50\r\nextra_1=z\r\n\[EDGE-1\]/);
});

test('clave inválida o valor objeto ⇒ error controlado', () => {
  assert.throws(() => buildEdgContent({ records: [{ ID: 'a', EdgeThick: 1, 'mala clave': 'x' }] }), { code: 'INVALID_EDG_KEY' });
  assert.throws(() => buildEdgContent({ records: [{ ID: 'a', EdgeThick: 1, DESCR: { x: 1 } }] }), { code: 'INVALID_EDG_KEY' });
});

test('sin registros válidos: contenido sin secciones y written 0', () => {
  const r = buildEdgContent({ records: [] });
  assert.equal(r.written, 0);
  assert.equal(r.content, '﻿\r\n');
});
