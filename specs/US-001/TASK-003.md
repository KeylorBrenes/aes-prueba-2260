# TASK-003 — `gastos importar`

- **Story/Enabler/Bug/Batch:** US-001
- **Track:** T2
- **Status:** Ready
- **Assigned agent:** programmer
- **Model level:** standard
- **Data the role sees:** code only
- **Depends on:** TASK-001, TASK-002
- **Proof:** data
- **Risk:** Medium
- **Accumulated FAIL cycles:** 0 / 3

## Goal and expected result
`node src/cli.mjs importar <archivo.csv>` guarda todos los gastos del archivo, o ninguno y dice por qué.

## Scope
La orden, guardar varios gastos de una vez y el README.

## Out of scope
Reglas del CSV (TASK-002); detectar repetidos; mostrar el concepto en `lista`; escritura a prueba de cortes de luz.

## Criteria it turns green
AC-03, AC-04, AC-05. Es la última tarea: ejecuta la historia entera.

## Technical context
Contrato en `plan.md`. Usa `gastosDeCsv` de `src/csv.mjs` (TASK-002).

## Change surface
Published as `TASK-003.scope`:
```
src/gastos.mjs
src/cli.mjs
test/gastos.test.mjs
README.md
```

## Constraints and permissions
Sin dependencias. No se tocan rutas protegidas.

## Design note

### Pieces
| Piece | New or existing | Responsibility |
|---|---|---|
| `src/gastos.mjs` / `agregar(archivo, ...nuevos)` | Existing | Agrega uno o varios gastos con una sola escritura |
| `src/cli.mjs` / `case 'importar'` | New | Lee el archivo del banco, lo convierte, guarda y dice cuántos |
| `src/cli.mjs` / `default` | Existing | El uso pasa a `Uso: gastos agregar \| lista \| resumen \| importar` |

### Pattern (level 2)
**None**: direct code.

### Level 1 where it is not obvious
- Orden de los pasos: argumento, existencia del archivo, `gastosDeCsv` sobre el texto completo, y solo entonces `agregar`. Así un error nunca llega a escribir.
- `agregar(archivo, ...nuevos)` sirve igual a la llamada actual con un solo gasto; su comentario pasa a decir «uno o varios».
- Sin argumento: `Uso: gastos importar <archivo.csv>`. Si `existsSync` dice que no está: `No existe el archivo: <ruta>`, con la ruta tal como se escribió. Otro error de lectura (una carpeta, sin permiso) llega tal cual al `catch` que ya existe.
- Mensaje: `Importados: 1 gasto` con uno; `Importados: N gastos` con los demás, también 0.

### What is not done
- No se llama a `agregar` una vez por fila: un fallo a mitad dejaría gastos guardados.
- No se crea `importar()` en un módulo aparte: son pocas líneas de la orden.
- No se valida nada del CSV en `cli.mjs`.
- No se añade otro `try/catch`.

### Property-based tests
Ninguna nueva: las reglas de entrada ya las cubre TASK-002. Una prueba técnica comprueba que `agregar` con varios gastos conserva los anteriores y el orden.

### Tests the task obliges to change
| Test | Why it changes / why not | In the surface |
|---|---|---|
| `test/gastos.test.mjs` | Se añade un caso; el de un solo gasto no cambia | Sí |

### Does the design catalogue change?
No.

## States it introduces
Ninguno.

## Exact validation commands
```
bash ci/validate.sh
bash ci/run-verify.sh green . specs/US-001/*.verify
```

## Affected regression tests (test map)
`test/gastos.test.mjs`: ver la nota.

## Budget
- **Production budget:** 18 (`case` 11, `agregar` 3, importaciones, uso y README 4)
- **Test budget:** 15

## Commit plan
1. `feat(US-001): guardar varios gastos de una vez` — `agregar` + su prueba
2. `feat(US-001): orden importar` — `case`, uso y README

## Completion condition
Todos los `.verify` de US-001 y `bash ci/validate.sh` en verde.
