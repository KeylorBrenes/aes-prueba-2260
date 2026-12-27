# TASK-001 — `gastos resumen`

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
`node src/cli.mjs resumen` muestra la suma por categoría, de mayor a menor, y el total; sin gastos, `No hay gastos`.

## Scope
La función que suma, la orden y su línea en el README.

## Out of scope
`importar` y la lectura de CSV; filtros por fecha; cambiar `agregar`, `lista` o `leer`; alinear columnas.

## Criteria it turns green
AC-01, AC-02 (`TASK-001.criteria`).

## Technical context
Contrato en `plan.md`. Los importes ya están en céntimos enteros: se suman enteros y solo se convierten al mostrar, con `enTexto`.

## Change surface
Published as `TASK-001.scope`:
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
| `src/gastos.mjs` / `porCategoria(gastos)` | New | Devuelve `[{ categoria, importe }]`, de mayor a menor suma |
| `src/cli.mjs` / `case 'resumen'` | New | Lee, imprime las líneas y el total, o `No hay gastos` |
| `src/cli.mjs` / `default` | Existing | El uso pasa a `Uso: gastos agregar \| lista \| resumen` |

### Pattern (level 2)
**None**: una función pura y un `case` más bastan.

### Level 1 where it is not obvious
- `porCategoria` es pura: recibe el array, no lee el archivo, no imprime y no modifica lo que recibe.
- Agrupa con un `Map`, no con un objeto: una categoría llamada `__proto__` o `constructor` es válida.
- Clave: `categoria.trim().normalize('NFC').toLowerCase()`. Es la única normalización de categoría del proyecto. Las tildes distinguen.
- Nombre mostrado: la primera forma escrita, con `trim()`.
- Orden: `sort` por importe descendente. Es estable, así que los empates quedan por orden de aparición.
- El total lo suma la orden a partir de las líneas.

### What is not done
- No se exporta la clave: solo la usa `porCategoria`.
- No se normaliza al guardar: `agregar` no cambia.
- No se crea un módulo de formato ni una tabla de órdenes: el `switch` basta.
- No se crea `test/cli.test.mjs`: la orden la comprueban los `.verify`.

### Property-based tests
Sin librería: un bucle con un generador sembrado escrito en la prueba (unas 50 listas). Propiedades: la suma de las líneas es la suma de los importes; el orden es no creciente; el array recibido no cambia. La semilla se muestra en el mensaje de la aserción.

### Tests the task obliges to change
| Test | Why it changes / why not | In the surface |
|---|---|---|
| `test/gastos.test.mjs` | Se añaden casos; los existentes no cambian, porque `agregar`, `leer`, `aCentimos` y `enTexto` no cambian | Sí |

### Cases of `porCategoria`
| Entrada | Resultado |
|---|---|
| `[]` | `[]` |
| `Comida` 10, `comida ` 20, `Ocio` 5 | `Comida` 30, `Ocio` 5 |
| `Café` 1, `cafe` 2 | dos categorías |
| `Café` en NFC y en NFD | una categoría |
| `B` 5, `A` 5 | `B`, `A` |
| `__proto__` 5 | una categoría con 5 |

### Does the design catalogue change?
Yes: la clave de categoría.

## States it introduces
Ninguno.

## Exact validation commands
```
bash ci/validate.sh
bash ci/run-verify.sh green . specs/US-001/AC-01.verify specs/US-001/AC-02.verify
```

## Affected regression tests (test map)
`test/gastos.test.mjs`: ver la nota.

## Budget
- **Production budget:** 25 (`porCategoria` 13, `case` 9, uso y README 3)
- **Test budget:** 40

## Commit plan
1. `feat(US-001): sumar gastos por categoría` — `porCategoria` + sus pruebas
2. `feat(US-001): orden resumen` — `case`, uso y README

## Completion condition
Los dos `.verify` y `bash ci/validate.sh` en verde.
