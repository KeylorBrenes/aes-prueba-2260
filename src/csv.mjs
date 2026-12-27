import { aCentimos } from './gastos.mjs';

const CABECERA = 'fecha,concepto,importe,categoria';

/** Los campos de una línea; uno entre comillas puede traer comas y `""` por cada comilla. */
function campos(linea) {
  const campo = /(?:\s*"((?:[^"]|"")*)"\s*|([^",]*))(,|$)/y;
  const lista = [];
  let trozo;
  do {
    trozo = campo.exec(linea);
    if (!trozo) throw new Error('Comillas mal puestas');
    lista.push((trozo[1]?.replaceAll('""', '"') ?? trozo[2]).trim());
  } while (trozo[3]);
  return lista;
}

function aGasto(linea) {
  const datos = campos(linea);
  if (datos.length !== 4) throw new Error('Debe tener 4 datos');
  const [fecha, concepto, importe, categoria] = datos;
  // toJSON() da null en un día imposible y corre al mes siguiente un 30 de febrero.
  const dia = new Date(`${fecha}T00:00:00Z`).toJSON();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !dia?.startsWith(fecha)) throw new Error(`Fecha no válida: ${fecha}`);
  const centimos = aCentimos(importe);
  if (!categoria) throw new Error('Falta la categoría');
  return { fecha, concepto, importe: centimos, categoria };
}

/** Los gastos del CSV del banco; lanza el error de la primera fila mala, con su línea. */
export function gastosDeCsv(texto) {
  const [cabecera, ...lineas] = texto.split(/\r?\n/);
  // trim() quita también el BOM inicial.
  if (cabecera.trim() !== CABECERA) throw new Error(`Fila 1: La cabecera debe ser ${CABECERA}`);
  return lineas.flatMap((linea, indice) => {
    if (!linea.trim()) return [];
    try {
      return [aGasto(linea)];
    } catch (error) {
      throw new Error(`Fila ${indice + 2}: ${error.message}`, { cause: error });
    }
  });
}
