# Mapa de funciones — Gastos

Lo que la persona puede hacer, con sus palabras (AES 03 §6). Todo son órdenes de terminal: `node src/cli.mjs <orden>`. No hay fichas en `docs/features/`, porque sus recetas solo admiten API o navegador.

| Feature (the user's words) | Where (screen, route, command) | Delivered by | Regression (tags or checks) | Notes |
|---|---|---|---|---|
| Apuntar un gasto | `agregar <importe> <categoría> [aaaa-mm-dd]` | Anterior a AES | `test/gastos.test.mjs` | Acepta coma o punto |
| Ver la lista de gastos | `lista` | Anterior a AES | — | No muestra el concepto |
| Ver cuánto llevo gastado por categoría | `resumen` | US-001 | `specs/US-001/AC-01.verify`, `specs/US-001/AC-02.verify` | Mayúsculas y espacios no distinguen; las tildes sí |
| Traer los gastos de mi banco | `importar <archivo.csv>` | US-001 | `specs/US-001/AC-03.verify`, `specs/US-001/AC-04.verify`, `specs/US-001/AC-05.verify`, `test/csv.test.mjs` | Todo o nada. Importar dos veces guarda dos veces |
