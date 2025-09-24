import { test, expect } from '@playwright/test'
import { setupMockRoutes, createApiCallVerifier } from './mock-setup'

test.describe('Calls Page', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockRoutes(page)
    await page.goto('/calls')
  })

  test('should display calls page correctly', async ({ page }) => {
    // Check page title
    await expect(page.getByRole('heading', { name: 'Call Records' })).toBeVisible()
    await expect(page.getByText('View and manage your call records')).toBeVisible()
    
    // Check refresh button
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeVisible()
  })

  test('should display calls table with mock data', async ({ page }) => {
    // Wait for data to load
    await expect(page.getByText('2 calls shown')).toBeVisible()
    
    // Check mock data is displayed
    await expect(page.getByText('TEST001')).toBeVisible()
    await expect(page.getByText('TEST002')).toBeVisible()
    await expect(page.getByText('John Doe')).toBeVisible()
    await expect(page.getByText('Jane Smith')).toBeVisible()
  })

  test('should refresh calls data', async ({ page }) => {
    const apiVerifier = createApiCallVerifier(page)
    
    // Clear previous calls
    apiVerifier.clearCalls()
    
    // Click refresh button
    await page.getByRole('button', { name: 'Refresh' }).click()
    
    // Wait for API call
    await page.waitForTimeout(1000)
    
    // Verify API call was made
    const refreshCalls = apiVerifier.getCallsByEndpoint('/api/calls')
    expect(refreshCalls.length).toBeGreaterThan(0)
    expect(refreshCalls[0].method).toBe('GET')
  })
})