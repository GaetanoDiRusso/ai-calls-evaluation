import { test, expect } from '@playwright/test'
import { setupMockRoutes } from './mock-setup'

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockRoutes(page)
    await page.goto('/')
  })

  test('should display home page correctly', async ({ page }) => {
    // Check page title and description
    await expect(page.getByRole('heading', { name: 'AI Calls Evaluation' })).toBeVisible()
    await expect(page.getByText('Evaluate and analyze call quality using AI')).toBeVisible()
    
    // Check navigation cards
    await expect(page.getByRole('heading', { name: 'Import CSV' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    
    // Check buttons
    await expect(page.getByRole('button', { name: 'Start Import' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'View Dashboard' })).toBeVisible()
  })

  test('should navigate to import page', async ({ page }) => {
    await page.getByRole('link', { name: 'Start Import' }).click()
    await expect(page).toHaveURL('/import')
  })

  test('should navigate to dashboard page', async ({ page }) => {
    await page.getByRole('link', { name: 'View Dashboard' }).click()
    await expect(page).toHaveURL('/dashboard')
  })
})