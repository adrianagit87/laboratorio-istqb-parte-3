# Solución del ejercicio de suscripciones de la Parte 2

## Estados

```text
GRATUITA ──upgrade──> BÁSICA ──upgrade──> PREMIUM
    │                    │                    │
    └────upgrade─────────┘                    │
    │                    │                    │
    └────cancelar────────┴────cancelar────────┴──> CANCELADA

Cualquier plan activo ──falta de pago──> SUSPENDIDA
SUSPENDIDA ──reactivar──> plan activo anterior
SUSPENDIDA ──cancelar──> CANCELADA
```

## Transiciones válidas

| Desde                   | Acción          | Hacia         |
| ----------------------- | --------------- | ------------- |
| GRATUITA                | upgrade básico  | BÁSICA        |
| GRATUITA                | upgrade premium | PREMIUM       |
| BÁSICA                  | upgrade premium | PREMIUM       |
| GRATUITA/BÁSICA/PREMIUM | cancelar        | CANCELADA     |
| GRATUITA/BÁSICA/PREMIUM | falta de pago   | SUSPENDIDA    |
| SUSPENDIDA              | reactivar       | Plan anterior |
| SUSPENDIDA              | cancelar        | CANCELADA     |

## Transiciones inválidas representativas

- PREMIUM → BÁSICA: downgrade no permitido.
- BÁSICA → GRATUITA: downgrade no permitido.
- CANCELADA → cualquier plan: estado terminal en el alcance del ejercicio.
- SUSPENDIDA → PREMIUM por upgrade: primero debe reactivarse al plan anterior.

## Datos de prueba

```typescript
const subscriptionTransitions = [
  {
    from: "GRATUITA",
    action: "UPGRADE_BASIC",
    expected: "BÁSICA",
    valid: true,
  },
  {
    from: "GRATUITA",
    action: "UPGRADE_PREMIUM",
    expected: "PREMIUM",
    valid: true,
  },
  {
    from: "BÁSICA",
    action: "UPGRADE_PREMIUM",
    expected: "PREMIUM",
    valid: true,
  },
  {
    from: "PREMIUM",
    action: "DOWNGRADE_BASIC",
    expected: "PREMIUM",
    valid: false,
  },
  { from: "SUSPENDIDA", action: "CANCEL", expected: "CANCELADA", valid: true },
];
```

## Bonus: upgrade Premium

Tres condiciones binarias —tarjeta válida, email verificado y ausencia de deuda— producen:

```text
2³ = 8 reglas
```

Solo la combinación `Sí / Sí / Sí` aprueba el upgrade. Antes de reducir la tabla se escriben las ocho reglas para no esconder ninguna combinación.
