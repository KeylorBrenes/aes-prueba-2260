# Backlog — Gastos

Única fuente del backlog (AES 02 §11).

**Visión:** apuntar gastos desde la terminal y saber en qué se va el dinero.
**Stack:** Node (sin compilación), datos en un archivo JSON.

## Releases
| Release | Goal (what the user can already do) | Status |
|---|---|---|
| REL-001 | Apuntar gastos y ver en qué se va el dinero | In progress |

## Items
| ID | Type | Epic | Title | Depends on | Points | Priority | Release | Severity | Status |
|---|---|---|---|---|---|---|---|---|---|
| US-001 | Story | Revisar gastos | Como usuario, quiero ver el total por categoría y traer los gastos de mi banco, para saber en qué se va el dinero | — | 2 | P1 | REL-001 | — | Draft |
| BUG-001 | Defect | Revisar gastos | `importar` acepta sin avisar un archivo que no está en UTF-8 e ignora un segundo archivo | US-001 | 1 | P1 | REL-001 | Medium | Draft |
| BUG-002 | Defect | Revisar gastos | Un importe de cientos de cifras se guarda como `null` | US-001 | 1 | P3 | REL-001 | Minor | Draft |
| BUG-003 | Defect | Revisar gastos | `agregar` acepta una categoría en blanco | — | 1 | P3 | REL-001 | Minor | Draft |
| BUG-004 | Defect | Revisar gastos | Cuatro reglas de `importar` no tienen prueba | US-001 | 1 | P3 | REL-001 | Minor | Draft |
| BUG-005 | Defect | Revisar gastos | `importar` falla con un mensaje técnico con más de 100 000 filas | US-001 | 1 | P3 | REL-001 | Minor | Draft |
| BUG-006 | Defect | Revisar gastos | `importar` muestra un mensaje técnico en inglés si la ruta es una carpeta | US-001 | 1 | P3 | REL-001 | Minor | Draft |
| BUG-007 | Defect | Revisar gastos | `agregar` sin fecha guarda la de UTC, que puede ser la de otro día | — | 1 | P3 | REL-001 | Minor | Draft |
| CH-001 | Chore | Revisar gastos | `resumen` y `lista` en columnas alineadas, con los importes a la derecha | US-001 | 1 | P2 | REL-001 | — | Draft |

## Epics
| Epic | What the user does |
|---|---|
| Revisar gastos | Ve cuánto gasta y en qué |
