import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/** Los gastos guardados en el archivo; ninguno si todavía no existe. */
export function leer(archivo) {
  return existsSync(archivo) ? JSON.parse(readFileSync(archivo, 'utf8')) : [];
}

/** Agrega uno o varios gastos y los guarda. El importe va en céntimos. */
export function agregar(archivo, ...nuevos) {
  const gastos = [...leer(archivo), ...nuevos];
  writeFileSync(archivo, `${JSON.stringify(gastos, null, 2)}\n`);
  return gastos;
}

/** "12,50" o "12.50" a céntimos. */
export function aCentimos(texto) {
  if (!/^\d+([.,]\d{1,2})?$/.test(texto)) throw new Error(`Importe no válido: ${texto}`);
  return Math.round(Number(texto.replace(',', '.')) * 100);
}

/** Céntimos a "12,50". */
export function enTexto(centimos) {
  return (centimos / 100).toFixed(2).replace('.', ',');
}

/** La suma de cada categoría, de mayor a menor, con el nombre como se escribió primero. */
export function porCategoria(gastos) {
  const grupos = new Map();
  for (const { categoria, importe } of gastos) {
    const nombre = categoria.trim();
    const clave = nombre.normalize('NFC').toLowerCase();
    const grupo = grupos.get(clave) ?? { categoria: nombre, importe: 0 };
    grupos.set(clave, { ...grupo, importe: grupo.importe + importe });
  }
  return [...grupos.values()].sort((a, b) => b.importe - a.importe);
}
