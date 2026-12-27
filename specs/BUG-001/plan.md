# Technical plan — BUG-001

- **Defect:** [BUG-001](BUG-001.md)

## Interface contract

| Caso de `importar` | stderr | Salida | Archivo de datos |
|---|---|---|---|
| Más de un argumento | `Uso: gastos importar <archivo.csv>` | 1 | no se toca |
| El contenido no es UTF-8 válido | `El archivo no está en UTF-8: <ruta>` | 1 | no se toca |

En los dos casos stdout queda vacío. Orden de las comprobaciones: número de archivos, existencia, UTF-8, cabecera y filas. Lo demás no cambia.

## Vertical slice
El `case 'importar'` de `src/cli.mjs`: valida los argumentos y los bytes antes de llamar a `gastosDeCsv`.

## Tasks (3 at most, 04 §3)
| ID | Result | Criteria it turns green | Depends on (04 §5) | Production budget | Surface | Agent |
|---|---|---|---|---|---|---|
| TASK-001 | `importar` rechaza lo que no es UTF-8 y los archivos de más | BUG-001 | none | 3 | `TASK-001.scope` | programmer |

**Criteria that verify the harness:** ninguno.

## Overlap
La tarea de CH-001 (PR #13) también cambia `src/cli.mjs`, en los `case` de `lista` y `resumen` y en los `import`. Los cambios son independientes; si chocan los `import`, se conservan los dos lados.

## Risk and independent checks (05 §3.1)
- Señales: boundary y validation. Sin estado nuevo.
- **Rechazo:** para todo contenido con una secuencia UTF-8 inválida, la orden da el mensaje, salida 1, y los datos quedan byte a byte. Generador: un CSV correcto en el que se inserta, en posiciones distintas, una secuencia inválida escrita a mano (`E9` suelto, `C3` al final, `C0 AF`, `ED A0 80`, `F4 90 80 80`, `FF FE`). Oráculo: la lista escrita a mano, no un decodificador. Contraejemplo mínimo: `Caf\xe9`.
- **Conservación:** todo CSV correcto en UTF-8 se importa como hoy, también con BOM, emojis y U+FFFD válido. Contraejemplo de una solución errónea: buscar `\uFFFD` en el texto rechaza ese último.
- Lo que ya funciona (sin archivo, archivo que no existe, filas malas, BOM) lo comprueba la regresión de US-001.
- Revisión independiente: 12 casos en tres pasadas, sin contradicciones. Diez están en `BUG-001.verify` y dos (errores previos; añadir a los datos y singular) ya los cubre la regresión de US-001.
- Reintentos, cancelación, secuencias y dinero: no aplican; la orden termina antes de escribir y ningún cálculo cambia.
- Candidato de frontera (P3, fuzzing): no aplica. La validación la hace `isUtf8` de Node, no código propio, y no hay un ejecutable libFuzzer en el proyecto.

## To consolidate at close
- `docs/design-catalog.md`: la lectura de un archivo de fuera comprueba los bytes con `isUtf8` antes de convertirlos en texto.
- `docs/feature-map.md`: ninguna función nueva.
