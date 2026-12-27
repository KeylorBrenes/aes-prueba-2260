# Technical plan — US-001

- **Story:** [US-001](US-001.md)
- **Structural outline used:** `src/` y `test/` en `cfd2df1`

## Interface contract

Los datos viven en el archivo de `GASTOS_ARCHIVO` (por defecto `gastos.json`): un array JSON de `{fecha, importe, categoria}`, con `importe` en céntimos enteros. Las órdenes se ejecutan con `node src/cli.mjs <orden>`.

| Type | Definition |
|---|---|
| CLI `resumen` | Con gastos: una línea `<categoría>  <importe>` por categoría (dos espacios), de mayor a menor, y al final `Total  <importe>`. Importe como `12,50`. Empates: por orden de aparición. Sin gastos (archivo ausente o `[]`): `No hay gastos`. stdout, salida 0. No escribe |
| CLI `importar <archivo.csv>` | `Importados: 1 gasto` o `Importados: N gastos` (también 0). stdout, salida 0. Agrega al final, en el orden del archivo, `{fecha, concepto, importe, categoria}` |
| CLI `importar`, fila mal | stderr `Fila N: <motivo>`, salida 1, stdout vacío. N: línea física del archivo, cabecera = 1; solo el primer error |
| CLI `importar`, cabecera distinta o archivo vacío | stderr `Fila 1: La cabecera debe ser fecha,concepto,importe,categoria`, salida 1 |
| CLI `importar`, archivo inexistente | stderr `No existe el archivo: <ruta>`, salida 1 |
| CLI `importar` sin argumento | stderr `Uso: gastos importar <archivo.csv>`, salida 1 |
| Todo error de `importar` | El archivo de datos queda byte a byte igual, y no se crea si no existía |

Misma categoría: iguales tras `trim()`, `normalize('NFC')` y `toLowerCase()`. Las tildes distinguen. Se muestra la primera forma escrita, sin espacios alrededor.

CSV: UTF-8 con o sin BOM; LF o CRLF; cualquier campo puede ir entre comillas; `""` dentro de comillas es una comilla. Los campos se guardan sin espacios alrededor. Las líneas en blanco se saltan, pero cuentan. Un registro ocupa una sola línea.

Motivos de fila mal: no hay cuatro campos o las comillas no están bien; fecha que no es un día real `aaaa-mm-dd`; importe que `aCentimos` rechaza; categoría vacía. Un concepto vacío es válido.

## Vertical slice
`src/gastos.mjs` (suma por categoría), `src/csv.mjs` (lectura del archivo del banco) y dos órdenes en `src/cli.mjs`.

## Tasks (3 at most, 04 §3)
| ID | Result | Criteria it turns green | Depends on (04 §5) | Production budget | Surface | Agent |
|---|---|---|---|---|---|---|
| TASK-001 | `gastos resumen` | AC-01, AC-02 | none | 25 | `TASK-001.scope` | programmer |
| TASK-002 | Leer y validar el CSV | `none` (pruebas técnicas de la nota) | none | 25 | `TASK-002.scope` | programmer |
| TASK-003 | `gastos importar` | AC-03, AC-04, AC-05 | TASK-001, TASK-002 | 20 | `TASK-003.scope` | programmer |

**Criteria that verify the harness:** ninguno.

## Technical risks and open questions
Ninguna abierta.

## To consolidate at close
- Design catalogue: la clave de categoría y la lectura de CSV en `src/csv.mjs`.
- ADR: ninguno.

## Risk and independent checks (05 §3.1)
- Señales de diseño: money, boundary, validation. Riesgo más alto: high (lo da el script; el producto es de prueba y los datos, locales).
- **Suma (AC-01):** para cualquier lista de gastos, la suma de las líneas es el total y el total es la suma de los importes; el orden es no creciente. Generador: listas de importes enteros y categorías con mayúsculas variadas. Oráculo: suma directa en céntimos. Contraejemplo mínimo: `Comida 0,10` + `comida 0,20` da `0,30` en una línea.
- **Importación (AC-03, AC-04):** todo o nada: tras importar, los gastos son los anteriores más las N filas, o exactamente los anteriores. Contraejemplo mínimo: una fila buena seguida de una mala guarda la primera.
- **CSV:** ida y vuelta: escribir campos entre comillas (con `"` doblada) y leerlos da los mismos campos sin espacios alrededor. Oráculo: los campos generados.
- Revisión independiente: 19 casos en tres pasadas (`.aes/items/US-001/adversarial/cases.json`). Resolución: la comilla suelta es fila mala (D-13); la cabecera entre comillas, error en la fila 1 (D-14); el importe `"12,50"` se acepta (D-15), así que ese ejemplo del caso de filas inválidas se descarta. El resto se mantiene.
- Propiedades que se conservan, aparte del RED: `agregar` y `lista` no cambian (`node --test`).
- Secuencias y reintentos: importar dos veces guarda dos veces (D-03). No hay cancelación ni concurrencia en el alcance.
- Candidato de frontera (P3): la lectura del CSV es una transformación local pura, pero no aplica libFuzzer: es JavaScript sin binario instrumentado y el proyecto no admite librerías. Lo sustituye la prueba de propiedad de ida y vuelta de TASK-002. El verificador confirma la decisión.
