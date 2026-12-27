# TASK-001 — `importar` rechaza lo que no es UTF-8 y los archivos de más

- **Story/Enabler/Bug/Batch:** BUG-001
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
`node src/cli.mjs importar` termina con un mensaje y salida 1, sin guardar nada, si el archivo no es UTF-8 válido o si se indica más de uno.

## Scope
Las dos comprobaciones, en el `case 'importar'` de `src/cli.mjs`.

## Out of scope
Convertir o detectar codificaciones; importar varios archivos; los argumentos de `agregar`, `lista` y `resumen`; los archivos enormes (BUG-005); `src/csv.mjs` y `src/gastos.mjs`.

## Criteria it turns green
BUG-001. Es la única tarea, así que no lleva `.criteria`.

## Technical context
Contrato en `plan.md`. La tarea de CH-001 cambia otras líneas de `src/cli.mjs`: no se tocan los `case` de `lista` ni `resumen`.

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
| `src/cli.mjs` / `case 'importar'` | Existing | Comprueba los argumentos y los bytes antes de leer el CSV |

### Pattern (level 2)
**None**: dos condiciones en el código que ya hay.

### Level 1 where it is not obvious
- Archivos de más: la condición del mensaje de uso que ya existe se amplía con `datos.length > 1`. Se conserva `!ruta`, para que un argumento vacío siga dando el uso.
- UTF-8: se lee el archivo una sola vez, sin codificación, y se comprueba con `isUtf8` de `node:buffer` (Node 22 la trae). Si es falso, `throw new Error(...)` con el texto del contrato; el `catch` que ya existe lo escribe en stderr y pone la salida 1.
- A `gastosDeCsv` se le pasa el texto de esos mismos bytes (`toString()`, UTF-8 por defecto), que conserva el BOM como hoy.
- La comprobación va después de `existsSync` y antes de `gastosDeCsv` (D-03).

### What is not done
- No se busca `\uFFFD` en el texto: rechazaría un archivo válido que lo contiene (D-04).
- No se deja salir el mensaje en inglés de `TextDecoder` con `fatal`.
- No se crea una función ni un módulo, y `gastosDeCsv` sigue recibiendo texto.
- No se lee el archivo dos veces.
- No se juntan líneas ni se quitan comprobaciones para contar menos.

### Property-based tests
Ninguna propia: la validación la hace `isUtf8` de Node. La propiedad de rechazo y la de conservación las comprueba `BUG-001.verify`, con las secuencias inválidas escritas a mano.

### Tests the task obliges to change
| Test | Why it changes / why not | In the surface |
|---|---|---|
| `test/csv.test.mjs`, `test/gastos.test.mjs` | No cambian: prueban funciones que no se tocan | No |
| `specs/US-001/AC-03.verify`, `AC-04.verify`, `AC-05.verify` | No cambian: usan un solo archivo, en UTF-8 | No |

No se crea `test/cli.test.mjs`: las órdenes las comprueban los `.verify`.

### Does the design catalogue change?
Yes: los bytes de un archivo de fuera se comprueban con `isUtf8` antes de convertirlos en texto.

## States it introduces
Ninguno.

## Exact validation commands
```
bash ci/validate.sh
bash ci/run-verify.sh green . specs/BUG-001/*.verify specs/US-001/*.verify
```

## Affected regression tests (test map)
`specs/US-001/AC-03.verify`, `AC-04.verify` y `AC-05.verify`: siguen en verde sin cambios.

## Budget
- **Production budget:** 3
- **Test budget:** 0

El límite de 3 lo puso KeylorBrenes. El diseño de esta nota se estima en 5 líneas: el `import`, la condición del uso, la lectura, la comprobación y la llamada a `gastosDeCsv`. Si no cabe, el programador revisa su cambio una vez, quita lo que sobre y lo deja escrito en un commit con `Budget-Review: TASK-001: …` (D-05). No se pregunta a nadie.

## Commit plan
1. `fix(BUG-001): importar rechaza lo que no es UTF-8 y los archivos de más` — `src/cli.mjs`

## Completion condition
Los `.verify` de BUG-001 y US-001 y `bash ci/validate.sh` en verde.
