# Matriz de trazabilidad

Cerrada después de implementar y ejecutar la suite. Los IDs son reales: apuntan
al archivo y la línea donde vive cada prueba.

**Total: 30 pruebas, 30 en verde (Chromium).**

## 1. Requisito → técnica → prueba

| Requisito | Técnica                    | Prueba que lo verifica                                                                  | Archivo                                            |
| --------- | -------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| REG-01    | Partición + valores límite | `usuario demasiado corto` + `username: longitud 2/3/20/21`                              | `tests/registro.spec.ts:50,86`                     |
| REG-02    | Partición de equivalencia  | `email sin arroba`, `email sin dominio`, `email con espacios`                           | `tests/registro.spec.ts:50`                        |
| REG-03    | Partición + valores límite | `contraseña demasiado corta` + `password: longitud 7/8/20/21`                           | `tests/registro.spec.ts:50,86`                     |
| REG-04    | Partición de equivalencia  | `acumula los códigos de todos los campos inválidos`                                     | `tests/registro.spec.ts:60`                        |
| REG-05    | E2E                        | `registro → checkout → entrega del pedido` (asserta el check de autenticado)            | `tests/e2e.spec.ts:3`                              |
| CHK-01    | Tabla de decisión          | `R8: devuelve ORDER_CREATED`                                                            | `tests/checkout.spec.ts:18`                        |
| CHK-02    | Tabla de decisión          | `R1`, `R2`, `R3`, `R4`                                                                  | `tests/checkout.spec.ts:18`                        |
| CHK-03    | Tabla de decisión          | `R5`, `R6`                                                                              | `tests/checkout.spec.ts:18`                        |
| CHK-04    | Tabla de decisión          | `R7: devuelve PAYMENT_REJECTED`                                                         | `tests/checkout.spec.ts:18`                        |
| CHK-05    | Tabla de decisión + E2E    | `R8` + flujo E2E completo                                                               | `tests/checkout.spec.ts:18`, `tests/e2e.spec.ts:3` |
| ORD-01    | Transición de estados      | `recorre el flujo válido hasta ENTREGADO`                                               | `tests/pedido.spec.ts:8`                           |
| ORD-02    | Transición de estados      | `recorre el flujo válido hasta ENTREGADO`                                               | `tests/pedido.spec.ts:8`                           |
| ORD-03    | Transición de estados      | `recorre el flujo válido hasta ENTREGADO`                                               | `tests/pedido.spec.ts:8`                           |
| ORD-04    | Transición de estados      | `recorre el flujo válido hasta ENTREGADO`                                               | `tests/pedido.spec.ts:8`                           |
| ORD-05    | Transición de estados      | `permite cancelar un pedido creado` + `permite cancelar un pedido pagado`               | `tests/pedido.spec.ts:31,38`                       |
| ORD-06    | Transición de estados      | `rechaza una transición inválida sin cambiar el estado`                                 | `tests/pedido.spec.ts:22`                          |
| ORD-07    | Transición de estados      | `no permite modificar un pedido cancelado` + `no permite modificar un pedido entregado` | `tests/pedido.spec.ts:46,58`                       |

Cada requisito tiene al menos una prueba. Cada prueba responde a un requisito.
Ninguna de las dos columnas tiene filas huérfanas.

## 2. Conteo por técnica

| Técnica                    | Pruebas | Archivo                  |
| -------------------------- | ------- | ------------------------ |
| Partición de equivalencia  | 6       | `tests/registro.spec.ts` |
| Análisis de valores límite | 8       | `tests/registro.spec.ts` |
| Tabla de decisión          | 8       | `tests/checkout.spec.ts` |
| Transición de estados      | 6       | `tests/pedido.spec.ts`   |
| E2E conectado              | 1       | `tests/e2e.spec.ts`      |
| **Total**                  | **30**  |                          |

Los IDs `R1..R8` de `tests/checkout.spec.ts` son los mismos de la tabla de
decisión en `diseno-de-pruebas.md`: cuentan en binario ascendente desde
No/No/No hasta Sí/Sí/Sí. Si cambias uno, cambia el otro.

## 3. Los huecos que la matriz destapó

La primera versión de esta suite tenía 25 pruebas y **las 25 pasaban**. Cuando
se llenó esta matriz, aparecieron cuatro requisitos con cobertura incompleta que
el verde no dejaba ver:

| Hueco encontrado | Lo que faltaba                                                                                                            | Prueba que lo cerró                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| REG-04           | Ninguna prueba enviaba dos o tres campos inválidos a la vez, así que la palabra "todos" del requisito nunca se verificaba | `acumula los códigos de todos los campos inválidos` |
| REG-02           | El diseño definía `adriana@` y `adriana @example.com`; solo se automatizó el caso sin `@`                                 | `email sin dominio`, `email con espacios`           |
| ORD-05           | Solo se cancelaba desde `CREADO`; el requisito también declara `PAGADO`                                                   | `permite cancelar un pedido pagado`                 |
| ORD-07           | Solo se probaba que `CANCELADO` es terminal; faltaba `ENTREGADO`                                                          | `no permite modificar un pedido entregado`          |

De 25 a 30 pruebas. El código de la aplicación no cambió ni una línea: los cinco
casos nuevos pasaron a la primera. No había bugs escondidos — había requisitos
que nadie estaba mirando.

## 4. Prueba de que la suite sabe fallar

Un test que pasa el día que lo escribes no ha demostrado nada. Hay dos
regresiones controladas documentadas en este laboratorio:

| Cambio inyectado                                  | Qué pasó                                                                                | Evidencia                       |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------- |
| Máximo de `username` de 20 a 21                   | Falló el caso de longitud 21 (`n+1`); el resto siguió verde                             | `evidencia-regresion-roja.txt`  |
| Mostrar `errors[0]` en vez de `errors.join(", ")` | Falló **solo** `acumula los códigos de todos los campos inválidos`: 1 falló, 29 pasaron | `evidencia-regresion-reg04.txt` |

La segunda es la más reveladora. Los tres casos de un solo campo inválido
siguieron en verde con el bug puesto, porque cada uno seguía viendo su propio
código de error. Sin la prueba que cierra REG-04, esa regresión llega a
producción con la suite entera en verde y nadie se entera.

30 en verde no significa cobertura completa. Significa que lo que decidiste
probar, funciona. La matriz es lo que te dice si decidiste bien.
