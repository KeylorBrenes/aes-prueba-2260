import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gastosDeCsv } from '../src/csv.mjs';

const CABECERA = 'fecha,concepto,importe,categoria';
const BUENA = '2026-01-05,pan,1.20,Comida';
const GASTO = { fecha: '2026-01-05', concepto: 'pan', importe: 120, categoria: 'Comida' };
const csv = (...filas) => [CABECERA, ...filas].join('\n');

test('cada fila mala se rechaza con su número de línea y su motivo', () => {
  const casos = [
    ['2026-01-05,pan,1.20', 'Debe tener 4 datos'],
    [`${BUENA},más`, 'Debe tener 4 datos'],
    ['2026-01-05,"pan,1.20,Comida', 'Comillas mal puestas'],
    ['2026-01-05,"a"b,1.20,Comida', 'Comillas mal puestas'],
    ['2026-01-05,a"b,1.20,Comida', 'Comillas mal puestas'],
    ['05/01/2026,pan,1.20,Comida', 'Fecha no válida: 05/01/2026'],
    ['2026-13-01,pan,1.20,Comida', 'Fecha no válida: 2026-13-01'],
    ['2026-02-29,pan,1.20,Comida', 'Fecha no válida: 2026-02-29'],
    ['2026-01-05,pan,,Comida', 'Importe no válido: '],
    ['2026-01-05,pan,-1,Comida', 'Importe no válido: -1'],
    ['2026-01-05,pan,1.234,Comida', 'Importe no válido: 1.234'],
    ['2026-01-05,pan,doce,Comida', 'Importe no válido: doce'],
    ['2026-01-05,pan,1.20,   ', 'Falta la categoría'],
  ];
  for (const [fila, motivo] of casos) {
    assert.throws(() => gastosDeCsv(csv(BUENA, fila)), { message: `Fila 3: ${motivo}` }, fila);
  }
  assert.throws(() => gastosDeCsv(csv('', 'mala')), { message: 'Fila 3: Debe tener 4 datos' });
});

test('una cabecera distinta o un texto vacío se rechazan en la fila 1', () => {
  for (const texto of ['', 'fecha;concepto;importe;categoria', `"fecha",concepto,importe,categoria\n${BUENA}`]) {
    assert.throws(() => gastosDeCsv(texto), { message: `Fila 1: La cabecera debe ser ${CABECERA}` }, texto);
  }
});

test('lee comas, comillas, CRLF, BOM, concepto vacío y 29 de febrero bisiesto', () => {
  assert.deepEqual(gastosDeCsv(CABECERA), []);
  assert.deepEqual(gastosDeCsv(`\uFEFF${CABECERA}\r\n${BUENA}\r\n\r\n`), [GASTO]);
  assert.deepEqual(gastosDeCsv(csv('2024-02-29, "pan, ""del día""" ,"12,50",Comida', '2026-01-05,"",0,Comida')), [
    { fecha: '2024-02-29', concepto: 'pan, "del día"', importe: 1250, categoria: 'Comida' },
    { ...GASTO, concepto: '', importe: 0 },
  ]);
});

test('propiedad: un campo escrito entre comillas se lee igual, sin espacios alrededor', () => {
  const semilla = 20261226;
  let estado = semilla;
  const azar = (n) => (estado = (estado * 48271) % 2147483647) % n;
  const letras = ['a', 'Z', 'ñ', 'é', ',', '"', ' ', '\t'];
  const palabra = () => Array.from({ length: azar(12) }, () => letras[azar(letras.length)]).join('');
  const comillas = (valor) => `"${valor.replaceAll('"', '""')}"`;
  const filas = Array.from({ length: 100 }, () => [palabra(), `c${palabra()}`]);
  const texto = csv(...filas.map(([concepto, categoria]) => ['2026-01-05', concepto, '1.20', categoria].map(comillas).join(',')));
  const esperados = filas.map(([concepto, categoria]) => ({ ...GASTO, concepto: concepto.trim(), categoria: categoria.trim() }));
  assert.deepEqual(gastosDeCsv(texto), esperados, `semilla ${semilla}`);
});
