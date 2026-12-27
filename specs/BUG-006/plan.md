# Technical plan — BUG-006

- **Defect:** [BUG-006](BUG-006.md)

## Interface contract

| Caso de `importar` | stderr | Salida | Archivo de datos |
|---|---|---|---|
| La ruta es una carpeta, o un enlace a una | `La ruta es una carpeta, no un archivo: <ruta>` | 1 | no se toca |

stdout queda vacío y el mensaje es la única línea de stderr. La ruta sale como se escribió. Orden: uso, existencia, carpeta y después la lectura. Lo demás no cambia.

## Vertical slice
El `case 'importar'` de `src/cli.mjs`: una comprobación entre `existsSync` y la lectura.

## Tasks (3 at most, 04 §3)
| ID | Result | Criteria it turns green | Depends on (04 §5) | Production budget | Surface | Agent |
|---|---|---|---|---|---|---|
| TASK-001 | `importar` rechaza una carpeta con un mensaje en español | BUG-006 | none | 2 | `TASK-001.scope` | programmer |

**Criteria that verify the harness:** ninguno.

## Overlap
Ninguno: la tarea de BUG-001 (PR #16), que cambió las líneas de al lado en `src/cli.mjs`, ya está en `dev`.

## Risk and independent checks (05 §3.1)
- Señales: boundary y validation. Sin estado nuevo.
- **Rechazo:** para toda ruta que sea una carpeta (vacía, con archivos, con `/` final, con espacios o tildes, `.`, un enlace a una carpeta), la orden da el mensaje con la ruta escrita, salida 1, y los datos quedan byte a byte. Oráculo: el texto del contrato, escrito a mano. Contraejemplo mínimo: `mkdir carpeta; importar carpeta`.
- **Conservación:** un enlace a un archivo correcto se importa como hoy. Lo demás lo comprueba la regresión de US-001.
- Propiedades generadas: ninguna. La comprobación la hace `isDirectory` de Node, sin algoritmo propio.
- Reintentos, cancelación, secuencias y dinero: no aplican; la orden termina antes de escribir y ningún cálculo cambia.
- Candidato de frontera (P3, fuzzing): no aplica. No se transforma ningún dato y no hay un ejecutable libFuzzer en el proyecto.

- Revisión independiente: 9 casos en tres pasadas, sin contradicciones; los nueve están en `BUG-006.verify`.

## To consolidate at close
- `docs/design-catalog.md`: una orden que lee un archivo de fuera comprueba también que no sea una carpeta.
- `docs/feature-map.md`: ninguna función nueva.
