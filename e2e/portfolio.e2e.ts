import { expect, test } from '@playwright/test';

test.describe('Kantz Portfolio E2E Verification', () => {
	test('renders single-page portfolio with all hash sections and CMS data', async ({ page }) => {
		await page.goto('/');
		await page.waitForSelector('body[data-hydrated="true"]');

		await expect(page).toHaveTitle(/Rizki Arkant Pratama \(Kantz\)/);
		await expect(page.locator('#about')).toBeVisible();
		await expect(page.locator('#projects')).toBeVisible();
		await expect(page.locator('#skills')).toBeVisible();
		await expect(page.locator('#experience')).toBeVisible();
		await expect(page.locator('#contact')).toBeVisible();

		await expect(page.locator('nav[aria-label="Primary"] a[href$="#projects"]')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Toggle theme' })).toBeVisible();
	});

	test('filters featured projects and opens case study modal', async ({ page }) => {
		await page.goto('/');
		await page.waitForSelector('body[data-hydrated="true"]');

		const featuredBtn = page.getByRole('button', { name: /Featured \(/i });
		await featuredBtn.click();

		const firstCaseStudyBtn = page.getByRole('button', { name: 'Case study' }).first();
		await firstCaseStudyBtn.click();

		const dialog = page.locator('dialog[open]');
		await expect(dialog).toBeVisible();

		await dialog.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(dialog).toBeHidden();
	});

	test('renders 404 inside public error boundary and redirects /admin to /login', async ({
		page
	}) => {
		const notFoundRes = await page.goto('/nonexistent-route-v3');
		expect(notFoundRes?.status()).toBe(404);
		await expect(page.locator('h1')).toContainText('Page not found');
		await expect(page.getByRole('link', { name: 'Return to home' })).toBeVisible();

		await page.goto('/admin');
		await expect(page).toHaveURL(/\/login/);
		await expect(page.locator('h1')).toContainText(/Admin Portal/i);
	});
});
