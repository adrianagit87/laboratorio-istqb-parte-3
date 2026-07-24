import { expect, test } from "@playwright/test";

test("registro → checkout → entrega del pedido", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Nombre de usuario").fill("adrianaqa");
  await page.getByLabel("Email").fill("adriana@example.com");
  await page.getByLabel("Contraseña").fill("segura123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.locator("#registration-result")).toHaveText(
    "Cuenta creada correctamente",
  );

  await expect(page.getByLabel("Usuario autenticado")).toBeChecked();
  await page.getByLabel("Producto con stock").check();
  await page.getByLabel("Pago aprobado").check();
  await page.getByRole("button", { name: "Confirmar compra" }).click();
  await expect(page.locator("#checkout-result")).toHaveText("ORDER_CREATED");

  for (const action of ["Pagar", "Preparar", "Enviar", "Entregar"]) {
    await page.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(page.locator("#order-state")).toHaveText("ENTREGADO");
});
