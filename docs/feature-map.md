# Mapa de funciones — Gastos

Lo que la persona puede hacer, con sus palabras (AES 03 §6). Todo son órdenes de terminal: `node src/cli.mjs <orden>`. No hay fichas en `docs/features/`, porque sus recetas solo admiten API o navegador.

| Feature (the user's words) | Where (screen, route, command) | Delivered by | Regression (tags or checks) | Notes |
|---|---|---|---|---|
| Apuntar un gasto | `agregar <importe> <categoría> [aaaa-mm-dd]` | Anterior a AES; rechaza una categoría en blanco, BUG-003 | `test/gastos.test.mjs`, `specs/BUG-003/BUG-003.verify` | Acepta coma o punto. La categoría se guarda como se escribe |
| Ver la lista de gastos | `lista` | Anterior a AES; columnas, CH-001 | `specs/CH-001/CH-001-AC-02.verify` | No muestra el concepto. Fecha, importe y categoría en columnas |
| Ver cuánto llevo gastado por categoría | `resumen` | US-001 | `specs/US-001/AC-01.verify`, `specs/US-001/AC-02.verify`, `specs/CH-001/CH-001-AC-01.verify`, `specs/CH-001/CH-001-AC-03.verify` | Mayúsculas y espacios no distinguen; las tildes sí. Importes a la derecha, también con emojis |
| Traer los gastos de mi banco | `importar <archivo.csv>` | US-001; UTF-8 y un solo archivo, BUG-001; aviso si es una carpeta, BUG-006 | `specs/US-001/AC-03.verify`, `specs/US-001/AC-04.verify`, `specs/US-001/AC-05.verify`, `specs/BUG-001/BUG-001.verify`, `specs/BUG-006/BUG-006.verify`, `test/csv.test.mjs` | Un solo archivo, en UTF-8. Todo o nada. Importar dos veces guarda dos veces |
