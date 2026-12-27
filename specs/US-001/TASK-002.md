# TASK-002 — Leer y validar el CSV del banco

- **Story/Enabler/Bug/Batch:** US-001
- **Track:** T2
- **Status:** Ready
- **Assigned agent:** programmer
- **Model level:** standard
- **Data the role sees:** code only
- **Depends on:** none
- **Proof:** none
- **Risk:** Medium
- **Accumulated FAIL cycles:** 0 / 3

## Goal and expected result
`gastosDeCsv(texto)` convierte el texto del archivo del banco en gastos, o lanza un error que nombra la primera fila mala.

## Scope
Un módulo nuevo, `src/csv.mjs`, y sus pruebas.

## Out of scope
La orden `importar`, leer el archivo del disco y guardar (TASK-003); otros separadores, cabeceras o formatos de fecha; registros de varias líneas; cambiar `aCentimos`.

## Criteria it turns green
`none`: pone en verde las pruebas técnicas de esta nota (`test/csv.test.mjs`).

## Technical context
Contrato en `plan.md`. `aCentimos` ya existe en `src/gastos.mjs`: se importa.

## Change surface
Published as `TASK-002.scope`:
```
src/csv.mjs
test/csv.test.mjs
```

## Constraints and permissions
Sin dependencias. No se tocan rutas protegidas.

## Design note

### Pieces
| Piece | New or existing | Responsibility |
|---|---|---|
| `src/csv.mjs` / `gastosDeCsv(texto)` (exportada) | New | Comprueba la cabecera, recorre las líneas y añade `Fila N: ` al error de la primera mala |
| `src/csv.mjs` / `campos(linea)` | New | Separa una línea en sus campos |
| `src/csv.mjs` / `aGasto(linea)` | New | Valida una fila y la convierte en `{ fecha, concepto, importe, categoria }` |

### Pattern (level 2)
**None**: tres funciones puras en un módulo.

### Level 1 where it is not obvious
- Todo el módulo es puro: recibe texto y devuelve gastos. No toca el disco ni imprime.
- `gastosDeCsv` quita un BOM inicial y separa por `/\r?\n/`. Las líneas que quedan vacías tras `trim()` se saltan, pero cuentan: N es el índice de la línea más 1.
- La cabecera es la línea 1, sin espacios alrededor, comparada con `fecha,concepto,importe,categoria`. Si no coincide (también con texto vacío): `Fila 1: La cabecera debe ser fecha,concepto,importe,categoria`.
- `campos`: un campo es texto sin comas ni comillas, o texto entre comillas en el que `""` es una comilla. Solo puede haber espacios entre las comillas y la coma. Lo que no encaje es `Comillas mal puestas`. Coste lineal: ninguna expresión con cuantificadores anidados que retroceda.
- Cada campo se guarda con `trim()`.
- Fecha: `/^\d{4}-\d{2}-\d{2}$/` y además un día real: `new Date(fecha + 'T00:00:00Z')` es válida y su `toISOString()` empieza por la misma fecha (`2026-02-30` no pasa). Una fecha no válida hace que `toISOString()` lance: se comprueba antes.
- Importe: `aCentimos`. No se escribe otra validación.

### What a criterion forbids: cada forma de fila mala y su motivo
| Fila | Error (tras `Fila N: `) |
|---|---|
| No hay cuatro campos | `Debe tener 4 datos` |
| Comilla sin cerrar, o texto pegado a las comillas (`"a"b`, `a"b`) | `Comillas mal puestas` |
| Fecha con otro formato o imposible | `Fecha no válida: <fecha>` |
| Importe vacío, negativo, con tres decimales o con letras | `Importe no válido: <importe>` (el de `aCentimos`) |
| Categoría vacía o solo espacios | `Falta la categoría` |

Se comprueban en este orden: comillas, número de datos, fecha, importe, categoría. El concepto vacío es válido. Solo la cabecera: `[]`.

### What is not done
- No se crea una clase de error ni se acumulan errores: solo se informa del primero.
- No se generaliza a otras cabeceras ni separadores.
- No se exportan `campos` ni `aGasto`: se prueban a través de `gastosDeCsv`.
- No se toca `src/gastos.mjs`: lo cambia TASK-001 a la vez.

### Property-based tests
Ida y vuelta, sin librería: con un generador sembrado escrito en la prueba (unas 100 filas con comas, comillas, tildes y espacios), escribir los campos entre comillas con `"` doblada y leerlos devuelve los mismos valores con `trim()`. La semilla se muestra en el mensaje de la aserción.

### Tests the task obliges to change
Ninguna: el módulo es nuevo y `aCentimos` no cambia.

### Cases
Cada fila de la tabla de errores (con una fila buena antes, para comprobar N), y además: concepto con comas; `""`; CRLF; BOM; línea en blanco antes de una fila mala; cabecera distinta; texto vacío; solo la cabecera; 29 de febrero de 2024 (vale) y de 2026 (no vale).

### Does the design catalogue change?
Yes: la lectura de CSV vive en `src/csv.mjs`.

## States it introduces
Ninguno.

## Exact validation commands
```
node --test test/csv.test.mjs
bash ci/validate.sh
```

## Affected regression tests (test map)
Ninguna existente.

## Budget
- **Production budget:** 28 (`campos` 9, `aGasto` 9, `gastosDeCsv` 10)
- **Test budget:** 60

## Commit plan
1. `feat(US-001): leer los gastos del CSV del banco` — `src/csv.mjs` + sus pruebas

## Completion condition
`test/csv.test.mjs` y `bash ci/validate.sh` en verde.
