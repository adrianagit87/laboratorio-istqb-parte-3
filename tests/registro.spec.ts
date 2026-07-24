import { expect, test } from "@playwright/test";

const validUser = {
  username: "adrianaqa",
  email: "adriana@example.com",
  password: "segura123",
};

async function submitRegistration(
  page: import("@playwright/test").Page,
  data: typeof validUser,
) {
  await page.getByLabel("Nombre de usuario").fill(data.username);
  await page.getByLabel("Email").fill(data.email);
  await page.getByLabel("Contraseña").fill(data.password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
}

test.describe("Registro — particiones de equivalencia", () => {
  const cases = [
    {
      name: "datos válidos",
      data: validUser,
      expected: "Cuenta creada correctamente",
    },
    {
      name: "usuario demasiado corto",
      data: { ...validUser, username: "ab" },
      expected: "USERNAME_LENGTH",
    },
    {
      name: "email sin arroba",
      data: { ...validUser, email: "sin-arroba.example.com" },
      expected: "EMAIL_INVALID",
    },
    {
      name: "email sin dominio",
      data: { ...validUser, email: "adriana@" },
      expected: "EMAIL_INVALID",
    },
    {
      name: "email con espacios",
      data: { ...validUser, email: "adriana @example.com" },
      expected: "EMAIL_INVALID",
    },
    {
      name: "contraseña demasiado corta",
      data: { ...validUser, password: "1234567" },
      expected: "PASSWORD_LENGTH",
    },
  ];

  for (const { name, data, expected } of cases) {
    test(name, async ({ page }) => {
      await page.goto("/");
      await submitRegistration(page, data);
      await expect(page.locator("#registration-result")).toContainText(
        expected,
      );
    });
  }
});

// REG-04 exige mostrar los códigos de TODOS los errores, no solo el primero.
// Un caso con un único campo inválido nunca puede demostrar eso.
test("acumula los códigos de todos los campos inválidos", async ({ page }) => {
  await page.goto("/");
  await submitRegistration(page, {
    username: "ab",
    email: "sin-arroba.example.com",
    password: "1234567",
  });

  await expect(page.locator("#registration-result")).toHaveText(
    "Registro rechazado: USERNAME_LENGTH, EMAIL_INVALID, PASSWORD_LENGTH",
  );
});

test.describe("Registro — análisis de valores límite", () => {
  const boundaries = [
    { field: "username", length: 2, valid: false },
    { field: "username", length: 3, valid: true },
    { field: "username", length: 20, valid: true },
    { field: "username", length: 21, valid: false },
    { field: "password", length: 7, valid: false },
    { field: "password", length: 8, valid: true },
    { field: "password", length: 20, valid: true },
    { field: "password", length: 21, valid: false },
  ] as const;

  for (const boundary of boundaries) {
    test(`${boundary.field}: longitud ${boundary.length}`, async ({ page }) => {
      const data = {
        ...validUser,
        [boundary.field]: "a".repeat(boundary.length),
      };

      await page.goto("/");
      await submitRegistration(page, data);

      await expect(page.locator("#registration-result")).toContainText(
        boundary.valid
          ? "Cuenta creada correctamente"
          : `${boundary.field.toUpperCase()}_LENGTH`,
      );
    });
  }
});
