# TASK-001 — `resumen` y `lista` alineados

- **Story/Enabler/Bug/Batch:** CH-001
- **Track:** T1
- **Status:** Ready
- **Assigned agent:** programmer
- **Model level:** standard
- **Data the role sees:** code only
- **Depends on:** none
- **Proof:** none
- **Risk:** Low
- **Accumulated FAIL cycles:** 0 / 3

## Goal and expected result
`node src/cli.mjs resumen` y `node src/cli.mjs lista` escriben columnas alineadas, con los importes a la derecha, también con tildes, eñes y emojis.

## Scope
Una función que alinea filas de textos, con el ancho que da `string-width`, y su uso en las dos órdenes. La instalación, en el README.

## Out of scope
Ancho doble de escrituras que no son emojis; tabuladores y caracteres de control; ancho de la ventana; cabeceras, colores y separador de miles; `agregar`, `importar`, `enTexto` y `porCategoria`.

## Criteria it turns green
Todos: AC-01, AC-02 y AC-03. Es la única tarea, así que no lleva `.criteria`.

## Technical context
Contrato en `plan.md`.

## Change surface
Published as `TASK-001.scope`:
```
src/columnas.mjs
src/cli.mjs
test/columnas.test.mjs
package.json
package-lock.json
README.md
```

## Constraints and permissions
Una dependencia, pedida por KeylorBrenes el 2026-12-26: `string-width`, versión `^9.0.0` (`npm install --ignore-scripts string-width@^9.0.0`). Trae `strip-ansi@7.2.0`, `ansi-regex@6.6.0` y `get-east-asian-width@1.7.0`. Ninguna otra. No se tocan rutas protegidas.

## Design note

### Pieces
| Piece | New or existing | Responsibility |
|---|---|---|
| `src/columnas.mjs` / `columnas(filas, derecha)` | New, exportada | De filas de textos a líneas alineadas; `derecha` es el índice de la columna que va a la derecha |
| `src/cli.mjs` / `case 'lista'` | Existing | Forma las filas `[fecha, importe, categoría]` e imprime las líneas |
| `src/cli.mjs` / `case 'resumen'` | Existing | Forma las filas `[categoría, importe]`, con `['Total', …]` al final, e imprime las líneas |

### Pattern (level 2)
**None**: una función pura que usan dos órdenes.

### Level 1 where it is not obvious
- `columnas` es pura: recibe textos ya convertidos con `enTexto`, devuelve un array de líneas y no imprime.
- El ancho de un texto es `stringWidth(texto)`, sin opciones. Mide como pide el contrato (probado con los `.verify`): `❤️`, `1️⃣`, `🇪🇸` y `👨‍👩‍👧` dan 2; `©`, `™` y una tilde en NFD, 1.
- El ancho de cada columna es el máximo de sus textos, calculado con `reduce`. No se pasa la lista a `Math.max(...)`: con más de 100 000 gastos falla (catálogo, BUG-005), y hoy `lista` funciona con ese tamaño.
- Entre columnas, dos espacios. Cada línea termina con `trimEnd()`, para que la última columna no deje relleno.
- `columnas([], n)` devuelve `[]`: `lista` sin gastos sigue sin escribir nada.
- `resumen` conserva su salida temprana con `No hay gastos`.

### What is not done
- No se usa `padStart` ni `padEnd` con el texto: cuentan unidades de JavaScript, no columnas.
- No se escribe una medida propia ni se envuelve `string-width` en otra función o módulo.
- No se comprueba el chino, el japonés ni el coreano: la librería los mide bien, pero siguen fuera de alcance.
- No se generaliza a varias columnas a la derecha, cabeceras ni otros separadores.
- No se crea `test/cli.test.mjs`: las órdenes las comprueban los `.verify`.

### Property-based tests
Sin librería, con un generador sembrado como el de `test/gastos.test.mjs`. Las categorías se forman con fragmentos cuyo ancho está escrito a mano en la prueba (`['a', 1]`, `['ñ', 1]`, `['e\u0301', 1]`, `['🍕', 2]`, `['🇪🇸', 2]`, `['👨‍👩‍👧', 2]`, `['❤️', 2]`). Propiedad: en todas las líneas, el ancho hasta el final del importe es el mismo. Para que dos fragmentos seguidos no se unan en un grafema, se separan con `-`. La semilla va en el mensaje de la aserción.

### Cases of `columnas`
| Entrada | Resultado |
|---|---|
| `[]` | `[]` |
| una fila | la fila, unida con dos espacios |
| `resumen`: `Comida`/`1234,56`, `Ocio`/`0,05` | importes a la derecha |
| `lista`: importes de distinto tamaño, y fechas `2026-12-01` y `ayer` | fecha e importe alineados, sin espacios al final |
| 150 000 filas | no falla |

### Tests the task obliges to change
| Test | Why it changes / why not | In the surface |
|---|---|---|
| `test/gastos.test.mjs`, `test/csv.test.mjs` | No cambian: prueban funciones que no se tocan | No |
| `specs/US-001/AC-01.verify`, `specs/US-001/AC-03.verify` | QA ya los hizo neutrales en el PR del contrato (D-05) | No |

### Does the design catalogue change?
Yes: `src/columnas.mjs` y `string-width`, la primera librería del proyecto.

## States it introduces
Ninguno.

## Exact validation commands
```
bash ci/validate.sh
bash ci/run-verify.sh green . specs/CH-001/*.verify specs/US-001/*.verify
```

## Affected regression tests (test map)
`specs/US-001/AC-01.verify`, `AC-02.verify` y `AC-03.verify`: siguen en verde sin cambios.

## Budget
- **Production budget:** 20 (`columnas.mjs` 10, `cli.mjs` 6, `package.json` y README 4)
- **Test budget:** 40

## Commit plan
1. `feat(CH-001): alinear textos en columnas` — la dependencia, `columnas.mjs` + sus pruebas y `npm ci` en el README
2. `feat(CH-001): resumen y lista en columnas` — `cli.mjs`

## Completion condition
Los `.verify` de CH-001 y US-001 y `bash ci/validate.sh` en verde.
