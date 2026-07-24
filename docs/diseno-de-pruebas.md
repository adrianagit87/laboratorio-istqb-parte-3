# Diseño de pruebas antes de automatizar

## 1. Particiones de equivalencia — registro

| Campo      | Partición             | Ejemplo representativo    | Resultado |
| ---------- | --------------------- | ------------------------- | --------- |
| Usuario    | Menos de 3 caracteres | `qa`                      | Rechazado |
| Usuario    | Entre 3 y 20          | `adrianaqa`               | Aceptado  |
| Usuario    | Más de 20             | `usuario_con_mas_de_20`   | Rechazado |
| Email      | Formato válido        | `adriana@example.com`     | Aceptado  |
| Email      | Sin `@`               | `sin-arroba.example.com`  | Rechazado |
| Email      | Sin dominio           | `adriana@`                | Rechazado |
| Email      | Con espacios          | `adriana @example.com`    | Rechazado |
| Contraseña | Menos de 8            | `Clave7!`                 | Rechazado |
| Contraseña | Entre 8 y 20          | `Clave123!`               | Aceptado  |
| Contraseña | Más de 20             | `ClaveDemasiadoLarga123!` | Rechazado |

## 2. Valores límite — registro

Para usuario (3..20): `2, 3, 4, 19, 20, 21`.  
Para contraseña (8..20): `7, 8, 9, 19, 20, 21`.

## 3. Tabla de decisión — checkout

| Regla | Autenticado | Stock | Pago aprobado | Resultado          |
| ----- | ----------- | ----- | ------------- | ------------------ |
| R1    | No          | No    | No            | `LOGIN_REQUIRED`   |
| R2    | No          | No    | Sí            | `LOGIN_REQUIRED`   |
| R3    | No          | Sí    | No            | `LOGIN_REQUIRED`   |
| R4    | No          | Sí    | Sí            | `LOGIN_REQUIRED`   |
| R5    | Sí          | No    | No            | `OUT_OF_STOCK`     |
| R6    | Sí          | No    | Sí            | `OUT_OF_STOCK`     |
| R7    | Sí          | Sí    | No            | `PAYMENT_REJECTED` |
| R8    | Sí          | Sí    | Sí            | `ORDER_CREATED`    |

La tabla completa conserva las ocho reglas para enseñar de dónde sale `2³`. Después se explicará que R1-R4 y R5-R6 pueden reducirse cuando las demás condiciones no afectan el resultado.

## 4. Transición de estados — pedido

| Estado actual | Acción  | Estado siguiente | Tipo     |
| ------------- | ------- | ---------------- | -------- |
| CREADO        | PAY     | PAGADO           | Válida   |
| CREADO        | CANCEL  | CANCELADO        | Válida   |
| PAGADO        | PREPARE | PREPARANDO       | Válida   |
| PAGADO        | CANCEL  | CANCELADO        | Válida   |
| PREPARANDO    | SHIP    | ENVIADO          | Válida   |
| ENVIADO       | DELIVER | ENTREGADO        | Válida   |
| CREADO        | SHIP    | CREADO           | Inválida |
| PAGADO        | DELIVER | PAGADO           | Inválida |
| PREPARANDO    | CANCEL  | PREPARANDO       | Inválida |
| ENVIADO       | CANCEL  | ENVIADO          | Inválida |
| ENTREGADO     | PAY     | ENTREGADO        | Inválida |
| CANCELADO     | PAY     | CANCELADO        | Inválida |
