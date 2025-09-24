import { test, expect } from '@playwright/test'
import { setupMockRoutes, createApiCallVerifier } from './mock-setup'

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockRoutes(page)
    await page.goto('/dashboard')
  })

  test('should display dashboard page correctly', async ({ page }) => {
    // Check page title
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(page.getByText('Analyze call performance and insights')).toBeVisible()
    
    // Check refresh button
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeVisible()
  })

  test('should display overview stats cards', async ({ page }) => {
    // Wait for data to load
    await expect(page.getByText('Total Calls')).toBeVisible()
    
    // Check overview cards
    await expect(page.locator('h3').filter({ hasText: 'Success Rate' })).toBeVisible()
    await expect(page.locator('h3').filter({ hasText: 'Agents' })).toBeVisible()
    await expect(page.locator('h3').filter({ hasText: 'Evaluation Rate' })).toBeVisible()
    
    // Check mock data values
    await expect(page.locator('div').filter({ hasText: /^2$/ }).first()).toBeVisible() // Total calls
    await expect(page.locator('div').filter({ hasText: /^100%$/ }).first()).toBeVisible() // Success rate
  })

  test('should refresh dashboard data', async ({ page }) => {
    const apiVerifier = createApiCallVerifier(page)
    
    // Clear previous calls
    apiVerifier.clearCalls()
    
    // Click refresh button
    await page.getByRole('button', { name: 'Refresh' }).click()
    
    // Wait for API call
    await page.waitForTimeout(1000)
    
    // Verify API call was made
    const refreshCalls = apiVerifier.getCallsByEndpoint('/api/dashboard')
    expect(refreshCalls.length).toBeGreaterThan(0)
    expect(refreshCalls[0].method).toBe('GET')
  })
})