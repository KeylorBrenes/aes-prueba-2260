# Perfil del proyecto — Gastos

- **AES version:** 2.26.0
- **Project language (`AES_LANG`):** es
- **Product owner / human approver:** KeylorBrenes
- **Repository:** https://github.com/KeylorBrenes/aes-prueba-2260
- **Branches (07 §7):** `main` y `dev`, protegidas
- **Para qué:** probar AES de punta a punta con tareas de minutos. No es un producto.

## Stack
- Node LTS, JavaScript sin compilación, `node --test`. Los datos, en un archivo JSON.

## Stack adapter (05 §14)
- Ecosystems: npm (`npm audit`). Languages: javascript (`node --check` y `node --test`). Tools: node y npm, con `actions/setup-node` en la CI.

## Quality and tests
- Unit tests: `node --test`
- E2E / acceptance: `.verify` por criterio (05 §12), sin Playwright
- Production budget per task: 60 líneas, tolerancia 25 %

## Skills and tools (06 §6.2)
Las de AES y Graphify (el mapa del código). Ninguna más.

## Code review (05 §7.1)
Open Code Review por delegación, dentro del verificador. Sin segunda revisión en la CI.

## Defects and stabilization gate (02 §9)
Límite de 5 menores abiertos; `ci/defect-gate.sh`.

## Feedback speed (05 §13)
La CI de una tarea, menos de 2 minutos.

## Layered controls (06 §9)
Los de la implementación de referencia, sin cambios.

## AES exceptions
| Rule | Reason | Risk | Mitigation | Approver | Review/expiry |
|---|---|---|---|---|---|
