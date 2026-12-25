import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('home page names the company and links to its three divisions', async ({ page }) => {
    await page.goto('/')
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
      const res = await request.get(from, { maxRedirects: 0 })
      expect(res.status()).toBe(308)
      expect(res.headers().location).toContain(to)
    })
  }

  test('industries without client work are kept out of search', async ({ page }) => {
    await page.goto(`/industries/ngos-development`)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await page.goto(`/industries/energy-solar`)
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/)
  })

  test('addresses from the old site still lead somewhere', async ({ request }) => {
    for (const [from, to] of [
      ['/admin', '/crm'],
      ['/admin/login', '/crm'],
      ['/blog', '/'],
      ['/blog/some-post', '/'],
    ]) {
      const res = await request.get(from!, { maxRedirects: 0 })
      expect([307, 308], from).toContain(res.status())
      expect(res.headers().location, from).toContain(to)
    }
    expect((await request.get('/api/users')).status()).toBe(404)
  })

  test('every page in the sitemap opens', async ({ request }) => {
    expect(await (await request.get('/sitemap.xml')).text()).toContain('/pages-sitemap.xml')
    const xml = await (await request.get('/pages-sitemap.xml')).text()
    const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]!).pathname)
    expect(paths.length).toBeGreaterThan(30)
    for (const path of paths) expect((await request.get(path)).status(), path).toBe(200)
  })

  test("a wrong address gets the site's own 404 page", async ({ page }) => {
    const res = await page.goto('/no-such-page')
    expect(res?.status()).toBe(404)
    await expect(page.getByRole('link', { name: 'Go home' })).toBeVisible()
    await expect(page.locator('header')).toBeVisible()
  })

  test('the picture shown when a link is shared exists', async ({ page }) => {
    await page.goto('/')
    const url = await page.locator('meta[property="og:image"]').getAttribute('content')
    const res = await page.request.get(new URL(url!).pathname)
    expect(res.headers()['content-type']).toBe('image/png')
  })
})
