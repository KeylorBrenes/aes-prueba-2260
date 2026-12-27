import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/** Los gastos guardados en el archivo; ninguno si todavía no existe. */
export function leer(archivo) {
  return existsSync(archivo) ? JSON.parse(readFileSync(archivo, 'utf8')) : [];
}

/** Agrega un gasto y lo guarda. El importe va en céntimos. */
export function agregar(archivo, gasto) {
  const gastos = [...leer(archivo), gasto];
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
