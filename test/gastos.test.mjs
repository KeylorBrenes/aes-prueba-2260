import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { aCentimos, agregar, enTexto, leer } from '../src/gastos.mjs';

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
