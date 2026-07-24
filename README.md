# Laboratorio ISTQB con código — Parte 3

Ecommerce local mínimo con una suite Playwright que aplica las cuatro técnicas
de diseño de pruebas del Capítulo 4 del syllabus CTFL.

No depende de internet, de una web pública de terceros ni de servicios externos.
Corre entero en tu máquina y da el mismo resultado siempre.

## Requisitos

- Node.js 18 o superior
- npm

Acompaña al artículo
[ISTQB con código: las cuatro técnicas en un caso E2E real](https://calidadsinhumo.com/istqb-sin-humo/istqb-con-codigo-parte-3).

## Instalación

```bash
git clone https://github.com/adrianagit87/laboratorio-istqb-parte-3.git
cd laboratorio-istqb-parte-3
npm install
npx playwright install chromium
```

## Ejecutar la suite

```bash
npm test
```

Playwright levanta la aplicación solo (`webServer` en `playwright.config.ts`,
puerto 4173). No hace falta arrancar nada por separado.

Otras formas de correrla:

```bash
npm run test:headed    # ver el navegador mientras corre
npm run test:report    # abrir el reporte HTML de la última ejecución
npm start              # solo la app, en http://127.0.0.1:4173
```

## Qué hay dentro

```text
laboratorio-istqb-parte-3/
├── app/                  # ecommerce local: registro, checkout y pedido
│   ├── index.html
│   ├── app.js            # todas las reglas de negocio viven aquí
│   └── styles.css
├── tests/
│   ├── registro.spec.ts  # partición de equivalencia + valores límite
│   ├── checkout.spec.ts  # tabla de decisión (8 reglas)
│   ├── pedido.spec.ts    # transición de estados
│   └── e2e.spec.ts       # las tres piezas conectadas
├── docs/                 # el diseño de pruebas y la evidencia
└── server.mjs            # servidor estático, sin dependencias
```

## Cómo leer la documentación

Está pensada para leerse en este orden:

| Archivo                              | Qué contiene                                                           |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `docs/requisitos.md`                 | Los 17 requisitos verificables, numerados antes de diseñar nada        |
| `docs/diseno-de-pruebas.md`          | Particiones, valores límite, tabla de decisión y tabla de transiciones |
| `docs/trazabilidad.md`               | Requisito → técnica → prueba, con los huecos que la matriz destapó     |
| `docs/solucion-suscripciones.md`     | Solución del ejercicio de la Parte 2                                   |
| `docs/evidencia-suite-verde.txt`     | Salida real de las 30 pruebas en verde                                 |
| `docs/evidencia-regresion-roja.txt`  | Regresión en el límite de `username`                                   |
| `docs/evidencia-regresion-reg04.txt` | Regresión que solo detecta la prueba de REG-04                         |

## Reproducir las regresiones

La suite en verde no prueba que los asserts sirvan. Para comprobarlo, rompe la
aplicación a propósito y mira quién se queja.

**Regresión 1 — el límite de `username`.** En `app/app.js`, cambia el máximo de
20 a 21:

```js
if (username.length < 3 || username.length > 21) {
```

Corre `npm test`. Falla el caso `username: longitud 21`. Restaura el 20.

**Regresión 2 — los errores acumulados.** En `app/app.js`, muestra solo el
primer error:

```js
showResult(registrationResult, "error", `Registro rechazado: ${errors[0]}`);
```

Corre `npm test`. Falla **una sola** prueba: `acumula los códigos de todos los
campos inválidos`. Las otras 29 siguen en verde, incluidas las tres que envían
un campo inválido a la vez. Restaura el `errors.join(", ")`.

Esa segunda regresión es la más interesante del laboratorio: sin la prueba que
cubre REG-04, el bug pasa a producción con la suite entera en verde.

## Estado actual

30 pruebas, 30 en verde en Chromium.
