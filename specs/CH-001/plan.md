# Technical plan — CH-001

- **Story:** [CH-001](CH-001.md)
- **Structural outline used:** `src/` y `test/` en `96fdce4`

## Interface contract

Los datos viven en el archivo de `GASTOS_ARCHIVO`: un array JSON de `{fecha, importe, categoria}`, con `importe` en céntimos enteros. Las órdenes se ejecutan con `node src/cli.mjs <orden>`.

| Type | Definition |
|---|---|
| CLI `resumen` | Dos columnas: categoría (a la izquierda) e importe (a la derecha). La línea `Total` ocupa las mismas columnas y cuenta para su ancho. Sin gastos: `No hay gastos`. stdout, salida 0 |
| CLI `lista` | Tres columnas: fecha (izquierda), importe (derecha) y categoría (izquierda), en el orden guardado. Sin gastos: no escribe nada. stdout, salida 0 |
| Columnas | Cada una mide lo que su texto más ancho; entre columnas, dos espacios. Ninguna línea acaba en espacios |
| Ancho | Por grafema: 2 si es un emoji (presentación emoji por defecto, o con U+FE0F); 1 en otro caso. NFC y NFD miden igual |

El importe no cambia de formato (`1234,56`). La fecha es texto libre.

## Vertical slice
`src/columnas.mjs` (el texto alineado, medido con `string-width`) y su uso en dos órdenes de `src/cli.mjs`.

## Tasks (3 at most, 04 §3)
| ID | Result | Criteria it turns green | Depends on (04 §5) | Production budget | Surface | Agent |
|---|---|---|---|---|---|---|
| TASK-001 | `resumen` y `lista` alineados | AC-01, AC-02, AC-03 | none | 20 | `TASK-001.scope` | programmer |

**Criteria that verify the harness:** ninguno.

## Tests of accepted items
`specs/US-001/AC-01.verify` y `specs/US-001/AC-03.verify` comparan la salida exacta de `resumen`. QA las hace neutrales (D-05): nombres, sumas, orden, salida 0 y stderr vacío siguen exactos; entre categoría e importe se admiten dos o más espacios. Tienen que seguir en verde con el código de hoy.

## Technical risks and open questions
Ninguna abierta.

## To consolidate at close
- Design catalogue: `src/columnas.mjs` y `string-width`, la primera librería del proyecto; corregir la fila que dice que no usa ninguna.
- La historia: la dependencia en "New dependencies" y la decisión D-08.
- ADR: ninguno.

## Risk and independent checks (05 §3.1)
- Señales de diseño: money (lo da el script, porque la salida lleva importes). Ningún cálculo cambia.
- **Alineación (AC-01, AC-02, AC-03):** en una misma salida, el ancho visible hasta el final del importe es igual en todas las líneas. Generador: categorías de fragmentos con ancho conocido (`a`, `ñ`, `é` en NFC y NFD, `🍕`, `🇪🇸`, `👨‍👩‍👧`, `❤️`) e importes de 0 a 9 999 999 céntimos. Oráculo: la suma de los anchos escritos a mano junto a cada fragmento, no una función que los calcule. Contraejemplo mínimo: `🍕` y `ab` miden lo mismo; con `length` de JavaScript también, pero `❤️` y `👨‍👩‍👧` no.
- **Conservación:** al quitar el relleno quedan los mismos textos, en el mismo orden. La comprueba la regresión neutral de US-001.
- Persistencia, reintentos, cancelación y secuencias: no aplican; ninguna de las dos órdenes escribe.
- Candidato de frontera (P3): no aplica; no hay lectura ni decodificación nuevas.
- Revisión independiente: 18 casos distintos en tres pasadas (`.aes/items/CH-001/adversarial/`). Resolución: C8 (importes negativos, con dos resultados en conflicto) se descarta (D-07); C7 (espacios al final) se resuelve con D-06; C15 (NFC y NFD) da una sola categoría, porque `resumen` ya las une (US-001, D-02 y su clave), así que su anchura se comprueba con categorías distintas o en `lista`; C16 (empates) ya lo cubre la regresión de US-001. C17 (200 000 gastos) lo cubre la prueba técnica de TASK-001. El resto se mantiene.
