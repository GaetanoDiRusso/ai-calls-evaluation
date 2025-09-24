import { test, expect } from '@playwright/test'
import { setupMockRoutes, createApiCallVerifier } from './mock-setup'
import path from 'path'

test.describe('Import Page', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockRoutes(page)
    await page.goto('/import')
  })

  test('should display import page correctly', async ({ page }) => {
    // Check page title and description
    await expect(page.getByRole('heading', { name: 'Import CSV Data' })).toBeVisible()
    await expect(page.getByText('Upload and process call data from CSV files')).toBeVisible()
    
    // Check file input exists (it's hidden but present)
    await expect(page.locator('input[type="file"]')).toBeAttached()
  })

  test('should successfully import CSV file', async ({ page }) => {
    const csvFilePath = path.join(__dirname, '../test_data/sample-calls.csv')
    
    // Upload the file
    await page.setInputFiles('input[type="file"]', csvFilePath)
    
    // Wait for preview to appear
    await expect(page.getByText('CSV Preview (First 20 rows)')).toBeVisible()
    
    // Click import button
    await page.getByRole('button', { name: 'Import CSV' }).click()
    
    // Wait for import to complete
    await expect(page.getByText('Import Results')).toBeVisible()
    
    // Check that results show success
    await expect(page.getByText('Inserted')).toBeVisible()
    await expect(page.getByText('2')).toBeVisible() // The number 2
  })
})