import { test, expect } from "@playwright/test"

test("serves the protected Edu3D workspace and login form", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Masuk ke Edu3D Studio" })).toBeVisible()
  await expect(page.getByLabel("Kata sandi administrator")).toHaveAttribute("type", "password")
  await expect(page.getByRole("button", { name: /Masuk/ })).toBeDisabled()
  await expect(page.getByText("Session protected · HttpOnly cookie")).toBeVisible()
})
