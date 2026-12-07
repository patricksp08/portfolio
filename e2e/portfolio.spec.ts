import { expect, test } from "@playwright/test";

test("landing page and assistant", async ({ page }) => {
  await page.route("**/api/chat", async (route) => {
    const body = [
      `event: sources`,
      `data: ${JSON.stringify({
        sources: [{ file: "perfil.md", section: "Identidade", excerpt: "Nome: Patrick Almeida." }],
      })}`,
      "",
      `event: delta`,
      `data: ${JSON.stringify({ text: "Patrick Almeida é desenvolvedor full stack." })}`,
      "",
      `event: done`,
      `data: {}`,
      "",
    ].join("\n");
    await route.fulfill({
      status: 200,
      headers: { "content-type": "text/event-stream" },
      body,
    });
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Patrick Almeida" })).toBeVisible();
  await expect(page.getByText("cerca de 4,5 anos de experiência")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Agência RC Marketing" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "W4 Consultoria" })).toBeVisible();
  await expect(page.getByText("TODO: [PREENCHER] public/cv/patrick-almeida-pt.pdf")).toBeVisible();
  await expect(page.getByText(/salário/i)).toHaveCount(0);

  await page.evaluate(() => {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", "light");
  });
  await page.getByRole("button", { name: "Alternar tema" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page
    .getByRole("button", { name: "Qual a experiência dele com alto volume de dados?" })
    .click();
  await expect(page.getByText("Patrick Almeida é desenvolvedor full stack.")).toBeVisible();
  await page.getByRole("button", { name: "perfil.md · Identidade" }).click();
  await expect(page.getByText("Nome: Patrick Almeida.")).toBeVisible();

  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(
    page.getByText("Full Stack Developer · Back-end · Applied AI.", { exact: true }),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(overflow).toBe(true);
});
