#!/usr/bin/env node
import { isUtf8 } from 'node:buffer';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { columnas } from './columnas.mjs';
import { gastosDeCsv } from './csv.mjs';
import { aCentimos, agregar, enTexto, leer, porCategoria } from './gastos.mjs';

const archivo = process.env.GASTOS_ARCHIVO ?? 'gastos.json';
const [orden, ...datos] = process.argv.slice(2);

function ejecutar() {
  switch (orden) {
    case 'agregar': {
      const [importe, categoria, fecha = new Date().toISOString().slice(0, 10)] = datos;
      if (!importe || categoria === undefined) throw new Error('Uso: gastos agregar <importe> <categoría> [aaaa-mm-dd]');
      if (!categoria.trim()) throw new Error('Falta la categoría');
      agregar(archivo, { importe: aCentimos(importe), categoria, fecha });
      console.log(`Guardado: ${enTexto(aCentimos(importe))} en ${categoria}`);
      break;
    }
    case 'lista':
      for (const linea of columnas(leer(archivo).map((g) => [g.fecha, enTexto(g.importe), g.categoria]), 1)) console.log(linea);
      break;
    case 'resumen': {
      const lineas = porCategoria(leer(archivo));
      if (lineas.length === 0) {
        console.log('No hay gastos');
        break;
      }
      const total = { categoria: 'Total', importe: lineas.reduce((suma, l) => suma + l.importe, 0) };
      for (const linea of columnas([...lineas, total].map((l) => [l.categoria, enTexto(l.importe)]), 1)) console.log(linea);
      break;
    }
    case 'importar': {
      const [ruta] = datos;
      if (!ruta || datos.length > 1) throw new Error('Uso: gastos importar <archivo.csv>');
      if (!existsSync(ruta)) throw new Error(`No existe el archivo: ${ruta}`);
      if (statSync(ruta).isDirectory()) throw new Error(`La ruta es una carpeta, no un archivo: ${ruta}`);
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
