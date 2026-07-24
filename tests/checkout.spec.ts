import { expect, test } from "@playwright/test";

// El orden y los IDs son los mismos de docs/diseno-de-pruebas.md: las tres
// condiciones cuentan en binario ascendente, de No/No/No hasta Sí/Sí/Sí.
const rules = [
  {
    id: "R1",
    authenticated: false,
    inStock: false,
    payment: false,
    result: "LOGIN_REQUIRED",
  },
  {
    id: "R2",
    authenticated: false,
    inStock: false,
    payment: true,
    result: "LOGIN_REQUIRED",
  },
  {
    id: "R3",
    authenticated: false,
    inStock: true,
    payment: false,
    result: "LOGIN_REQUIRED",
  },
  {
    id: "R4",
    authenticated: false,
    inStock: true,
    payment: true,
    result: "LOGIN_REQUIRED",
  },
  {
    id: "R5",
    authenticated: true,
    inStock: false,
    payment: false,
    result: "OUT_OF_STOCK",
  },
  {
    id: "R6",
    authenticated: true,
    inStock: false,
    payment: true,
    result: "OUT_OF_STOCK",
  },
  {
    id: "R7",
    authenticated: true,
    inStock: true,
    payment: false,
    result: "PAYMENT_REJECTED",
  },
  {
    id: "R8",
    authenticated: true,
    inStock: true,
    payment: true,
    result: "ORDER_CREATED",
  },
];

test.describe("Checkout — tabla de decisión completa", () => {
  for (const rule of rules) {
    test(`${rule.id}: devuelve ${rule.result}`, async ({ page }) => {
      await page.goto("/");
      await page
        .getByLabel("Usuario autenticado")
        .setChecked(rule.authenticated);
      await page.getByLabel("Producto con stock").setChecked(rule.inStock);
      await page.getByLabel("Pago aprobado").setChecked(rule.payment);
      await page.getByRole("button", { name: "Confirmar compra" }).click();

      await expect(page.locator("#checkout-result")).toHaveText(rule.result);
    });
  }
});
