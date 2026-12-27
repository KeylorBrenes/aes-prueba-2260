# TASK-001 — `agregar` rechaza una categoría en blanco

- **Story/Enabler/Bug/Batch:** BUG-003
- **Track:** T1
- **Status:** Ready
- **Assigned agent:** programmer
- **Model level:** standard
- **Data the role sees:** code only
- **Depends on:** none
- **Proof:** data
- **Risk:** Medium
- **Accumulated FAIL cycles:** 0 / 3

## Goal and expected result
`node src/cli.mjs agregar 1 '   '` muestra `Falta la categoría` y termina con salida 1, sin guardar nada. Con `''` pasa lo mismo.

## Scope
La comprobación de los argumentos en el `case 'agregar'` de `src/cli.mjs`.

## Out of scope
Recortar la categoría al guardarla; los gastos en blanco ya guardados; la fecha; las demás órdenes; `src/csv.mjs` y `src/gastos.mjs`.

## Criteria it turns green
BUG-003. Es la única tarea, así que no lleva `.criteria`.

## Technical context
Contrato en `plan.md`. La tarea de BUG-006 (PR #21) cambia otras líneas del mismo archivo.

## Change surface
Published as `TASK-001.scope`:
```
src/cli.mjs
```

## Constraints and permissions
Ninguna dependencia. No se tocan rutas protegidas.

## Design note

### Pieces
| Piece | New or existing | Responsibility |
|---|---|---|
| `src/cli.mjs` / `case 'agregar'` | Existing | Comprueba los argumentos antes de guardar |

### Pattern (level 2)
**None**: una condición en el código que ya hay.

### Level 1 where it is not obvious
- La comprobación del uso pasa de `!categoria` a `categoria === undefined`: así `''` ya no se confunde con un argumento que falta.
- Justo después, si `!categoria.trim()`, `throw new Error('Falta la categoría')`. El `catch` que ya existe lo escribe en stderr y pone la salida 1.

### What is not done
- No se guarda la categoría recortada: el catálogo decide guardarla como se escribió.
- No se comparte el mensaje con `src/csv.mjs`: es un texto de tres palabras.
- No se lleva la comprobación a `agregar` de `src/gastos.mjs`: `importar` ya valida cada fila, con su número.
- No se añaden caracteres a los que quita `trim()`.

### Property-based tests
Ninguna: `trim()` es de la plataforma. Los casos están en `BUG-003.verify`.

### Tests the task obliges to change
| Test | Why it changes / why not | In the surface |
|---|---|---|
| `test/*.test.mjs` | No cambian: prueban funciones que no se tocan | No |
| Los `.verify` de US-001, BUG-001 y CH-001 | No cambian: ninguno ejecuta `agregar` | No |

No se crea `test/cli.test.mjs`: las órdenes las comprueban los `.verify`.

### Does the design catalogue change?
Yes: `agregar` e `importar` rechazan una categoría en blanco con el mismo texto.

## States it introduces
Ninguno.

## Exact validation commands
```
bash ci/validate.sh
bash ci/run-verify.sh green . specs/BUG-003/*.verify specs/BUG-001/*.verify specs/CH-001/*.verify specs/US-001/*.verify
```

## Affected regression tests (test map)
Los `.verify` de US-001, BUG-001 y CH-001: siguen en verde sin cambios.

## Budget
- **Production budget:** 2
- **Test budget:** 0

Dos líneas: la comprobación del uso y la de la categoría.

## Commit plan
1. `fix(BUG-003): agregar rechaza una categoría en blanco` — `src/cli.mjs`

## Completion condition
Los `.verify` de BUG-003, BUG-001, CH-001 y US-001 y `bash ci/validate.sh` en verde.
