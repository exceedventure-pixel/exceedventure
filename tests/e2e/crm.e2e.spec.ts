import { expect, test, type Page } from '@playwright/test'

import { ADMIN } from '../support/e2e.mjs'

const signIn = async (page: Page, area: 'crm' | 'portal', email: string, password: string) => {
  await page.goto(`/${area}/login`)
  await page.getByPlaceholder('Email').fill(email)
  await page.getByPlaceholder('Password').fill(password)
  await page.locator('form button[type="submit"]').click()
}

const asAdmin = async (page: Page) => {
  await signIn(page, 'crm', ADMIN.email, ADMIN.password)
  await expect(page).toHaveURL('/crm')
}

test('the CRM needs a login, and every page opens with one', async ({ page }) => {
  await page.goto('/crm/clients')
  await expect(page).toHaveURL('/crm/login')
  await signIn(page, 'crm', ADMIN.email, 'wrong-password')
  await expect(page.getByRole('alert').first()).toContainText('not accepted')

  await asAdmin(page)
  for (const path of [
    'my-work',
    'requests',
    'mailbox',
    'enquiries',
    'clients',
    'projects',
    'invoices',
    'payments',
    'team',
    'website',
    'notifications',
    'account',
  ]) {
    const res = await page.goto(`/crm/${path}`)
    expect(res?.status(), path).toBe(200)
    await expect(page.locator('h1').first(), path).toBeVisible()
  }

  // A team login is not a portal login.
  await page.goto('/portal')
  await expect(page).toHaveURL('/portal/login')
})

test('a client signs up, waits, is approved and gets in', async ({ page, browser }) => {
  const email = `client-${Date.now()}@example.com`
  const name = `Client ${Date.now()}`
  await page.goto('/portal/login?mode=signup')
  await page.getByPlaceholder('Your name').fill(name)
  await page.getByPlaceholder('Company name').fill(`${name} Ltd`)
  await page.getByPlaceholder('Email').fill(email)
  await page.getByPlaceholder('Password').fill('client-password')
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL('/portal')
  await expect(page.getByRole('link', { name: 'Invoices' })).toHaveCount(0)

  const team = await (await browser.newContext()).newPage()
  await asAdmin(team)
  await team.goto('/crm/requests')
  await expect(team.getByText(email).first()).toBeVisible()
  await team
    .getByRole('button', { name: /approve/i })
    .first()
    .click()
  await expect(async () => {
    await page.goto('/portal')
    await expect(page.getByRole('link', { name: 'Invoices' }).first()).toBeVisible({ timeout: 500 })
  }).toPass({ timeout: 15_000 })

  for (const path of [
    'projects',
    'invoices',
    'resources',
    'requests',
    'messages',
    'notifications',
    'account',
  ]) {
    const res = await page.goto(`/portal/${path}`)
    expect(res?.status(), path).toBe(200)
    await expect(page.locator('h1').first(), path).toBeVisible()
  }
  await page.goto('/crm')
  await expect(page).toHaveURL('/crm/login')
})

test('the contact form reaches the CRM', async ({ page }) => {
  const subject = `Hello ${Date.now()}`
  await page.goto('/contact')
  await page.locator('#name').fill('A Visitor')
  await page.locator('#email').fill('visitor@example.com')
  await page.locator('#subject').fill(subject)
  await page.locator('#message').fill('Please call me about a website.')
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/contact') && r.status() < 400),
    page.getByRole('button', { name: 'Send message' }).click(),
  ])

  await asAdmin(page)
  await page.goto('/crm/enquiries')
  await expect(page.getByText(subject).first()).toBeVisible()
})

test('contact details and reviews edited in the CRM show on the site at once', async ({ page }) => {
  const quote = `They did what they said they would. ${Date.now()}`
  await asAdmin(page)
  await page.goto('/crm/website')

  await page.locator('input[name="phone"]').fill('+880 1700 000000')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('The website is updated.')).toBeVisible()

  await page.getByRole('button', { name: 'New review' }).click()
  const drawer = page.getByRole('dialog')
  await drawer.locator('[name="quote"]').fill(quote)
  await drawer.locator('[name="name"]').fill('Happy Client')
  await drawer.getByRole('button', { name: 'Save review' }).click()
  await expect(page.getByRole('cell', { name: quote })).toBeVisible()

  await page.goto('/')
  await expect(page.getByText(quote).first()).toBeAttached()
  await page.goto('/contact')
  await expect(page.locator('a[href="tel:+8801700000000"]').first()).toBeAttached()

  // Pages made at build time must survive the cache being cleared.
  for (const path of ['/services/websites', '/work/sk-land', '/industries/real-estate']) {
    expect((await page.request.get(path)).status(), path).toBe(200)
  }
  expect((await page.request.get('/services/no-such-service')).status()).toBe(404)

  await page.goto('/crm/website')
  const row = page.getByRole('row').filter({ hasText: quote })
  await row.getByRole('button', { name: 'Delete' }).click()
  await row.getByRole('button', { name: 'Yes' }).click()
  await expect(row).toHaveCount(0)
  await page.goto('/')
  await expect(page.getByText(quote)).toHaveCount(0)
})

test('a password reset gives the same answer for any email', async ({ page }) => {
  for (const area of ['crm', 'portal']) {
    await page.goto(`/${area}/forgot-password`)
    await page.locator('input[type="email"]').fill('nobody@example.com')
    const [res] = await Promise.all([
      page.waitForResponse((r) => r.url().includes(`/${area}/api/forgot-password`)),
      page.locator('form button[type="submit"]').click(),
    ])
    expect(await res.json()).toEqual({ ok: true })
  }
})
