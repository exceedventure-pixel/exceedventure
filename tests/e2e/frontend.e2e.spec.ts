import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:3000'

test.describe('Frontend', () => {
  test('home page names the company and links to its three divisions', async ({ page }) => {
    await page.goto(BASE)
    await expect(page).toHaveTitle(/Exceed Venture/)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'A look at what we make' })).toBeVisible()
    for (const href of ['/softal-core', '/create-a-content', '/corporate-crafts']) {
      await expect(
        page.locator(`main a[href="${href}"], section a[href="${href}"]`).first(),
      ).toBeVisible()
    }
  })

  for (const [from, to] of [
    ['/creata-content', '/create-a-content'],
    ['/ventures', '/services'],
    ['/services/branding-print', '/services/brand-identity'],
    ['/automation-ai/workflow-automation', '/services/lead-automation'],
  ]) {
    test(`${from} redirects to ${to}`, async ({ request }) => {
      const res = await request.get(BASE + from, { maxRedirects: 0 })
      expect(res.status()).toBe(308)
      expect(res.headers().location).toContain(to)
    })
  }

  test('industries without client work are kept out of search', async ({ page }) => {
    await page.goto(`${BASE}/industries/ngos-development`)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await page.goto(`${BASE}/industries/energy-solar`)
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/)
  })
})
