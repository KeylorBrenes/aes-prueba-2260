#!/usr/bin/env node
import { aCentimos, agregar, enTexto, leer } from './gastos.mjs';

const archivo = process.env.GASTOS_ARCHIVO ?? 'gastos.json';
const [orden, ...datos] = process.argv.slice(2);

function ejecutar() {
  switch (orden) {
    case 'agregar': {
      const [importe, categoria, fecha = new Date().toISOString().slice(0, 10)] = datos;
      if (!importe || !categoria) throw new Error('Uso: gastos agregar <importe> <categoría> [aaaa-mm-dd]');
      agregar(archivo, { importe: aCentimos(importe), categoria, fecha });
      console.log(`Guardado: ${enTexto(aCentimos(importe))} en ${categoria}`);
      break;
    }
    case 'lista':
      for (const g of leer(archivo)) console.log(`${g.fecha}  ${enTexto(g.importe)}  ${g.categoria}`);
      break;
    default:
      throw new Error('Uso: gastos agregar | lista');
  }
}

try {
  ejecutar();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
