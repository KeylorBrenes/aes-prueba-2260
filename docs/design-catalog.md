# Catálogo de diseño — Gastos

La memoria de diseño del proyecto (10 §6). El orquestador la lee antes de cada nota y la actualiza en cada cierre.

## Patterns in use (level 2)
Ninguno: funciones directas.

## Decided not to use
| Pattern or abstraction | Reason | Signal that would make us reconsider | Since |
|---|---|---|---|
| Tabla o módulo de órdenes | El `switch` de `src/cli.mjs` basta | Órdenes con opciones propias | US-001 |
| Librería de CSV | Un solo formato, que se lee en pocas líneas | Otro separador, o registros de varias líneas | US-001 |
| Normalizar la categoría al guardar | Se guarda como se escribió; solo se agrupa al sumar | Una orden que busque o cambie categorías | US-001 |

## How level 1 is applied in this project
- `src/cli.mjs` lee argumentos y archivos, imprime y convierte los errores en salida 1. La lógica vive en funciones puras de los otros módulos.
- `src/gastos.mjs`: el archivo de datos, los importes y la suma por categoría. Los importes se suman en céntimos y solo se convierten al mostrar.
- `src/columnas.mjs`: filas de textos a líneas alineadas. Recibe los importes ya en texto y no imprime. El ancho visible lo mide `string-width`, la única librería del proyecto; `length`, `padStart` y `padEnd` no sirven con emojis ni tildes combinadas (CH-001).
- `src/csv.mjs`: la lectura y validación del CSV del banco. Recibe texto y no toca el disco.
- Misma categoría: iguales tras `trim()`, `normalize('NFC')` y `toLowerCase()`, dentro de `porCategoria`. Es la única normalización de categoría.
- Categoría en blanco: la que `trim()` deja vacía. `agregar` e `importar` la rechazan con el mismo texto, `Falta la categoría`. En `agregar`, el mensaje de uso queda para el argumento que falta (`undefined`), no para `''` (BUG-003).
- Una orden que guarda varios gastos valida todo antes y escribe una sola vez.
- Una orden que lee un archivo de fuera fija en su historia qué hace con otra codificación, con argumentos de más y con un archivo enorme. Una lista de tamaño libre se pasa como array, no con `...` (US-001, BUG-001 y BUG-005).
- Los bytes de un archivo de fuera se comprueban con `isUtf8` (`node:buffer`) antes de convertirlos en texto. No se busca `\uFFFD` en el texto: un archivo válido puede traerlo (BUG-001).
- Antes de leer un archivo de fuera se comprueba que no sea una carpeta, con `statSync(ruta).isDirectory()`, que sigue los enlaces. No se usa `!isFile()`: rechazaría una tubería, que hoy se lee bien (BUG-006).

## Level-1 rules covered by CI
| Rule | Tool and configuration |
|---|---|
| Ninguna todavía | — |
