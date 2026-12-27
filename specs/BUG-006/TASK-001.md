# TASK-001 — `importar` rechaza una carpeta con un mensaje en español

- **Story/Enabler/Bug/Batch:** BUG-006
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
`node src/cli.mjs importar <carpeta>` muestra `La ruta es una carpeta, no un archivo: <ruta>` y termina con salida 1, sin guardar nada.

## Scope
Una comprobación en el `case 'importar'` de `src/cli.mjs`.

## Out of scope
Importar lo que hay dentro de la carpeta; otros errores de lectura; el archivo de datos; las demás órdenes; `src/csv.mjs` y `src/gastos.mjs`.

## Criteria it turns green
BUG-006. Es la única tarea, así que no lleva `.criteria`.

## Technical context
Contrato en `plan.md`. La tarea de BUG-001 (PR #16), que cambió las líneas de al lado, ya está en `dev`.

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
| `src/cli.mjs` / `case 'importar'` | Existing | Comprueba la ruta antes de leer el CSV |

### Pattern (level 2)
**None**: una condición en el código que ya hay.

### Level 1 where it is not obvious
- Justo después de la línea de `existsSync` y antes de leer: si `statSync(ruta).isDirectory()`, `throw new Error(...)` con el texto del contrato. El `catch` que ya existe lo escribe en stderr y pone la salida 1.
- `statSync` se añade al `import` de `node:fs` que ya hay. Sigue los enlaces, así que un enlace a una carpeta cuenta como carpeta (D-03).

### What is not done
- No se usa `lstatSync`, que no sigue los enlaces.
- No se usa `!isFile()`: rechazaría rutas que hoy se leen bien, como una tubería.
- No se captura ni se traduce `EISDIR`, ni ningún otro error de lectura.
- No se crea una función ni un módulo.

### Property-based tests
Ninguna: la comprobación la hace Node, sin algoritmo propio. Los casos están en `BUG-006.verify`.

### Tests the task obliges to change
| Test | Why it changes / why not | In the surface |
|---|---|---|
| `test/*.test.mjs` | No cambian: prueban funciones que no se tocan | No |
| `specs/US-001/AC-03.verify`, `AC-04.verify`, `AC-05.verify`, `specs/BUG-001/BUG-001.verify` | No cambian: ninguno importa una carpeta | No |

No se crea `test/cli.test.mjs`: las órdenes las comprueban los `.verify`.

### Does the design catalogue change?
Yes: una orden que lee un archivo de fuera comprueba también que no sea una carpeta.

## States it introduces
Ninguno.

## Exact validation commands
```
bash ci/validate.sh
bash ci/run-verify.sh green . specs/BUG-006/*.verify specs/BUG-001/*.verify specs/US-001/*.verify
```

## Affected regression tests (test map)
`specs/US-001/AC-03.verify`, `AC-04.verify`, `AC-05.verify` y `specs/BUG-001/BUG-001.verify`: siguen en verde sin cambios.

## Budget
- **Production budget:** 2
- **Test budget:** 0

Dos líneas: el `import` y la comprobación.

## Commit plan
1. `fix(BUG-006): importar dice en español que la ruta es una carpeta` — `src/cli.mjs`

## Completion condition
Los `.verify` de BUG-006, BUG-001 y US-001 y `bash ci/validate.sh` en verde.
