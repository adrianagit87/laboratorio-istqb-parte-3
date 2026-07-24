# Requisitos verificables del laboratorio

## Registro

- **REG-01:** El nombre de usuario acepta entre 3 y 20 caracteres, ambos límites incluidos.
- **REG-02:** El email debe contener texto antes de `@`, texto después de `@`, un punto y texto después del punto; no acepta espacios.
- **REG-03:** La contraseña acepta entre 8 y 20 caracteres, ambos límites incluidos.
- **REG-04:** Si cualquier campo incumple su regla, el registro se rechaza y muestra los códigos de todos los errores encontrados.
- **REG-05:** Un registro válido marca al usuario como autenticado para el checkout.

## Checkout

- **CHK-01:** Una compra solo crea pedido si el usuario está autenticado, hay stock y el pago fue aprobado.
- **CHK-02:** Sin autenticación, el resultado es `LOGIN_REQUIRED` aunque las otras condiciones sean verdaderas.
- **CHK-03:** Con autenticación y sin stock, el resultado es `OUT_OF_STOCK`.
- **CHK-04:** Con autenticación, stock y pago rechazado, el resultado es `PAYMENT_REJECTED`.
- **CHK-05:** Si las tres condiciones son verdaderas, el resultado es `ORDER_CREATED` y el pedido queda en `CREADO`.

## Seguimiento del pedido

- **ORD-01:** `CREADO` permite pagar y pasa a `PAGADO`.
- **ORD-02:** `PAGADO` permite preparar y pasa a `PREPARANDO`.
- **ORD-03:** `PREPARANDO` permite enviar y pasa a `ENVIADO`.
- **ORD-04:** `ENVIADO` permite entregar y pasa a `ENTREGADO`.
- **ORD-05:** `CREADO` y `PAGADO` permiten cancelar y pasan a `CANCELADO`.
- **ORD-06:** Cualquier acción no declarada para el estado actual se rechaza con `TRANSITION_NOT_ALLOWED` y no cambia el estado.
- **ORD-07:** `ENTREGADO` y `CANCELADO` son estados terminales.
