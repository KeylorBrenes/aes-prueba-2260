import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { aCentimos, agregar, enTexto, leer, porCategoria } from '../src/gastos.mjs';

test('un importe con coma o con punto se guarda en céntimos', () => {
  assert.equal(aCentimos('12,50'), 1250);
  assert.equal(aCentimos('12.5'), 1250);
  assert.throws(() => aCentimos('doce'), /no válido/);
});

test('un gasto agregado se vuelve a leer', () => {
  const archivo = join(mkdtempSync(join(tmpdir(), 'gastos-')), 'g.json');
  assert.deepEqual(leer(archivo), []);
  agregar(archivo, { importe: 1250, categoria: 'comida', fecha: '2026-12-26' });
  assert.equal(enTexto(leer(archivo)[0].importe), '12,50');
});

test('porCategoria agrupa sin distinguir mayúsculas ni espacios y ordena de mayor a menor', () => {
  const casos = [
    [[], []],
    [[['Comida', 10], ['comida ', 20], ['Ocio', 5]], [['Comida', 30], ['Ocio', 5]]],
    [[['Café', 1], ['cafe', 2]], [['cafe', 2], ['Café', 1]]],
    [[['Caf\u00e9', 1], ['Cafe\u0301', 2]], [['Caf\u00e9', 3]]],
    [[['B', 5], ['A', 5]], [['B', 5], ['A', 5]]],
    [[['__proto__', 5]], [['__proto__', 5]]],
  ];
  const aGastos = (pares) => pares.map(([categoria, importe]) => ({ categoria, importe }));
  for (const [entrada, salida] of casos) assert.deepEqual(porCategoria(aGastos(entrada)), aGastos(salida));
});

test('porCategoria conserva la suma, ordena sin crecer y no modifica lo que recibe', () => {
  for (let semilla = 1; semilla <= 50; semilla += 1) {
    let x = semilla;
    const azar = (n) => { x = (x * 48271) % 2147483647; return x % n; };
    const gastos = Array.from({ length: azar(20) }, () => ({ categoria: ['Comida', 'comida ', 'Ocio', 'Café'][azar(4)], importe: azar(100000) }));
    const copia = structuredClone(gastos);
    const lineas = porCategoria(gastos);
    const suma = (lista) => lista.reduce((s, g) => s + g.importe, 0);
    assert.equal(suma(lineas), suma(gastos), `semilla ${semilla}`);
    assert.ok(lineas.every((l, i) => i === 0 || lineas[i - 1].importe >= l.importe), `semilla ${semilla}`);
    assert.deepEqual(gastos, copia, `semilla ${semilla}`);
  }
});

test('agregar varios gastos de una vez conserva los anteriores y el orden', () => {
  const archivo = join(mkdtempSync(join(tmpdir(), 'gastos-')), 'g.json');
  const [a, b, c] = [1, 2, 3].map((importe) => ({ importe, categoria: 'comida', fecha: '2026-12-26' }));
  agregar(archivo, a);
  agregar(archivo, b, c);
  assert.deepEqual(leer(archivo), [a, b, c]);
});
