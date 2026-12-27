import assert from 'node:assert/strict';
import { test } from 'node:test';
import { columnas } from '../src/columnas.mjs';

test('columnas separa con dos espacios, alinea a la derecha la columna pedida y no deja espacios al final', () => {
  const casos = [
    [[], 1, []],
    [[['Comida', '1,00']], 1, ['Comida  1,00']],
    [[['Comida', '1234,56'], ['Ocio', '0,05']], 1, ['Comida  1234,56', 'Ocio       0,05']],
    [[['2026-12-01', '1234,56', 'a'], ['ayer', '0,05', '']], 1, ['2026-12-01  1234,56  a', 'ayer           0,05']],
  ];
  for (const [filas, derecha, lineas] of casos) assert.deepEqual(columnas(filas, derecha), lineas);
});

test('el importe acaba en la misma columna con tildes, eñes y emojis', () => {
  const fragmentos = [['a', 1], ['ñ', 1], ['e\u0301', 1], ['🍕', 2], ['🇪🇸', 2], ['👨‍👩‍👧', 2], ['❤️', 2]];
  for (let semilla = 1; semilla <= 50; semilla += 1) {
    let x = semilla;
    const azar = (n) => { x = (x * 48271) % 2147483647; return x % n; };
    const filas = Array.from({ length: 2 + azar(5) }, () => {
      const partes = Array.from({ length: 1 + azar(6) }, () => fragmentos[azar(fragmentos.length)]);
      // El guion evita que dos fragmentos seguidos se unan en un grafema.
      const categoria = partes.map(([texto]) => texto).join('-');
      const ancho = partes.reduce((suma, [, n]) => suma + n, partes.length - 1);
      return { categoria, ancho, importe: String(azar(10 ** (1 + azar(7)))) };
    });
    const lineas = columnas(filas.map((f) => [f.categoria, f.importe]), 1);
    const finales = lineas.map((linea, i) => filas[i].ancho + linea.length - filas[i].categoria.length);
    assert.equal(new Set(finales).size, 1, `semilla ${semilla}`);
  }
});

test('columnas admite 150 000 filas', () => {
  assert.equal(columnas(Array.from({ length: 150000 }, () => ['a', '1,00']), 1).length, 150000);
});
