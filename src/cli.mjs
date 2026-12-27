#!/usr/bin/env node
import { isUtf8 } from 'node:buffer';
import { existsSync, readFileSync } from 'node:fs';
import { gastosDeCsv } from './csv.mjs';
import { aCentimos, agregar, enTexto, leer, porCategoria } from './gastos.mjs';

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
    case 'resumen': {
      const lineas = porCategoria(leer(archivo));
      if (lineas.length === 0) {
        console.log('No hay gastos');
        break;
      }
      for (const l of lineas) console.log(`${l.categoria}  ${enTexto(l.importe)}`);
      console.log(`Total  ${enTexto(lineas.reduce((suma, l) => suma + l.importe, 0))}`);
      break;
    }
    case 'importar': {
      const [ruta] = datos;
      if (!ruta || datos.length > 1) throw new Error('Uso: gastos importar <archivo.csv>');
      if (!existsSync(ruta)) throw new Error(`No existe el archivo: ${ruta}`);
      const contenido = readFileSync(ruta);
      if (!isUtf8(contenido)) throw new Error(`El archivo no está en UTF-8: ${ruta}`);
      const nuevos = gastosDeCsv(contenido.toString());
      agregar(archivo, ...nuevos);
      console.log(`Importados: ${nuevos.length} ${nuevos.length === 1 ? 'gasto' : 'gastos'}`);
      break;
    }
    default:
      throw new Error('Uso: gastos agregar | lista | resumen | importar');
  }
}

try {
  ejecutar();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
