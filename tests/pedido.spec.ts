import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reiniciar" }).click();
});

test("recorre el flujo válido hasta ENTREGADO", async ({ page }) => {
  const flow = [
    { action: "Pagar", state: "PAGADO" },
    { action: "Preparar", state: "PREPARANDO" },
    { action: "Enviar", state: "ENVIADO" },
    { action: "Entregar", state: "ENTREGADO" },
  ];

  for (const step of flow) {
    await page.getByRole("button", { name: step.action, exact: true }).click();
    await expect(page.locator("#order-state")).toHaveText(step.state);
  }
});

test("rechaza una transición inválida sin cambiar el estado", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Enviar", exact: true }).click();

  await expect(page.locator("#order-result")).toHaveText(
    "TRANSITION_NOT_ALLOWED: CREADO + SHIP",
  );
  await expect(page.locator("#order-state")).toHaveText("CREADO");
});

test("permite cancelar un pedido creado", async ({ page }) => {
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(page.locator("#order-state")).toHaveText("CANCELADO");
});

// ORD-05 declara la cancelación desde CREADO y desde PAGADO. Probar solo la
// primera deja la mitad del requisito sin verificar.
test("permite cancelar un pedido pagado", async ({ page }) => {
  await page.getByRole("button", { name: "Pagar", exact: true }).click();
  await expect(page.locator("#order-state")).toHaveText("PAGADO");

  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(page.locator("#order-state")).toHaveText("CANCELADO");
});

test("no permite modificar un pedido cancelado", async ({ page }) => {
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await page.getByRole("button", { name: "Pagar", exact: true }).click();

  await expect(page.locator("#order-result")).toHaveText(
    "TRANSITION_NOT_ALLOWED: CANCELADO + PAY",
  );
  await expect(page.locator("#order-state")).toHaveText("CANCELADO");
});

// ORD-07 declara DOS estados terminales. CANCELADO ya estaba cubierto;
// ENTREGADO se llega por el camino largo y también tiene que rechazar todo.
test("no permite modificar un pedido entregado", async ({ page }) => {
  for (const action of ["Pagar", "Preparar", "Enviar", "Entregar"]) {
    await page.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(page.locator("#order-state")).toHaveText("ENTREGADO");

  await page.getByRole("button", { name: "Pagar", exact: true }).click();

  await expect(page.locator("#order-result")).toHaveText(
    "TRANSITION_NOT_ALLOWED: ENTREGADO + PAY",
  );
  await expect(page.locator("#order-state")).toHaveText("ENTREGADO");
});
