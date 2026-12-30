import { expect, test } from "@playwright/test";

test("base layout and marketplace shell load", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();
  await page.goto("/marketplace");
  await expect(page.getByText("Construction & architecture marketplace")).toBeVisible();
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`homepage services render in English and French on ${viewport.name}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });

    await context.addCookies([{ name: "NEXT_LOCALE", value: "en", domain: "localhost", path: "/" }]);
    const englishPage = await context.newPage();
    await englishPage.goto("http://localhost:3000/");
    await expect(englishPage.getByRole("heading", { name: "Construction and property guidance in Sierra Leone." })).toBeVisible();
    await expect(englishPage.getByText("Support for every stage of your project")).toBeVisible();
    await expect(englishPage.locator("#building-services").getByRole("link", { name: /Contact Us/ })).toHaveCount(6);

    await context.clearCookies();
    await context.addCookies([{ name: "NEXT_LOCALE", value: "fr", domain: "localhost", path: "/" }]);
    const frenchPage = await context.newPage();
    await frenchPage.goto("http://localhost:3000/");
    await expect(frenchPage.getByRole("heading", { name: "Accompagnement en construction et immobilier en Sierra Leone." })).toBeVisible();
    await expect(frenchPage.getByText("Un accompagnement à chaque étape de votre projet")).toBeVisible();
    await expect(frenchPage.locator("#building-services").getByRole("link", { name: /Nous contacter/ })).toHaveCount(6);

    await context.close();
  });

  test(`signup is responsive and translated in English and French on ${viewport.name}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });

    for (const locale of [
      { value: "en", title: "Sign up", accountType: "Account type", professional: "Professional", category: "Professional category" },
      { value: "fr", title: "Inscription", accountType: "Type de compte", professional: "Professionnel", category: "Catégorie professionnelle" },
    ]) {
      await context.clearCookies();
      await context.addCookies([{ name: "NEXT_LOCALE", value: locale.value, domain: "localhost", path: "/" }]);
      const page = await context.newPage();
      await page.goto("http://localhost:3000/signup");
      await expect(page.getByRole("heading", { name: locale.title })).toBeVisible();
      await expect(page.getByRole("group", { name: locale.accountType })).toBeVisible();
      await expect(page.locator('input[name="country"]')).toBeVisible();
      await page.getByRole("radio", { name: locale.professional }).check();
      await expect(page.getByLabel(locale.category)).toBeVisible();
      await page.close();
    }

    await context.close();
  });
}

test("contact form is available without sign-in in English and French", async ({ browser }) => {
  for (const locale of [
    { value: "en", title: "Contact Heavens Inc.", partner: "Sign up as a professional" },
    { value: "fr", title: "Contacter Heavens Inc.", partner: "S'inscrire comme professionnel" },
  ]) {
    const context = await browser.newContext();
    await context.addCookies([{ name: "NEXT_LOCALE", value: locale.value, domain: "localhost", path: "/" }]);
    const page = await context.newPage();
    await page.goto("http://localhost:3000/contact");
    await expect(page.getByRole("heading", { name: locale.title })).toBeVisible();
    await expect(page.locator('form input[name="name"]')).toBeVisible();
    await expect(page.getByRole("link", { name: locale.partner })).toBeVisible();
    await context.close();
  }
});
