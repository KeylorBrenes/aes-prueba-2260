# Plan de pruebas de aceptación — US-001

- **Versión de la historia:** primera versión, 2026-12-26, con D-01 a D-15
- **Track:** T2
- **Preparado por:** QA
- **Estado:** Borrador

## Fuente contractual
`specs/US-001/US-001.md` (criterios y decisiones) y `specs/US-001/plan.md` (contrato de interfaz).

## Trazabilidad
No hay Playwright: cada criterio tiene su comando de verificación. Cada uno usa su propio directorio temporal y su `GASTOS_ARCHIVO`, y lo borra al terminar.

| Criterio | Comando | Qué comprueba |
|---|---|---|
| AC-01 | `specs/US-001/AC-01.verify` | Sumas, orden, primera forma, `Total`, sin escribir; propiedad con 8 semillas |
| AC-02 | `specs/US-001/AC-02.verify` | Archivo ausente y `[]` |
| AC-03 | `specs/US-001/AC-03.verify` | Importación correcta, datos guardados y `resumen` posterior |
| AC-04 | `specs/US-001/AC-04.verify` | Fila mala u otra cabecera: `Fila N:` y datos intactos |
| AC-05 | `specs/US-001/AC-05.verify` | Archivo inexistente (y sin argumento) |

## Pruebas de caracterización
Ninguna.

## Casos negativos y de límite
Los casos de la revisión independiente van dentro del `.verify` de su criterio, con el comentario `@adversarial`. Según D-15, `"12,50"` entre comillas se comprueba como aceptado (AC-03); sin comillas son cinco datos y se rechaza (AC-04).

## Riesgo y propiedades
| Propiedad | Generador | Oráculo independiente | Contraejemplo mínimo |
|---|---|---|---|
| La suma por categoría y el total se conservan; orden no creciente (AC-01) | Listas de 3 a 22 gastos, semillas 1 a 8, grupos de formas fijados a mano | Suma directa en céntimos | `Comida 0,10` + `comida 0,20` = `0,30` |
| Importación todo o nada (AC-03, AC-04) | Casos fijos | Datos anteriores más N filas, o los mismos bytes | Fila buena seguida de una mala |
| Reintento (AC-03) | Importar dos veces | D-03: se guarda dos veces | El mismo archivo dos veces |

Para repetirlo: `bash ci/run-verify.sh red . specs/US-001/*.verify` (tras implementar, `green`). Las semillas son fijas; el mensaje del fallo dice la semilla.

## Regresión relevante
`agregar` y `lista` se conservan y quedan fuera del RED: las cubre `node --test` (`test/`). El caso diferencial propuesto para ellas no se convierte en comando.

## Seguridad y autorización
No aplica: herramienta local, sin usuarios ni red.

## Automatización y entorno
Bash y Node, sin librerías. Cada comando tarda segundos y no construye nada.

## Supuestos que necesitan decisión

| # | Supuesto | Visible / interno | Pruebas afectadas | Propuesta | Decisión (D-NN) |
|---|---|---|---|---|---|
| S-1 | `importar` sin argumento muestra `Uso: gastos importar <archivo.csv>`. Está en el contrato, pero ningún criterio de la historia lo dice | Visible | AC-05 | Aceptarlo como parte de AC-05; si no, quitar esa comprobación | |
| S-2 | Los textos exactos de `No existe el archivo: <ruta>` (con la ruta tal como se escribió) y de la cabecera mala vienen del contrato; la historia solo pide nombrar el archivo y `Fila N:` | Visible | AC-04, AC-05 | Los del contrato | |
| S-3 | El motivo de una fila mala es libre: se exige `Fila N: ` más un texto, en una sola línea | Visible | AC-04 | Dejar el texto al programador | |
| S-4 | Cada salida acaba en un salto de línea y, si la orden va bien, no hay nada en stderr | Interno | AC-01, AC-02, AC-03, AC-05 | Mantenerlo | |
| S-5 | Los gastos importados se guardan con exactamente `fecha`, `concepto`, `importe` y `categoria`; el orden de las claves no importa | Interno | AC-03 | Mantenerlo | |
| S-6 | No se comprueba si importar solo la cabecera, sin archivo de datos, lo crea: ni la historia ni el contrato lo dicen | Interno | AC-03 | Dejarlo libre | |

## RED confirmado

- Comando: `bash ci/run-verify.sh red . specs/US-001/*.verify`
- Commit base: `e2bb826` (con los `.verify` sin confirmar)
- Resultado: código 0. Los cinco fallan porque `resumen` e `importar` no existen (responde `Uso: gastos agregar | lista`).
- Salida literal:

```text
── specs/US-001/AC-01.verify (red)
   │ node:internal/modules/run_main:111
   │     triggerUncaughtException(
   │     ^
   │ 
   │ AssertionError [ERR_ASSERTION]: mayúsculas distintas, primera forma escrita
   │ + actual - expected
   │ 
   │   [
   │ +   1,
   │ +   'Uso: gastos agregar | lista\n',
   │ -   0,
   │     '',
   │ -   'Transporte  10,00\nOcio  5,00\nComida  0,30\nTotal  15,30\n'
   │   ]
   │ 
   │     at comprobar (file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:16:10)
   │     at file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:20:1
   │     at ModuleJob.run (node:internal/modules/esm/module_job:574:25)
   │     at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
   │     at async node:internal/modules/esm/loader:232:26
   │     at async ModuleLoader.executeModuleJob (node:internal/modules/esm/loader:229:20)
   │     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) {
   │   generatedMessage: false,
   │   code: 'ERR_ASSERTION',
   │   actual: [ 1, 'Uso: gastos agregar | lista\n', '' ],
   │   expected: [
   │     0,
   │     '',
   │     'Transporte  10,00\nOcio  5,00\nComida  0,30\nTotal  15,30\n'
   │   ],
   │   operator: 'deepStrictEqual',
   │   diff: 'simple'
   │ }
   │ 
   │ Node.js v26.15.0
OK   [verify] specs/US-001/AC-01.verify (code 1)
── specs/US-001/AC-02.verify (red)
   │ node:internal/modules/run_main:111
   │     triggerUncaughtException(
   │     ^
   │ 
   │ AssertionError [ERR_ASSERTION]: sin archivo
   │ + actual - expected
   │ 
   │   [
   │ +   1,
   │ +   'Uso: gastos agregar | lista\n',
   │ -   0,
   │     '',
   │ -   'No hay gastos\n'
   │   ]
   │ 
   │     at resumen (file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:14:10)
   │     at file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:18:1
   │     at ModuleJob.run (node:internal/modules/esm/module_job:574:25)
   │     at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
   │     at async node:internal/modules/esm/loader:232:26
   │     at async ModuleLoader.executeModuleJob (node:internal/modules/esm/loader:229:20)
   │     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) {
   │   generatedMessage: false,
   │   code: 'ERR_ASSERTION',
   │   actual: [ 1, 'Uso: gastos agregar | lista\n', '' ],
   │   expected: [ 0, '', 'No hay gastos\n' ],
   │   operator: 'deepStrictEqual',
   │   diff: 'simple'
   │ }
   │ 
   │ Node.js v26.15.0
OK   [verify] specs/US-001/AC-02.verify (code 1)
── specs/US-001/AC-03.verify (red)
   │ node:internal/modules/run_main:111
   │     triggerUncaughtException(
   │     ^
   │ 
   │ AssertionError [ERR_ASSERTION]: "fecha,concepto,importe,categoria\n2026-12-01,\"Pan, leche, huevos\",12.50,Comida\n2026-12-02,Bus,1.20,Transporte\n"
   │ + actual - expected
   │ 
   │   [
   │ +   1,
   │ +   'Uso: gastos agregar | lista\n',
   │ -   0,
   │     '',
   │ -   'Importados: 2 gastos\n'
   │   ]
   │ 
   │     at importar (file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:19:10)
   │     at file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:26:1
   │     at ModuleJob.run (node:internal/modules/esm/module_job:574:25)
   │     at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
   │     at async node:internal/modules/esm/loader:232:26
   │     at async ModuleLoader.executeModuleJob (node:internal/modules/esm/loader:229:20)
   │     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) {
   │   generatedMessage: false,
   │   code: 'ERR_ASSERTION',
   │   actual: [ 1, 'Uso: gastos agregar | lista\n', '' ],
   │   expected: [ 0, '', 'Importados: 2 gastos\n' ],
   │   operator: 'deepStrictEqual',
   │   diff: 'simple'
   │ }
   │ 
   │ Node.js v26.15.0
OK   [verify] specs/US-001/AC-03.verify (code 1)
── specs/US-001/AC-04.verify (red)
   │ node:internal/modules/run_main:111
   │     triggerUncaughtException(
   │     ^
   │ 
   │ AssertionError [ERR_ASSERTION]: "fecha,concepto,importe,categoria\n2026-12-01,Pan,1,Comida\n2026-13-01,b,1,Comida\n"
   │     at rechaza (file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:23:10)
   │     at file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:31:1
   │     at ModuleJob.run (node:internal/modules/esm/module_job:574:25)
   │     at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
   │     at async node:internal/modules/esm/loader:232:26
   │     at async ModuleLoader.executeModuleJob (node:internal/modules/esm/loader:229:20)
   │     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) {
   │   generatedMessage: false,
   │   code: 'ERR_ASSERTION',
   │   actual: 'Uso: gastos agregar | lista\n',
   │   expected: /^Fila 3: \S[^\n]*\n$/,
   │   operator: 'match',
   │   diff: 'simple'
   │ }
   │ 
   │ Node.js v26.15.0
OK   [verify] specs/US-001/AC-04.verify (code 1)
── specs/US-001/AC-05.verify (red)
   │ node:internal/modules/run_main:111
   │     triggerUncaughtException(
   │     ^
   │ 
   │ AssertionError [ERR_ASSERTION]: importar no-existe.csv
   │ + actual - expected
   │ 
   │   [
   │     1,
   │     '',
   │ +   'Uso: gastos agregar | lista\n'
   │ -   'No existe el archivo: no-existe.csv\n'
   │   ]
   │ 
   │     at falla (file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:15:10)
   │     at file:///home/phaethon/.cache/aes-lab/prueba/.aes/worktrees/qa-US-001/[eval1]:19:1
   │     at ModuleJob.run (node:internal/modules/esm/module_job:574:25)
   │     at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
   │     at async node:internal/modules/esm/loader:232:26
   │     at async ModuleLoader.executeModuleJob (node:internal/modules/esm/loader:229:20)
   │     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) {
   │   generatedMessage: false,
   │   code: 'ERR_ASSERTION',
   │   actual: [ 1, '', 'Uso: gastos agregar | lista\n' ],
   │   expected: [ 1, '', 'No existe el archivo: no-existe.csv\n' ],
   │   operator: 'deepStrictEqual',
   │   diff: 'simple'
   │ }
   │ 
   │ Node.js v26.15.0
OK   [verify] specs/US-001/AC-05.verify (code 1)
AES verify (red): OK
```

## Protección
`specs/US-001/*.verify`, protegidos como pruebas. No hay suite oculta.

## Aprobación
- QA: preparado
- Responsable humano: pendiente
