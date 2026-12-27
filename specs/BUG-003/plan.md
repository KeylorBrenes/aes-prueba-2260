# Technical plan — BUG-003

- **Defect:** [BUG-003](BUG-003.md)

## Interface contract

| Caso de `agregar` | stderr | Salida | Archivo de datos |
|---|---|---|---|
| La categoría se indica, pero está vacía o solo tiene espacios en blanco | `Falta la categoría` | 1 | no se toca |
| Falta el argumento de la categoría, o el importe está vacío y la categoría es válida | `Uso: gastos agregar <importe> <categoría> [aaaa-mm-dd]` (como hoy) | 1 | no se toca |

En el primer caso, stdout queda vacío y el mensaje es la única línea de stderr. Espacios en blanco: los que quita `trim()`. Una categoría válida se guarda como se escribió. Lo demás no cambia.

## Vertical slice
El `case 'agregar'` de `src/cli.mjs`: la comprobación de los argumentos, antes de guardar.

## Tasks (3 at most, 04 §3)
| ID | Result | Criteria it turns green | Depends on (04 §5) | Production budget | Surface | Agent |
|---|---|---|---|---|---|---|
| TASK-001 | `agregar` rechaza una categoría en blanco | BUG-003 | none | 2 | `TASK-001.scope` | programmer |

**Criteria that verify the harness:** ninguno.

## Overlap
La tarea de BUG-006 (PR #21, abierta) también cambia `src/cli.mjs`, pero en el `import` y en `case 'importar'`. Las líneas son distintas y ninguna necesita a la otra.

## Risk and independent checks (05 §3.1)
- Señales: boundary y validation. `aes-risk.py` añade money y state por los datos de ejemplo de `BUG-003.verify`; no cambia ningún importe ni aparece un estado nuevo. La única secuencia con sentido, un rechazo seguido de un gasto válido, está en `BUG-003.verify`.
- **Rechazo:** toda categoría que `trim()` deja vacía da el mensaje, salida 1, y los datos quedan byte a byte. Oráculo: el texto del contrato y una lista de espacios escrita a mano. Contraejemplo mínimo: `agregar 1 ' '`.
- **Conservación:** una categoría con algún carácter visible se guarda sin recortar; sin categoría sigue saliendo el uso. Ningún `.verify` anterior ejecuta `agregar`, así que esta parte va en `BUG-003.verify`.
- Propiedades generadas: ninguna. La regla es un `trim()` de la plataforma, sin algoritmo propio, y sus clases de entrada se enumeran.
- Reintentos, cancelación, secuencias y dinero: no aplican; la orden termina antes de escribir y ningún cálculo cambia.
- Candidato de frontera (P3, fuzzing): no aplica. No se transforma ningún dato y no hay un ejecutable libFuzzer en el proyecto.
- Revisión independiente: 14 casos en tres pasadas, integrados en `BUG-003.verify`. Se excluyen los de importe vacío con categoría en blanco, que quedan fuera de alcance (D-07).

## To consolidate at close
- `docs/design-catalog.md`: `agregar` e `importar` rechazan una categoría en blanco con el mismo texto, `Falta la categoría`.
- `docs/feature-map.md`: ninguna función nueva.
